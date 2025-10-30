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
			const names = ['일','월','화','수','목','금','토'];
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
			if (dayTodos.length > 0) {
				const tip = document.createElement('div');
				tip.className = 'calendar__tooltip';
				tip.innerHTML = `
					<p class="calendar__tooltip-title">${dateIso}</p>
					${dayTodos.map(function(t){ return `<div class=\"calendar__tooltip-item\">• ${sanitize(t.title)}</div>`; }).join('')}
				`;
				cell.appendChild(tip);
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
	const day = monthStart.getDay(); // 0: 일요일
	return addDays(monthStart, -day); // 일요일 시작
}

function formatMonth(date) {
	return `${date.getFullYear()}년 ${String(date.getMonth() + 1).padStart(2, '0')}월`;
}

function normalizeDateInput(val) {
	if (!val) return null;
	// 입력은 이미 YYYY-MM-DD 형태
	return val;
}


