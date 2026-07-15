// 메모리 상태 — LocalStorage와 항상 동기화됨
let todos = [];
let nextId = 1;
// 현재 선택된 필터: 'all' | 'active' | 'done'
let currentFilter = 'all';

function initApp() {
  loadTodos();
  render();

  const input = document.querySelector('.todo-input');
  const addBtn = document.querySelector('.add-btn');
  const clearDoneBtn = document.querySelector('.clear-done-btn');

  addBtn.addEventListener('click', handleAdd);
  // Enter 키로도 추가 가능
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });
  clearDoneBtn.addEventListener('click', clearDone);

  // 필터 버튼 이벤트 위임
  document.querySelector('.filter-row').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (btn) setFilter(btn.dataset.filter);
  });
}

function handleAdd() {
  const input = document.querySelector('.todo-input');
  const text = input.value.trim();

  if (!text) {
    alert('할 일을 입력하세요');
    input.focus();
    return;
  }

  // 중복 방지: 텍스트가 동일한 항목이 이미 있으면 차단
  const isDuplicate = todos.some((t) => t.text === text);
  if (isDuplicate) {
    alert('이미 등록된 할 일입니다');
    input.focus();
    return;
  }

  todos.push({ id: nextId++, text, done: false });
  input.value = '';
  input.focus();
  saveTodos();
  render();
}

function toggleDone(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.done = !todo.done;
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

// 완료된 항목 일괄 삭제
function clearDone() {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
}

// 필터 변경
function setFilter(filter) {
  currentFilter = filter;
  render();
}

// LocalStorage에 저장
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
  localStorage.setItem('nextId', String(nextId));
}

// 앱 시작 시 LocalStorage에서 복원
function loadTodos() {
  const saved = localStorage.getItem('todos');
  if (saved) {
    todos = JSON.parse(saved);
    nextId = Number(localStorage.getItem('nextId')) || todos.length + 1;
  }
}

// 상태가 바뀔 때마다 목록 전체를 다시 그림
function render() {
  renderCount();
  renderFilters();
  renderList();
  renderClearBtn();
}

function renderCount() {
  const total = todos.length;
  const done = todos.filter((t) => t.done).length;
  document.querySelector('.todo-count').textContent =
    `전체 ${total}개 · 완료 ${done}개`;
}

// 선택된 필터 버튼 강조
function renderFilters() {
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });
}

// 완료된 항목이 없으면 일괄 삭제 버튼 비활성화
function renderClearBtn() {
  const hasDone = todos.some((t) => t.done);
  document.querySelector('.clear-done-btn').disabled = !hasDone;
}

function renderList() {
  const list = document.querySelector('.todo-list');

  // 현재 필터에 맞는 항목만 추출
  const filtered = todos.filter((t) => {
    if (currentFilter === 'active') return !t.done;
    if (currentFilter === 'done') return t.done;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<p class="empty-msg">할 일이 없습니다 🎉</p>';
    return;
  }

  list.innerHTML = filtered
    .map(
      (todo) => `
    <li class="todo-item${todo.done ? ' done' : ''}">
      <input
        type="checkbox"
        ${todo.done ? 'checked' : ''}
        onchange="toggleDone(${todo.id})"
      />
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-btn" onclick="deleteTodo(${todo.id})">✕</button>
    </li>`
    )
    .join('');
}

// XSS 방어: innerHTML에 삽입 전 사용자 입력을 이스케이프 처리
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', initApp);
