const STORAGE_KEY = "todo-list-items";
const THEME_STORAGE_KEY = "todo-list-theme";

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const remainingCount = document.querySelector("#remaining-count");
const clearCompletedButton = document.querySelector("#clear-completed-button");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");
const filterButtons = document.querySelectorAll("[data-filter]");
const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

let currentFilter = "all";

function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    if (!Array.isArray(savedTodos)) {
      return [];
    }

    return savedTodos.filter(
      (todo) =>
        todo &&
        typeof todo.id === "string" &&
        typeof todo.text === "string" &&
        typeof todo.completed === "boolean",
    );
  } catch {
    return [];
  }
}

let todos = loadTodos();
let themePreference = localStorage.getItem(THEME_STORAGE_KEY);
if (themePreference !== "light" && themePreference !== "dark") {
  themePreference = null;
}

let currentTheme = themePreference || (colorSchemeQuery.matches ? "dark" : "light");

function updateTheme() {
  document.documentElement.dataset.theme = currentTheme;
  const isDark = currentTheme === "dark";
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? "淺色模式" : "深色模式";
  themeToggle.setAttribute("aria-label", `切換至${isDark ? "淺色" : "深色"}模式`);
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function renderTodos() {
  todoList.replaceChildren();

  const visibleTodos = todos.filter((todo) => {
    if (currentFilter === "active") {
      return !todo.completed;
    }

    if (currentFilter === "completed") {
      return todo.completed;
    }

    return true;
  });

  visibleTodos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = "todo-item";
    item.classList.toggle("is-completed", todo.completed);

    const checkbox = document.createElement("input");
    checkbox.className = "todo-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `完成：${todo.text}`);
    checkbox.addEventListener("change", () => {
      todo.completed = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `刪除：${todo.text}`);
    deleteButton.addEventListener("click", () => {
      todos = todos.filter((itemToKeep) => itemToKeep.id !== todo.id);
      saveTodos();
      renderTodos();
    });

    item.append(checkbox, text, deleteButton);
    todoList.append(item);
  });

  const unfinishedCount = todos.filter((todo) => !todo.completed).length;
  clearCompletedButton.disabled = !todos.some((todo) => todo.completed);
  emptyState.hidden = visibleTodos.length > 0;
  if (visibleTodos.length === 0) {
    emptyState.textContent =
      currentFilter === "active"
        ? "目前沒有未完成的待辦事項。"
        : currentFilter === "completed"
          ? todos.length > 0
            ? "目前沒有已完成的事項。取消完成的項目仍保留在清單中，可切換「全部」或「未完成」查看。"
            : "目前沒有已完成的待辦事項。"
          : "還沒有任何待辦事項,新增一個吧!";
  }
  remainingCount.textContent = `未完成: ${unfinishedCount} 項`;
}

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  themePreference = currentTheme;
  localStorage.setItem(THEME_STORAGE_KEY, themePreference);
  updateTheme();
});

colorSchemeQuery.addEventListener("change", (event) => {
  if (!themePreference) {
    currentTheme = event.matches ? "dark" : "light";
    updateTheme();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderTodos();
  });
});

clearCompletedButton.addEventListener("click", () => {
  const completedCount = todos.filter((todo) => todo.completed).length;

  if (completedCount === 0 || !window.confirm(`確定要清除 ${completedCount} 項已完成的待辦事項嗎？`)) {
    return;
  }

  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();

  if (!text) {
    todoInput.focus();
    return;
  }

  todos.push({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
    text,
    completed: false,
  });

  saveTodos();
  renderTodos();
  todoInput.value = "";
  todoInput.focus();
});

updateTheme();
updateFilterButtons();
renderTodos();