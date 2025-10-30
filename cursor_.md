# 할일앱 만들기 요청
_Exported on 2025. 10. 31. at 0시 10분 23초 GMT+9 from Cursor (1.7.54)_

---

**User**

할일을 추가하고, 수정하고, 삭제할 수 있는 할일앱을 html css javascript 로 만들어줘

---

**Cursor**

이번 작업을 단계별로 진행할게요: 먼저 기본 파일들을 만들고, UI 마크업/스타일을 추가한 뒤, 할일 추가/수정/삭제 기능을 순서대로 구현하겠습니다. 바로 시작하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>할일 앱</title>
	<link rel="stylesheet" href="styles.css">
</head>
<body>
	<div class="app">
		<h1 class="app__title">할일 앱</h1>
		<form id="todo-form" class="todo-form" autocomplete="off">
			<input id="todo-input" class="todo-form__input" type="text" placeholder="할일을 입력하세요" />
			<button id="add-btn" class="todo-form__button" type="submit">추가</button>
		</form>

		<ul id="todo-list" class="todo-list"></ul>
	</div>

	<script src="app.js"></script>
</body>
</html>

```

```css
* {
	box-sizing: border-box;
}

body {
	margin: 0;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue', Arial, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
	background: #0f172a;
	color: #e2e8f0;
}

.app {
	max-width: 720px;
	margin: 48px auto;
	padding: 24px;
	background: #111827;
	border: 1px solid #1f2937;
	border-radius: 12px;
	box-shadow: 0 10px 30px rgba(0,0,0,0.35);
}

.app__title {
	margin: 0 0 16px;
	font-size: 28px;
	letter-spacing: -0.5px;
}

.todo-form {
	display: flex;
	gap: 8px;
	margin-bottom: 20px;
}

.todo-form__input {
	flex: 1;
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
	outline: none;
}

.todo-form__input:focus {
	border-color: #60a5fa;
	box-shadow: 0 0 0 3px rgba(96,165,250,0.25);
}

.todo-form__button {
	padding: 12px 16px;
	border-radius: 10px;
	border: 1px solid #1d4ed8;
	background: #2563eb;
	color: #fff;
	cursor: pointer;
}

.todo-form__button:hover {
	background: #1d4ed8;
}

.todo-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.todo-item {
	display: grid;
	grid-template-columns: 1fr auto;
	gap: 12px;
	align-items: center;
	padding: 12px 14px;
	border: 1px solid #1f2937;
	background: #0b1220;
	border-radius: 10px;
}

.todo-item__title {
	margin: 0;
	line-height: 1.4;
}

.todo-item__actions {
	display: flex;
	gap: 8px;
}

.button {
	padding: 8px 10px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}

.button--primary {
	border-color: #1d4ed8;
	background: #1d4ed8;
	color: #fff;
}

.button:hover {
	filter: brightness(1.1);
}

.todo-edit {
	display: grid;
	grid-template-columns: 1fr auto auto;
	gap: 8px;
	align-items: center;
}

.todo-edit__input {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

```

```javascript
(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const list = document.getElementById('todo-list');

	/** @type {Array<{id:string, title:string}>} */
	let todos = [];

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		todos.push({ id: generateId(), title: trimmed });
		render();
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

	function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			deleteTodo(id);
			return;
		}
		const index = todos.findIndex(t => t.id === id);
		if (index === -1) return;
		todos[index] = { ...todos[index], title: trimmed };
		render();
	}

	function cancelEdit() {
		render();
	}

	function deleteTodo(id) {
		todos = todos.filter(t => t.id !== id);
		render();
	}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		input.focus();
	});

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더
	render();
})();


```

방금 기본 파일을 생성하고 UI와 기능을 모두 구현했습니다. 이제 `index.html`을 브라우저에서 열면 할일 추가/수정/삭제가 가능합니다.

- 만든 파일: `index.html`, `styles.css`, `app.js`
- 동작
  - 할일 추가: 입력 후 Enter 또는 추가 버튼
  - 할일 수정: 항목의 수정 버튼 → 인라인 입력으로 변경 → 저장/취소 또는 Enter/Esc
  - 할일 삭제: 삭제 버튼
  - 빈 입력은 무시, 수정 중 빈 내용 저장 시 해당 항목 삭제

변경 요약
- `index.html`: 입력 폼과 리스트 마크업 구성, 스크립트/스타일 연결
- `styles.css`: 다크 테마 기반의 간단한 스타일 추가
- `app.js`: 할일 리스트 렌더링, 추가/수정/삭제 로직 및 인라인 편집 구현

원하시면 로컬 저장소(localStorage) 연동으로 새로고침 후에도 할일 유지되도록 개선해 드릴게요.

---

**User**

<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
    authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
    projectId: "lmm-todo-backend-a9eb1",
    storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
    messagingSenderId: "119858391203",
    appId: "1:119858391203:web:dd66ad892dbaeeee213716"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
</script>

이 연결정보를 내 자바스크립트 코드에 넣어줘

---

**Cursor**

지금 파이어베이스 초기화를 앱에 통합하겠습니다. `index.html`의 스크립트를 모듈로 전환하고, `app.js` 최상단에 Firebase import와 설정/초기화를 추가할게요. 바로 적용합니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>할일 앱</title>
	<link rel="stylesheet" href="styles.css">
</head>
<body>
	<div class="app">
		<h1 class="app__title">할일 앱</h1>
		<form id="todo-form" class="todo-form" autocomplete="off">
			<input id="todo-input" class="todo-form__input" type="text" placeholder="할일을 입력하세요" />
			<button id="add-btn" class="todo-form__button" type="submit">추가</button>
		</form>

		<ul id="todo-list" class="todo-list"></ul>
	</div>

	<script type="module" src="app.js"></script>
</body>
</html>


```

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716"
};

const firebaseApp = initializeApp(firebaseConfig);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const list = document.getElementById('todo-list');

	/** @type {Array<{id:string, title:string}>} */
	let todos = [];

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		todos.push({ id: generateId(), title: trimmed });
		render();
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

	function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			deleteTodo(id);
			return;
		}
		const index = todos.findIndex(t => t.id === id);
		if (index === -1) return;
		todos[index] = { ...todos[index], title: trimmed };
		render();
	}

	function cancelEdit() {
		render();
	}

	function deleteTodo(id) {
		todos = todos.filter(t => t.id !== id);
		render();
	}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		input.focus();
	});

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더
	render();
})();



```

파이어베이스 연결 정보를 코드에 통합했습니다.

- `index.html`: 스크립트를 모듈로 변경
  - `<script type="module" src="app.js"></script>`
- `app.js`: 최상단에 Firebase 모듈 import/설정/초기화 추가
  - `import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";`
  - `initializeApp(firebaseConfig);`

이제 브라우저에서 `index.html`을 열면 Firebase가 초기화됩니다.  
추가로 Firestore/Authentication 등도 연결 원하시면 말씀해 주세요.

---

**User**

할일을 추가하는 기능을 firebase를 통해서 만들어줘

---

**Cursor**

할일 추가를 Firebase Realtime Database에 기록하도록 변경하겠습니다. 먼저 현재 `app.js` 구조를 확인하고, 데이터베이스 SDK를 임포트한 뒤 `addTodo`에서 `push`로 서버에 저장하도록 수정하겠습니다. 바로 적용합니다.

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716",
	    databaseURL: "https://lmm-todo-backend-a9eb1-default-rtdb.firebaseio.com/"

};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const list = document.getElementById('todo-list');

	/** @type {Array<{id:string, title:string}>} */
	let todos = [];

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	async function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		try {
			const listRef = ref(db, 'todos');
			const newRef = await push(listRef);
			await set(newRef, { title: trimmed, createdAt: Date.now() });
			const id = newRef.key || generateId();
			todos.push({ id, title: trimmed });
			render();
		} catch (err) {
			console.error('Failed to add todo to Firebase:', err);
		}
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

	function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			deleteTodo(id);
			return;
		}
		const index = todos.findIndex(t => t.id === id);
		if (index === -1) return;
		todos[index] = { ...todos[index], title: trimmed };
		render();
	}

	function cancelEdit() {
		render();
	}

	function deleteTodo(id) {
		todos = todos.filter(t => t.id !== id);
		render();
	}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		input.focus();
	});

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더
	render();
})();



```

방금 Realtime Database로 할일을 추가하도록 연동했습니다.

- `app.js` 변경
  - Firebase Database 모듈 임포트: `getDatabase, ref, push, set`
  - `firebaseConfig`의 `appId` 뒤에 누락된 쉼표 추가, `databaseURL` 유지
  - `const db = getDatabase(firebaseApp);` 초기화
  - `addTodo`를 async로 변경하여 `push`로 서버에 키 생성 후 `set`으로 `{ title, createdAt }` 저장
  - 저장 성공 시 반환된 키로 로컬 리스트에 반영 후 렌더

사용 방법
- 입력 후 Enter 또는 추가 버튼 → Firebase에 저장되고 리스트에 즉시 반영됩니다.

원하시면 Firebase에서 실시간으로 목록을 구독해 초기 로드/추가 항목을 자동 동기화하도록도 확장해 드릴게요.

---

**User**

firebase를통해 할일 목록을 가져와줘

---

**Cursor**

지금 Firebase Realtime Database에서 할일 목록을 실시간으로 가져오도록 구독 로직을 추가하겠습니다. 목록은 `onChildAdded`로 초기 데이터와 이후 추가분이 모두 반영되게 하며, 중복 삽입 방지를 포함합니다. 바로 수정합니다.

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set, onChildAdded } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716",
	    databaseURL: "https://lmm-todo-backend-a9eb1-default-rtdb.firebaseio.com/"

};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const list = document.getElementById('todo-list');

	/** @type {Array<{id:string, title:string}>} */
	let todos = [];

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	async function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		try {
			const listRef = ref(db, 'todos');
			const newRef = await push(listRef);
			await set(newRef, { title: trimmed, createdAt: Date.now() });
		} catch (err) {
			console.error('Failed to add todo to Firebase:', err);
		}
	}

	function subscribeTodos() {
		const listRef = ref(db, 'todos');
		onChildAdded(listRef, function(snapshot) {
			const id = snapshot.key || generateId();
			const value = snapshot.val() || {};
			if (todos.some(function(t) { return t.id === id; })) return;
			todos.push({ id: id, title: String(value.title || '') });
			render();
		});
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

	function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			deleteTodo(id);
			return;
		}
		const index = todos.findIndex(t => t.id === id);
		if (index === -1) return;
		todos[index] = { ...todos[index], title: trimmed };
		render();
	}

	function cancelEdit() {
		render();
	}

	function deleteTodo(id) {
		todos = todos.filter(t => t.id !== id);
		render();
	}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		input.focus();
	});

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더 및 실시간 구독 시작
	render();
	subscribeTodos();
})();



```

Firebase Realtime Database에서 할일 목록을 실시간으로 가져오도록 구독을 추가했습니다.

- `app.js` 변경 사항
  - `firebase-database`에서 `onChildAdded` 임포트
  - `subscribeTodos()` 추가: `onChildAdded(ref(db, 'todos'), …)`로 초기 데이터+추가 데이터 수신
  - 중복 삽입 방지 로직 포함
  - 시작 시 `render();` 후 `subscribeTodos();` 호출
  - `addTodo`는 서버에만 저장하고, 목록 반영은 실시간 구독으로 처리

이제 페이지 로드 시 Firebase의 기존 할일이 리스트에 나타나고, 새로 추가되는 항목도 자동으로 표시됩니다.

---

**User**

할일을 수정하고 삭제하는 기능을 firebase를 통해서 만들어줘

---

**Cursor**

지금 Firebase를 통해 수정/삭제가 동작하도록 `app.js`에 업데이트/삭제 API와 실시간 변경 구독을 추가하겠습니다. 이어서 코드를 수정합니다.

```javascript
*** Begin Patch
*** Update File: app.js
@@
-import { getDatabase, ref, push, set, onChildAdded } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";
+import { getDatabase, ref, push, set, update, remove, onChildAdded, onChildChanged, onChildRemoved } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";
@@
-	function saveEdit(id, newTitle) {
-		const trimmed = newTitle.trim();
-		if (!trimmed) {
-			deleteTodo(id);
-			return;
-		}
-		const index = todos.findIndex(t => t.id === id);
-		if (index === -1) return;
-		todos[index] = { ...todos[index], title: trimmed };
-		render();
-	}
+	async function saveEdit(id, newTitle) {
+		const trimmed = newTitle.trim();
+		if (!trimmed) {
+			await deleteTodo(id);
+			return;
+		}
+		try {
+			const itemRef = ref(db, 'todos/' + id);
+			await update(itemRef, { title: trimmed, updatedAt: Date.now() });
+		} catch (err) {
+			console.error('Failed to update todo in Firebase:', err);
+		}
+	}
@@
-	function deleteTodo(id) {
-		todos = todos.filter(t => t.id !== id);
-		render();
-	}
+	async function deleteTodo(id) {
+		try {
+			const itemRef = ref(db, 'todos/' + id);
+			await remove(itemRef);
+		} catch (err) {
+			console.error('Failed to delete todo in Firebase:', err);
+		}
+	}
@@
-	function subscribeTodos() {
+	function subscribeTodos() {
 		const listRef = ref(db, 'todos');
 		onChildAdded(listRef, function(snapshot) {
 			const id = snapshot.key || generateId();
 			const value = snapshot.val() || {};
 			if (todos.some(function(t) { return t.id === id; })) return;
 			todos.push({ id: id, title: String(value.title || '') });
 			render();
 		});
+
+		onChildChanged(listRef, function(snapshot) {
+			const id = snapshot.key || '';
+			const value = snapshot.val() || {};
+			const index = todos.findIndex(function(t) { return t.id === id; });
+			if (index === -1) return;
+			todos[index] = { ...todos[index], title: String(value.title || '') };
+			render();
+		});
+
+		onChildRemoved(listRef, function(snapshot) {
+			const id = snapshot.key || '';
+			todos = todos.filter(function(t) { return t.id !== id; });
+			render();
+		});
 	}
*** End Patch
```

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set, update, remove, onChildAdded, onChildChanged, onChildRemoved } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716",
	    databaseURL: "https://lmm-todo-backend-a9eb1-default-rtdb.firebaseio.com/"

};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const list = document.getElementById('todo-list');

	/** @type {Array<{id:string, title:string}>} */
	let todos = [];

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	async function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		try {
			const listRef = ref(db, 'todos');
			const newRef = await push(listRef);
			await set(newRef, { title: trimmed, createdAt: Date.now() });
		} catch (err) {
			console.error('Failed to add todo to Firebase:', err);
		}
	}

function subscribeTodos() {
		const listRef = ref(db, 'todos');
		onChildAdded(listRef, function(snapshot) {
			const id = snapshot.key || generateId();
			const value = snapshot.val() || {};
			if (todos.some(function(t) { return t.id === id; })) return;
			todos.push({ id: id, title: String(value.title || '') });
			render();
		});

		onChildChanged(listRef, function(snapshot) {
			const id = snapshot.key || '';
			const value = snapshot.val() || {};
			const index = todos.findIndex(function(t) { return t.id === id; });
			if (index === -1) return;
			todos[index] = { ...todos[index], title: String(value.title || '') };
			render();
		});

		onChildRemoved(listRef, function(snapshot) {
			const id = snapshot.key || '';
			todos = todos.filter(function(t) { return t.id !== id; });
			render();
		});
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

async function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			await deleteTodo(id);
			return;
		}
		try {
			const itemRef = ref(db, 'todos/' + id);
			await update(itemRef, { title: trimmed, updatedAt: Date.now() });
		} catch (err) {
			console.error('Failed to update todo in Firebase:', err);
		}
}

	function cancelEdit() {
		render();
	}

async function deleteTodo(id) {
		try {
			const itemRef = ref(db, 'todos/' + id);
			await remove(itemRef);
		} catch (err) {
			console.error('Failed to delete todo in Firebase:', err);
		}
}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		input.focus();
	});

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더 및 실시간 구독 시작
	render();
	subscribeTodos();
})();



```

Firebase Realtime Database로 수정/삭제를 구현했습니다.

- `app.js` 변경
  - 임포트 추가: `update, remove, onChildChanged, onChildRemoved`
  - `saveEdit`를 async로 변경 → `update(ref(db, 'todos/{id'}), { title, updatedAt })`
  - `deleteTodo`를 async로 변경 → `remove(ref(db, 'todos/{id}'))`
  - 구독 확장: `onChildChanged`로 제목 변경 반영, `onChildRemoved`로 삭제 반영
  - 이제 로컬 배열은 실시간 이벤트를 통해 동기화됩니다.

사용법은 동일합니다. 수정 후 저장/취소, 삭제 버튼 클릭 시 Firebase에 반영되고, 화면도 즉시 동기화됩니다.

---

**User**

할일을 추가할때 날짜도 넣을수 있게 해주고, 첨부한 이미지를 참고하여 보기방식을 리스트 방식과 달력방식으로 변경할 수 있도록 디자인해줘

---

**Cursor**

지금 목록-달력 전환과 날짜 입력을 추가하기 위해 파일들을 순서대로 수정하겠습니다. 먼저 TODO를 만들고 진행 상태를 업데이트하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>My Todo List</title>
	<link rel="stylesheet" href="styles.css">
</head>
<body>
	<div class="app">
		<h1 class="app__title">나의 할일 목록</h1>
		<div class="view-toggle" role="tablist" aria-label="보기 전환">
			<button class="view-toggle__btn" data-view="list" aria-selected="true">리스트</button>
			<button class="view-toggle__btn" data-view="calendar" aria-selected="false">달력</button>
		</div>
		<form id="todo-form" class="todo-form" autocomplete="off">
			<input id="todo-input" class="todo-form__input" type="text" placeholder="할일을 입력하세요" />
			<input id="todo-date" class="todo-form__date" type="date" />
			<button id="add-btn" class="todo-form__button" type="submit">추가</button>
		</form>

		<div id="list-view" class="view view--active">
			<ul id="todo-list" class="todo-list"></ul>
		</div>
		<div id="calendar-view" class="view">
			<div class="calendar">
				<div class="calendar__header">
					<button id="cal-prev" class="button">◀</button>
					<h2 id="cal-title" class="calendar__title"></h2>
					<button id="cal-next" class="button">▶</button>
				</div>
				<div class="calendar__grid" id="calendar-grid"></div>
			</div>
		</div>
	</div>

	<script type="module" src="app.js"></script>
</body>
</html>


```

```css
* {
	box-sizing: border-box;
}

body {
	margin: 0;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue', Arial, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
	background: #0f172a;
	color: #e2e8f0;
}

.app {
	max-width: 720px;
	margin: 48px auto;
	padding: 24px;
	background: #111827;
	border: 1px solid #1f2937;
	border-radius: 12px;
	box-shadow: 0 10px 30px rgba(0,0,0,0.35);
}

.app__title {
	margin: 0 0 16px;
	font-size: 28px;
	letter-spacing: -0.5px;
}

.todo-form {
	display: flex;
	gap: 8px;
	margin-bottom: 20px;
}

.todo-form__input {
	flex: 1;
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
	outline: none;
}

.todo-form__input:focus {
	border-color: #60a5fa;
	box-shadow: 0 0 0 3px rgba(96,165,250,0.25);
}

.todo-form__button {
	padding: 12px 16px;
	border-radius: 10px;
	border: 1px solid #1d4ed8;
	background: #2563eb;
	color: #fff;
	cursor: pointer;
}

.todo-form__date {
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

.todo-form__button:hover {
	background: #1d4ed8;
}

.todo-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.todo-item {
	display: grid;
	grid-template-columns: 1fr auto;
	gap: 12px;
	align-items: center;
	padding: 12px 14px;
	border: 1px solid #1f2937;
	background: #0b1220;
	border-radius: 10px;
}

.todo-item__title {
	margin: 0;
	line-height: 1.4;
}

.todo-item__actions {
	display: flex;
	gap: 8px;
}

.button {
	padding: 8px 10px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}

.button--primary {
	border-color: #1d4ed8;
	background: #1d4ed8;
	color: #fff;
}

.button:hover {
	filter: brightness(1.1);
}

.todo-edit {
	display: grid;
	grid-template-columns: 1fr auto auto;
	gap: 8px;
	align-items: center;
}

.todo-edit__input {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

/* 보기 전환 */
.view-toggle {
	display: inline-flex;
	gap: 8px;
	margin: 0 0 12px;
}
.view-toggle__btn {
	padding: 8px 12px;
	border-radius: 999px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}
.view-toggle__btn[aria-selected="true"] {
	background: #2563eb;
	border-color: #1d4ed8;
	color: #fff;
}

.view { display: none; }
.view--active { display: block; }

/* 달력 스타일 */
.calendar { background: #0b1220; border: 1px solid #1f2937; border-radius: 12px; padding: 12px; }
.calendar__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.calendar__title { margin: 0; font-size: 18px; }
.calendar__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.calendar__cell { min-height: 88px; border: 1px solid #1f2937; border-radius: 8px; padding: 6px; background: #0f172a; position: relative; }
.calendar__cell--muted { opacity: 0.5; }
.calendar__cell-date { font-size: 12px; color: #94a3b8; }
.calendar__badge { margin-top: 6px; display: block; padding: 2px 6px; border-radius: 6px; font-size: 12px; background: #22d3ee22; border: 1px solid #22d3ee55; color: #a5f3fc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }


```

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set, update, remove, onChildAdded, onChildChanged, onChildRemoved } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716",
	    databaseURL: "https://lmm-todo-backend-a9eb1-default-rtdb.firebaseio.com/"

};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const dateInput = document.getElementById('todo-date');
	const list = document.getElementById('todo-list');
	const viewToggleBtns = document.querySelectorAll('.view-toggle__btn');
	const listView = document.getElementById('list-view');
	const calendarView = document.getElementById('calendar-view');
	const calTitle = document.getElementById('cal-title');
	const calGrid = document.getElementById('calendar-grid');
	const calPrev = document.getElementById('cal-prev');
	const calNext = document.getElementById('cal-next');

	/** @type {Array<{id:string, title:string, dueDate?:string|null}>} */
	let todos = [];

	let currentView = 'list';
	let currentMonth = startOfMonth(new Date());

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		if (currentView === 'list') {
			renderList();
			listView.classList.add('view--active');
			calendarView.classList.remove('view--active');
			return;
		}
		renderCalendar();
		calendarView.classList.add('view--active');
		listView.classList.remove('view--active');
		list.innerHTML = '';
	}

	function renderList() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			const dateBadge = todo.dueDate ? `<span class="calendar__badge">${todo.dueDate}</span>` : '';
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)} ${dateBadge}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	function renderCalendar() {
		calTitle.textContent = formatMonth(currentMonth);
		calGrid.innerHTML = '';
		const start = gridStart(currentMonth);
		for (let i = 0; i < 42; i++) {
			const day = addDays(start, i);
			const cell = document.createElement('div');
			cell.className = 'calendar__cell' + (day.getMonth() !== currentMonth.getMonth() ? ' calendar__cell--muted' : '');
			const dateIso = toISODate(day);
			cell.innerHTML = `
				<div class="calendar__cell-date">${day.getDate()}</div>
			`;
			const dayTodos = todos.filter(function(t) { return t.dueDate === dateIso; });
			for (const t of dayTodos) {
				const badge = document.createElement('span');
				badge.className = 'calendar__badge';
				badge.textContent = t.title;
				cell.appendChild(badge);
			}
			calGrid.appendChild(cell);
		}
	}

	async function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		const due = normalizeDateInput(dateInput && dateInput.value);
		try {
			const listRef = ref(db, 'todos');
			const newRef = await push(listRef);
			await set(newRef, { title: trimmed, dueDate: due, createdAt: Date.now() });
		} catch (err) {
			console.error('Failed to add todo to Firebase:', err);
		}
	}

function subscribeTodos() {
		const listRef = ref(db, 'todos');
		onChildAdded(listRef, function(snapshot) {
			const id = snapshot.key || generateId();
			const value = snapshot.val() || {};
			if (todos.some(function(t) { return t.id === id; })) return;
			todos.push({ id: id, title: String(value.title || ''), dueDate: value.dueDate || null });
			render();
		});

		onChildChanged(listRef, function(snapshot) {
			const id = snapshot.key || '';
			const value = snapshot.val() || {};
			const index = todos.findIndex(function(t) { return t.id === id; });
			if (index === -1) return;
			todos[index] = { ...todos[index], title: String(value.title || ''), dueDate: value.dueDate || null };
			render();
		});

		onChildRemoved(listRef, function(snapshot) {
			const id = snapshot.key || '';
			todos = todos.filter(function(t) { return t.id !== id; });
			render();
		});
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

async function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			await deleteTodo(id);
			return;
		}
		try {
			const itemRef = ref(db, 'todos/' + id);
			await update(itemRef, { title: trimmed, updatedAt: Date.now() });
		} catch (err) {
			console.error('Failed to update todo in Firebase:', err);
		}
}

	function cancelEdit() {
		render();
	}

async function deleteTodo(id) {
		try {
			const itemRef = ref(db, 'todos/' + id);
			await remove(itemRef);
		} catch (err) {
			console.error('Failed to delete todo in Firebase:', err);
		}
}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		if (dateInput) dateInput.value = '';
		input.focus();
	});

	// 보기 전환
	viewToggleBtns.forEach(function(btn) {
		btn.addEventListener('click', function() {
			const next = btn.getAttribute('data-view') || 'list';
			currentView = next;
			viewToggleBtns.forEach(function(b) { b.setAttribute('aria-selected', String(b === btn)); });
			render();
		});
	});

	if (calPrev && calNext) {
		calPrev.addEventListener('click', function() { currentMonth = addMonths(currentMonth, -1); render(); });
		calNext.addEventListener('click', function() { currentMonth = addMonths(currentMonth, 1); render(); });
	}

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더 및 실시간 구독 시작
	render();
	subscribeTodos();
})();

// 날짜 유틸리티
function toISODate(date) {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

function startOfMonth(date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, amount) {
	return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function addDays(date, amount) {
	const d = new Date(date);
	d.setDate(d.getDate() + amount);
	return d;
}

function gridStart(monthStart) {
	const day = monthStart.getDay();
	return addDays(monthStart, -((day + 6) % 7)); // 월요일 시작처럼 보이게 조정
}

function formatMonth(date) {
	return `${date.getFullYear()}년 ${String(date.getMonth() + 1).padStart(2, '0')}월`;
}

function normalizeDateInput(val) {
	if (!val) return null;
	// 입력은 이미 YYYY-MM-DD 형태
	return val;
}



```

방금 날짜 입력과 리스트/달력 전환 UI, 그리고 달력 렌더링까지 구현했습니다. 할일 추가 시 선택한 날짜가 Firebase에 저장되고, 리스트와 달력 뷰에 반영됩니다.

- 무엇이 바뀌었나
  - `index.html`
    - `date` 입력(`id="todo-date"`) 추가
    - 보기 전환 버튼 2개(리스트/달력)와 달력 영역 추가
  - `styles.css`
    - 날짜 입력, 보기 전환 탭 스타일
    - 달력(월 헤더, 7열 그리드, 셀/뱃지) 스타일
  - `app.js`
    - 추가 시 `dueDate`를 함께 저장: `{ title, dueDate, createdAt }`
    - 구독에서 `dueDate`도 읽어와 상태에 반영
    - 뷰 상태(`list`/`calendar`)와 현재 월 상태 관리
    - `renderList()`/`renderCalendar()`로 분리
    - 달력 월 이동 버튼(◀/▶), 월 타이틀 표시
    - 각 날짜 셀에 해당 날짜의 할일 제목을 뱃지로 표시

사용 방법
- 날짜 선택 후 추가하면 Firebase에 저장되고 두 뷰에 나타납니다.
- 상단 탭으로 리스트/달력 전환
- 달력 뷰에서 ◀/▶로 월 이동

원하면 편집 시 날짜도 변경할 수 있게 인라인 편집에 날짜 입력을 추가해 드리겠습니다.

---

**User**

할일 추가 버튼 좌측에 있는 연도-월-일 글자 우측에 달력모양의 아이콘을 넣어줘. 달력 보기에서는 제일 위에 요일도 구분해서 표시해주고 토요일과 일요일은 배경색을 다르게 해줘. 마우스로 달력의 칸을 클릭하면 신규입력이나 수정할 수 있는 기능도 추가해줘. 

---

**Cursor**

지금 요청하신 UI/기능을 추가합니다: 날짜 입력 옆 달력 아이콘, 달력 상단 요일 헤더와 주말 색상, 달력 셀/이벤트 클릭으로 신규 추가 및 편집을 구현하겠습니다. 바로 파일들을 수정하겠습니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>My Todo List</title>
	<link rel="stylesheet" href="styles.css">
</head>
<body>
	<div class="app">
		<h1 class="app__title">나의 할일 목록</h1>
		<div class="view-toggle" role="tablist" aria-label="보기 전환">
			<button class="view-toggle__btn" data-view="list" aria-selected="true">리스트</button>
			<button class="view-toggle__btn" data-view="calendar" aria-selected="false">달력</button>
		</div>
		<form id="todo-form" class="todo-form" autocomplete="off">
			<input id="todo-input" class="todo-form__input" type="text" placeholder="할일을 입력하세요" />
			<div class="date-field">
				<input id="todo-date" class="todo-form__date" type="date" />
				<button id="calendar-icon" type="button" class="date-field__icon" aria-label="달력 열기">
					<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
						<path fill="currentColor" d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1zm12 8H5v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8zM6 9h12V7H6v2z"/>
					</svg>
				</button>
			</div>
			<button id="add-btn" class="todo-form__button" type="submit">추가</button>
		</form>

		<div id="list-view" class="view view--active">
			<ul id="todo-list" class="todo-list"></ul>
		</div>
		<div id="calendar-view" class="view">
			<div class="calendar">
				<div class="calendar__header">
					<button id="cal-prev" class="button">◀</button>
					<h2 id="cal-title" class="calendar__title"></h2>
					<button id="cal-next" class="button">▶</button>
				</div>
				<div class="calendar__weekdays" id="calendar-weekdays"></div>
				<div class="calendar__grid" id="calendar-grid"></div>
			</div>
		</div>
	</div>

	<script type="module" src="app.js"></script>
</body>
</html>


```

```css
* {
	box-sizing: border-box;
}

body {
	margin: 0;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue', Arial, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
	background: #0f172a;
	color: #e2e8f0;
}

.app {
	max-width: 720px;
	margin: 48px auto;
	padding: 24px;
	background: #111827;
	border: 1px solid #1f2937;
	border-radius: 12px;
	box-shadow: 0 10px 30px rgba(0,0,0,0.35);
}

.app__title {
	margin: 0 0 16px;
	font-size: 28px;
	letter-spacing: -0.5px;
}

.todo-form {
	display: flex;
	gap: 8px;
	margin-bottom: 20px;
}

.todo-form__input {
	flex: 1;
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
	outline: none;
}

.todo-form__input:focus {
	border-color: #60a5fa;
	box-shadow: 0 0 0 3px rgba(96,165,250,0.25);
}

.todo-form__button {
	padding: 12px 16px;
	border-radius: 10px;
	border: 1px solid #1d4ed8;
	background: #2563eb;
	color: #fff;
	cursor: pointer;
}

.todo-form__date {
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

.date-field { position: relative; display: inline-flex; align-items: center; }
.date-field__icon { position: absolute; right: 8px; background: transparent; border: none; color: #94a3b8; cursor: pointer; padding: 4px; }
.date-field__icon:hover { color: #e2e8f0; }

.todo-form__button:hover {
	background: #1d4ed8;
}

.todo-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.todo-item {
	display: grid;
	grid-template-columns: 1fr auto;
	gap: 12px;
	align-items: center;
	padding: 12px 14px;
	border: 1px solid #1f2937;
	background: #0b1220;
	border-radius: 10px;
}

.todo-item__title {
	margin: 0;
	line-height: 1.4;
}

.todo-item__actions {
	display: flex;
	gap: 8px;
}

.button {
	padding: 8px 10px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}

.button--primary {
	border-color: #1d4ed8;
	background: #1d4ed8;
	color: #fff;
}

.button:hover {
	filter: brightness(1.1);
}

.todo-edit {
	display: grid;
	grid-template-columns: 1fr auto auto;
	gap: 8px;
	align-items: center;
}

.todo-edit__input {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

/* 보기 전환 */
.view-toggle {
	display: inline-flex;
	gap: 8px;
	margin: 0 0 12px;
}
.view-toggle__btn {
	padding: 8px 12px;
	border-radius: 999px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}
.view-toggle__btn[aria-selected="true"] {
	background: #2563eb;
	border-color: #1d4ed8;
	color: #fff;
}

.view { display: none; }
.view--active { display: block; }

/* 달력 스타일 */
.calendar { background: #0b1220; border: 1px solid #1f2937; border-radius: 12px; padding: 12px; }
.calendar__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.calendar__title { margin: 0; font-size: 18px; }
.calendar__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.calendar__weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin: 6px 0; }
.calendar__weekday { text-align: center; font-size: 12px; color: #94a3b8; padding: 6px 0; background: #0f172a; border: 1px solid #1f2937; border-radius: 8px; }
.calendar__cell { min-height: 88px; border: 1px solid #1f2937; border-radius: 8px; padding: 6px; background: #0f172a; position: relative; }
.calendar__cell--muted { opacity: 0.5; }
.calendar__cell--sat { background: #0f1930; }
.calendar__cell--sun { background: #30121a; }
.calendar__cell-date { font-size: 12px; color: #94a3b8; }
.calendar__badge { margin-top: 6px; display: block; padding: 2px 6px; border-radius: 6px; font-size: 12px; background: #22d3ee22; border: 1px solid #22d3ee55; color: #a5f3fc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }


```

```javascript
(async () => {})();
(void 0);
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set, update, remove, onChildAdded, onChildChanged, onChildRemoved } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
	apiKey: "AIzaSyCYq5iyDeKQ6ys6hUqJIhOG1mmd0TpuJVA",
	authDomain: "lmm-todo-backend-a9eb1.firebaseapp.com",
	projectId: "lmm-todo-backend-a9eb1",
	storageBucket: "lmm-todo-backend-a9eb1.firebasestorage.app",
	messagingSenderId: "119858391203",
	appId: "1:119858391203:web:dd66ad892dbaeeee213716",
	    databaseURL: "https://lmm-todo-backend-a9eb1-default-rtdb.firebaseio.com/"

};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

(function() {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('todo-input');
	const dateInput = document.getElementById('todo-date');
	const list = document.getElementById('todo-list');
	const viewToggleBtns = document.querySelectorAll('.view-toggle__btn');
	const listView = document.getElementById('list-view');
	const calendarView = document.getElementById('calendar-view');
	const calTitle = document.getElementById('cal-title');
	const calGrid = document.getElementById('calendar-grid');
	const calPrev = document.getElementById('cal-prev');
	const calNext = document.getElementById('cal-next');
	const calWeekdays = document.getElementById('calendar-weekdays');
	const calendarIconBtn = document.getElementById('calendar-icon');

	/** @type {Array<{id:string, title:string, dueDate?:string|null}>} */
	let todos = [];

	let currentView = 'list';
	let currentMonth = startOfMonth(new Date());

	function generateId() {
		return String(Date.now()) + Math.random().toString(16).slice(2);
	}

	function sanitize(text) {
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function render() {
		if (currentView === 'list') {
			renderList();
			listView.classList.add('view--active');
			calendarView.classList.remove('view--active');
			return;
		}
		renderCalendar();
		calendarView.classList.add('view--active');
		listView.classList.remove('view--active');
		list.innerHTML = '';
	}

	function renderList() {
		list.innerHTML = '';
		for (const todo of todos) {
			const li = document.createElement('li');
			li.className = 'todo-item';
			li.dataset.id = todo.id;
			const dateBadge = todo.dueDate ? `<span class="calendar__badge">${todo.dueDate}</span>` : '';
			li.innerHTML = `
				<p class="todo-item__title">${sanitize(todo.title)} ${dateBadge}</p>
				<div class="todo-item__actions">
					<button class="button" data-action="edit">수정</button>
					<button class="button" data-action="delete">삭제</button>
				</div>
			`;
			list.appendChild(li);
		}
	}

	function renderCalendar() {
		calTitle.textContent = formatMonth(currentMonth);
		calGrid.innerHTML = '';
		if (calWeekdays) {
			calWeekdays.innerHTML = '';
			const names = ['월','화','수','목','금','토','일'];
			for (let i = 0; i < 7; i++) {
				const w = document.createElement('div');
				w.className = 'calendar__weekday';
				w.textContent = names[i];
				calWeekdays.appendChild(w);
			}
		}
		const start = gridStart(currentMonth);
		for (let i = 0; i < 42; i++) {
			const day = addDays(start, i);
			const cell = document.createElement('div');
			let cls = 'calendar__cell';
			if (day.getMonth() !== currentMonth.getMonth()) cls += ' calendar__cell--muted';
			if (day.getDay() === 6) cls += ' calendar__cell--sat';
			if (day.getDay() === 0) cls += ' calendar__cell--sun';
			cell.className = cls;
			const dateIso = toISODate(day);
			cell.dataset.date = dateIso;
			cell.innerHTML = `
				<div class="calendar__cell-date">${day.getDate()}</div>
			`;
			const dayTodos = todos.filter(function(t) { return t.dueDate === dateIso; });
			for (const t of dayTodos) {
				const badge = document.createElement('span');
				badge.className = 'calendar__badge';
				badge.textContent = t.title;
				cell.appendChild(badge);
			}
			calGrid.appendChild(cell);
		}
	}

	async function addTodo(title) {
		const trimmed = title.trim();
		if (!trimmed) return;
		const due = normalizeDateInput(dateInput && dateInput.value);
		try {
			const listRef = ref(db, 'todos');
			const newRef = await push(listRef);
			await set(newRef, { title: trimmed, dueDate: due, createdAt: Date.now() });
		} catch (err) {
			console.error('Failed to add todo to Firebase:', err);
		}
	}

function subscribeTodos() {
		const listRef = ref(db, 'todos');
		onChildAdded(listRef, function(snapshot) {
			const id = snapshot.key || generateId();
			const value = snapshot.val() || {};
			if (todos.some(function(t) { return t.id === id; })) return;
			todos.push({ id: id, title: String(value.title || ''), dueDate: value.dueDate || null });
			render();
		});

		onChildChanged(listRef, function(snapshot) {
			const id = snapshot.key || '';
			const value = snapshot.val() || {};
			const index = todos.findIndex(function(t) { return t.id === id; });
			if (index === -1) return;
			todos[index] = { ...todos[index], title: String(value.title || ''), dueDate: value.dueDate || null };
			render();
		});

		onChildRemoved(listRef, function(snapshot) {
			const id = snapshot.key || '';
			todos = todos.filter(function(t) { return t.id !== id; });
			render();
		});
	}

	function startEdit(id) {
		const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`);
		if (!li) return;
		const todo = todos.find(t => t.id === id);
		if (!todo) return;

		li.innerHTML = `
			<div class="todo-edit">
				<input class="todo-edit__input" type="text" value="${sanitize(todo.title)}" />
				<button class="button button--primary" data-action="save">저장</button>
				<button class="button" data-action="cancel">취소</button>
			</div>
		`;
		const inputEl = li.querySelector('input');
		inputEl.focus();
		inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
	}

async function saveEdit(id, newTitle) {
		const trimmed = newTitle.trim();
		if (!trimmed) {
			await deleteTodo(id);
			return;
		}
		try {
			const itemRef = ref(db, 'todos/' + id);
			await update(itemRef, { title: trimmed, updatedAt: Date.now() });
		} catch (err) {
			console.error('Failed to update todo in Firebase:', err);
		}
}

	function cancelEdit() {
		render();
	}

async function deleteTodo(id) {
		try {
			const itemRef = ref(db, 'todos/' + id);
			await remove(itemRef);
		} catch (err) {
			console.error('Failed to delete todo in Firebase:', err);
		}
}

	form.addEventListener('submit', function(e) {
		e.preventDefault();
		addTodo(input.value);
		input.value = '';
		if (dateInput) dateInput.value = '';
		input.focus();
	});

	// 보기 전환
	viewToggleBtns.forEach(function(btn) {
		btn.addEventListener('click', function() {
			const next = btn.getAttribute('data-view') || 'list';
			currentView = next;
			viewToggleBtns.forEach(function(b) { b.setAttribute('aria-selected', String(b === btn)); });
			render();
		});
	});

	if (calPrev && calNext) {
		calPrev.addEventListener('click', function() { currentMonth = addMonths(currentMonth, -1); render(); });
		calNext.addEventListener('click', function() { currentMonth = addMonths(currentMonth, 1); render(); });
	}

	// 달력 아이콘 버튼: 네이티브 date picker 열기(지원 시)
	if (calendarIconBtn && dateInput) {
		calendarIconBtn.addEventListener('click', function() {
			if (typeof dateInput.showPicker === 'function') {
				try { dateInput.showPicker(); return; } catch (_) {}
			}
			dateInput.focus();
		});
	}

	// 달력 인터랙션: 셀 클릭 -> 신규 입력, 배지 클릭 -> 편집
	if (calGrid) {
		calGrid.addEventListener('click', function(e) {
			const target = /** @type {HTMLElement} */(e.target);
			if (!(target instanceof HTMLElement)) return;
			if (target.classList.contains('calendar__badge')) {
				const parent = target.closest('.calendar__cell');
				if (!parent) return;
				const dateIso = parent.getAttribute('data-date') || null;
				const title = target.textContent || '';
				const todo = todos.find(function(t) { return t.title === title && t.dueDate === dateIso; });
				if (!todo) return;
				const next = window.prompt('할일 수정 (비우면 삭제)', title);
				if (next === null) return;
				if (next.trim() === '') { deleteTodo(todo.id); return; }
				saveEdit(todo.id, next);
				return;
			}
			const cell = target.closest('.calendar__cell');
			if (!cell) return;
			const dateIso = cell.getAttribute('data-date');
			if (!dateIso) return;
			const next = window.prompt('새 할일 입력');
			if (next && next.trim()) {
				// 지정 날짜로 추가
				const original = dateInput && dateInput.value;
				if (dateInput) dateInput.value = dateIso;
				addTodo(next);
				if (dateInput) dateInput.value = original || '';
			}
		});
	}

	list.addEventListener('click', function(e) {
		const target = /** @type {HTMLElement} */ (e.target);
		if (!(target instanceof HTMLElement)) return;
		const action = target.dataset.action;
		if (!action) return;
		const li = target.closest('li');
		if (!li) return;
		const id = li.dataset.id;
		if (!id) return;

		if (action === 'edit') startEdit(id);
		if (action === 'delete') deleteTodo(id);
		if (action === 'save') {
			const inputEl = li.querySelector('input');
			if (!inputEl) return;
			saveEdit(id, inputEl.value);
		}
		if (action === 'cancel') cancelEdit();
	});

	list.addEventListener('keydown', function(e) {
		const target = e.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (e.key === 'Enter') {
			const li = target.closest('li');
			if (!li || !li.dataset.id) return;
			saveEdit(li.dataset.id, target.value);
		}
		if (e.key === 'Escape') {
			cancelEdit();
		}
	});

	// 초기 렌더 및 실시간 구독 시작
	render();
	subscribeTodos();
})();

// 날짜 유틸리티
function toISODate(date) {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

function startOfMonth(date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, amount) {
	return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function addDays(date, amount) {
	const d = new Date(date);
	d.setDate(d.getDate() + amount);
	return d;
}

function gridStart(monthStart) {
	const day = monthStart.getDay();
	return addDays(monthStart, -((day + 6) % 7)); // 월요일 시작처럼 보이게 조정
}

function formatMonth(date) {
	return `${date.getFullYear()}년 ${String(date.getMonth() + 1).padStart(2, '0')}월`;
}

function normalizeDateInput(val) {
	if (!val) return null;
	// 입력은 이미 YYYY-MM-DD 형태
	return val;
}



```

요청하신 3가지를 모두 반영했습니다.

- 날짜 입력 우측 달력 아이콘 추가
  - `index.html`의 날짜 입력을 `date-field`로 감싸고 아이콘 버튼(`id="calendar-icon"`)을 추가했어요.
  - `app.js`에서 아이콘 클릭 시 네이티브 date picker를 열거나(`showPicker` 지원 시), 포커스하도록 처리했습니다.
  - `styles.css`에 아이콘 위치/호버 스타일을 추가했습니다.

- 달력 보기 상단 요일 헤더 + 주말 색상
  - `index.html`에 `calendar-weekdays` 영역을 추가.
  - `app.js`의 `renderCalendar()`에서 월~일 헤더를 렌더.
  - 토/일은 셀 클래스 `calendar__cell--sat`, `calendar__cell--sun`을 추가해 배경색을 다르게 보여줍니다.
  - 관련 스타일을 `styles.css`에 추가했습니다.

- 달력 인터랙션: 셀 클릭으로 신규, 뱃지 클릭으로 수정
  - 달력 셀을 클릭하면 해당 날짜로 새 할일을 `prompt`로 입력 받아 Firebase에 저장됩니다.
  - 셀 안의 뱃지를 클릭하면 기존 항목의 제목을 `prompt`로 편집합니다. 비워서 저장하면 삭제됩니다.
  - 이벤트 위임으로 `#calendar-grid` 하나에만 클릭 리스너를 둬 성능과 단순성을 유지했습니다.

추가 안내
- 필요하면 달력 셀 클릭 시 모달 폼(제목/날짜)을 띄우는 방식으로 UX를 더 개선할 수 있어요.
- 리스트/달력 모두에서 날짜 수정까지 지원하길 원하시면 인라인 편집에 `date` 입력을 함께 넣는 작업도 이어서 해드릴 수 있습니다.

---

**User**

달력보기에서 일요일은 제일 왼쪽으로 배치해주고, 각 셀의 크기를 동일하게 해줘,  할일이 입력된 셀위에 마우스를 갖다대면 입력된 내용을 미리보기 팝업창 형태로 띄워줘

---

**Cursor**

지금 달력의 주 시작요일을 일요일로 변경하고, 셀 높이를 균일하게 만들며, 셀에 마우스를 올리면 툴팁 팝업으로 내용을 미리보이게 수정하겠습니다. 바로 코드 업데이트를 적용합니다.

```css
* {
	box-sizing: border-box;
}

body {
	margin: 0;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue', Arial, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
	background: #0f172a;
	color: #e2e8f0;
}

.app {
	max-width: 720px;
	margin: 48px auto;
	padding: 24px;
	background: #111827;
	border: 1px solid #1f2937;
	border-radius: 12px;
	box-shadow: 0 10px 30px rgba(0,0,0,0.35);
}

.app__title {
	margin: 0 0 16px;
	font-size: 28px;
	letter-spacing: -0.5px;
}

.todo-form {
	display: flex;
	gap: 8px;
	margin-bottom: 20px;
}

.todo-form__input {
	flex: 1;
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
	outline: none;
}

.todo-form__input:focus {
	border-color: #60a5fa;
	box-shadow: 0 0 0 3px rgba(96,165,250,0.25);
}

.todo-form__button {
	padding: 12px 16px;
	border-radius: 10px;
	border: 1px solid #1d4ed8;
	background: #2563eb;
	color: #fff;
	cursor: pointer;
}

.todo-form__date {
	padding: 12px 14px;
	border-radius: 10px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

.date-field { position: relative; display: inline-flex; align-items: center; }
.date-field__icon { position: absolute; right: 8px; background: transparent; border: none; color: #94a3b8; cursor: pointer; padding: 4px; }
.date-field__icon:hover { color: #e2e8f0; }

.todo-form__button:hover {
	background: #1d4ed8;
}

.todo-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.todo-item {
	display: grid;
	grid-template-columns: 1fr auto;
	gap: 12px;
	align-items: center;
	padding: 12px 14px;
	border: 1px solid #1f2937;
	background: #0b1220;
	border-radius: 10px;
}

.todo-item__title {
	margin: 0;
	line-height: 1.4;
}

.todo-item__actions {
	display: flex;
	gap: 8px;
}

.button {
	padding: 8px 10px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}

.button--primary {
	border-color: #1d4ed8;
	background: #1d4ed8;
	color: #fff;
}

.button:hover {
	filter: brightness(1.1);
}

.todo-edit {
	display: grid;
	grid-template-columns: 1fr auto auto;
	gap: 8px;
	align-items: center;
}

.todo-edit__input {
	padding: 10px 12px;
	border-radius: 8px;
	border: 1px solid #334155;
	background: #0b1220;
	color: #e2e8f0;
}

/* 보기 전환 */
.view-toggle {
	display: inline-flex;
	gap: 8px;
	margin: 0 0 12px;
}
.view-toggle__btn {
	padding: 8px 12px;
	border-radius: 999px;
	border: 1px solid #334155;
	background: #0f172a;
	color: #e2e8f0;
	cursor: pointer;
}
.view-toggle__btn[aria-selected="true"] {
	background: #2563eb;
	border-color: #1d4ed8;
	color: #fff;
}

.view { display: none; }
.view--active { display: block; }

/* 달력 스타일 */
.calendar { background: #0b1220; border: 1px solid #1f2937; border-radius: 12px; padding: 12px; }
.calendar__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.calendar__title { margin: 0; font-size: 18px; }
.calendar__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; grid-auto-rows: 110px; }
.calendar__weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin: 6px 0; }
.calendar__weekday { text-align: center; font-size: 12px; color: #94a3b8; padding: 6px 0; background: #0f172a; border: 1px solid #1f2937; border-radius: 8px; }
.calendar__cell { border: 1px solid #1f2937; border-radius: 8px; padding: 6px; background: #0f172a; position: relative; overflow: visible; }
.calendar__cell--muted { opacity: 0.5; }
.calendar__cell--sat { background: #0f1930; }
.calendar__cell--sun { background: #30121a; }
.calendar__cell-date { font-size: 12px; color: #94a3b8; }
.calendar__badge { margin-top: 6px; display: block; padding: 2px 6px; border-radius: 6px; font-size: 12px; background: #22d3ee22; border: 1px solid #22d3ee55; color: #a5f3fc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* 셀 툴팁 */
.calendar__tooltip { position: absolute; left: 6px; top: 28px; max-width: 240px; min-width: 160px; background: #111827; color: #e2e8f0; border: 1px solid #334155; border-radius: 8px; padding: 8px; box-shadow: 0 8px 20px rgba(0,0,0,0.45); display: none; z-index: 20; }
.calendar__tooltip-title { font-size: 12px; margin: 0 0 6px; color: #94a3b8; }
.calendar__tooltip-item { font-size: 13px; margin: 4px 0; }
.calendar__cell:hover .calendar__tooltip { display: block; }


```

