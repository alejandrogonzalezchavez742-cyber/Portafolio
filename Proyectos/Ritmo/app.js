"use strict";

const TASKS_KEY = "ritmo-tasks-v1";
const THEME_KEY = "ritmo-theme-v1";
const STATUS_LABELS = {
  todo: "Por hacer",
  progress: "En progreso",
  done: "Completada",
};
const PRIORITY_LABELS = {
  high: "Alta",
  medium: "Media",
  low: "Baja",
};
const PRIORITY_FILTER_LABELS = {
  all: "Todas las prioridades",
  high: "Prioridad alta",
  medium: "Prioridad media",
  low: "Prioridad baja",
};
const EMPTY_MESSAGES = {
  todo: "Nada pendiente. Buen momento para planificar.",
  progress: "Todavía no hay nada en marcha.",
  done: "Tus logros aparecerán aquí.",
};
const NO_MATCH_MESSAGE = "No hay tareas que coincidan con esta búsqueda.";
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const VALID_STATUSES = new Set(Object.keys(STATUS_LABELS));
const VALID_PRIORITIES = new Set(Object.keys(PRIORITY_LABELS));

const board = document.querySelector("#task-board");
const taskTemplate = document.querySelector("#task-template");
const taskDialog = document.querySelector("#task-dialog");
const taskForm = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const descriptionInput = document.querySelector("#task-description");
const priorityInput = document.querySelector("#task-priority");
const statusInput = document.querySelector("#task-status");
const dialogTitle = document.querySelector("#dialog-title");
const saveButton = document.querySelector("#save-task");
const themeToggle = document.querySelector("#theme-toggle");
const notice = document.querySelector("#notice");
const searchInput = document.querySelector("#task-search");
const priorityFilter = document.querySelector("#priority-filter");
const priorityFilterTrigger = document.querySelector("#priority-filter-trigger");
const priorityFilterMenu = document.querySelector("#priority-filter-menu");
const priorityFilterOptions = [...priorityFilterMenu.querySelectorAll("[data-priority]")];
const themeColor = document.querySelector("#theme-color");

let editingTaskId = null;
let draggedTaskId = null;
let noticeTimer = 0;
let priorityMenuTimer = 0;
let selectedPriority = "all";
let tasks = loadTasks();

function isTask(value) {
  return value
    && typeof value.id === "string"
    && typeof value.title === "string"
    && typeof value.description === "string"
    && VALID_STATUSES.has(value.status)
    && VALID_PRIORITIES.has(value.priority)
    && typeof value.createdAt === "string";
}

function loadTasks() {
  try {
    const stored = localStorage.getItem(TASKS_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new TypeError("El formato guardado no es una lista.");
    const validTasks = parsed.filter(isTask);

    if (validTasks.length !== parsed.length) {
      showNotice("Algunas tareas guardadas no se pudieron recuperar.", true, 7000);
    }

    return validTasks;
  } catch (error) {
    console.error("No se pudieron leer las tareas guardadas.", error);
    showNotice("No se pudieron leer las tareas guardadas en este dispositivo.", true, 7000);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("No se pudieron guardar las tareas.", error);
    showNotice("No se guardaron los cambios. Revisa el almacenamiento disponible del navegador.", true, 7000);
    return false;
  }
}

function getPreferredTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch (error) {
    console.error("No se pudo leer la preferencia de tema.", error);
    showNotice("No se pudo guardar la preferencia de tema en este dispositivo.", true, 6000);
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  themeColor.content = theme === "dark" ? "#111815" : "#f5f6f4";

  const label = theme === "dark" ? "Activar modo claro" : "Activar modo oscuro";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);

  if (!persist) return;

  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error("No se pudo guardar la preferencia de tema.", error);
    showNotice("El tema cambió, pero no se pudo guardar la preferencia.", true, 6000);
  }
}

function showNotice(message, isError = false, duration = 3000) {
  window.clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.toggle("is-error", isError);
  notice.classList.add("is-visible");
  noticeTimer = window.setTimeout(() => {
    notice.classList.remove("is-visible");
  }, duration);
}

function openPriorityMenu() {
  window.clearTimeout(priorityMenuTimer);
  priorityFilterMenu.hidden = false;
  priorityFilterMenu.inert = false;
  priorityFilter.classList.add("is-open");
  priorityFilterMenu.setAttribute("aria-hidden", "false");
  priorityFilterTrigger.setAttribute("aria-expanded", "true");
  priorityFilterOptions.find((option) => option.dataset.priority === selectedPriority)?.focus();

  window.requestAnimationFrame(() => {
    if (priorityFilterTrigger.getAttribute("aria-expanded") !== "true") return;
    priorityFilterMenu.classList.add("is-open");
  });
}

function closePriorityMenu(restoreFocus = false) {
  window.clearTimeout(priorityMenuTimer);
  priorityFilterTrigger.setAttribute("aria-expanded", "false");
  priorityFilterMenu.setAttribute("aria-hidden", "true");
  priorityFilterMenu.inert = true;
  priorityFilter.classList.remove("is-open");
  priorityFilterMenu.classList.remove("is-open");
  priorityMenuTimer = window.setTimeout(() => {
    priorityFilterMenu.hidden = true;
  }, 180);

  if (restoreFocus) priorityFilterTrigger.focus();
}

function selectPriority(priority) {
  if (priority !== "all" && !VALID_PRIORITIES.has(priority)) return;

  selectedPriority = priority;
  priorityFilter.querySelector(".priority-filter__trigger-label").textContent = PRIORITY_FILTER_LABELS[priority];
  priorityFilterOptions.forEach((option) => {
    option.setAttribute("aria-checked", String(option.dataset.priority === priority));
  });
  closePriorityMenu(true);
  renderTasks();
}

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatCreatedDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Añadida recientemente";

  return `Añadida ${new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
  }).format(date)}`;
}

function getVisibleTasks(status) {
  const query = searchInput.value.trim().toLocaleLowerCase("es");

  return tasks
    .filter((task) => task.status === status)
    .filter((task) => selectedPriority === "all" || task.priority === selectedPriority)
    .filter((task) => {
      if (!query) return true;
      return `${task.title} ${task.description}`.toLocaleLowerCase("es").includes(query);
    })
    .sort((first, second) => {
      const priorityDifference = PRIORITY_ORDER[first.priority] - PRIORITY_ORDER[second.priority];
      if (priorityDifference !== 0) return priorityDifference;
      return second.createdAt.localeCompare(first.createdAt);
    });
}

function createTaskCard(task) {
  const card = taskTemplate.content.firstElementChild.cloneNode(true);
  const priorityBadge = card.querySelector(".priority-badge");
  const title = card.querySelector(".task-card__title");
  const description = card.querySelector(".task-card__description");
  const date = card.querySelector(".task-card__date");
  const moveSelect = card.querySelector(".task-move");

  card.dataset.taskId = task.id;
  priorityBadge.classList.add(`priority-badge--${task.priority}`);
  priorityBadge.textContent = `Prioridad ${PRIORITY_LABELS[task.priority]}`;
  title.textContent = task.title;
  description.textContent = task.description;
  date.textContent = formatCreatedDate(task.createdAt);
  moveSelect.value = task.status;
  moveSelect.setAttribute("aria-label", `Estado de ${task.title}`);
  card.querySelector(".task-edit").setAttribute("aria-label", `Editar ${task.title}`);
  card.querySelector(".task-delete").setAttribute("aria-label", `Eliminar ${task.title}`);

  return card;
}

function renderTasks() {
  const visibleTotal = { todo: 0, progress: 0, done: 0 };

  for (const status of Object.keys(STATUS_LABELS)) {
    const list = board.querySelector(`[data-cards-for="${status}"]`);
    const emptyState = board.querySelector(`[data-empty-for="${status}"]`);
    const visibleTasks = getVisibleTasks(status);
    const fragment = document.createDocumentFragment();
    const hasTasksInStatus = tasks.some((task) => task.status === status);
    const hasActiveFilters = searchInput.value.trim().length > 0 || selectedPriority !== "all";

    visibleTasks.forEach((task) => fragment.append(createTaskCard(task)));
    list.replaceChildren(fragment);
    visibleTotal[status] = visibleTasks.length;
    board.querySelector(`[data-count-for="${status}"]`).textContent = String(visibleTasks.length);
    emptyState.hidden = visibleTasks.length > 0;
    emptyState.querySelector(".column-empty__message").textContent = hasTasksInStatus && visibleTasks.length === 0
      ? NO_MATCH_MESSAGE
      : EMPTY_MESSAGES[status];
    const createTaskButton = emptyState.querySelector(".column-empty__action");
    if (createTaskButton) createTaskButton.hidden = hasTasksInStatus || hasActiveFilters;
  }

  document.querySelector("#total-count").textContent = String(tasks.length);
  document.querySelector("#progress-count").textContent = String(
    tasks.filter((task) => task.status === "progress").length,
  );
  document.querySelector("#done-count").textContent = String(
    tasks.filter((task) => task.status === "done").length,
  );
  board.setAttribute("aria-label", `Tablero con ${visibleTotal.todo + visibleTotal.progress + visibleTotal.done} tareas visibles`);
}

function openTaskDialog(task = null, initialStatus = "todo") {
  editingTaskId = task ? task.id : null;
  dialogTitle.textContent = task ? "Editar tarea" : "Nueva tarea";
  saveButton.textContent = task ? "Guardar cambios" : "Guardar tarea";
  titleInput.value = task ? task.title : "";
  descriptionInput.value = task ? task.description : "";
  priorityInput.value = task ? task.priority : "medium";
  statusInput.value = task ? task.status : initialStatus;

  taskDialog.showModal();
  window.requestAnimationFrame(() => titleInput.focus());
}

function moveTask(taskId, nextStatus) {
  if (!VALID_STATUSES.has(nextStatus)) return;
  const task = tasks.find((item) => item.id === taskId);
  if (!task || task.status === nextStatus) return;

  task.status = nextStatus;
  const saved = saveTasks();
  renderTasks();
  if (saved) showNotice(`“${task.title}” pasó a ${STATUS_LABELS[nextStatus]}.`);
}

function deleteTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  const confirmed = window.confirm(`¿Eliminar “${task.title}”? Esta acción no se puede deshacer.`);
  if (!confirmed) return;

  tasks = tasks.filter((item) => item.id !== taskId);
  const saved = saveTasks();
  renderTasks();
  document.querySelector(`[data-add-task][data-status="${task.status}"]`).focus();
  if (saved) showNotice("Tarea eliminada.");
}

function openNewTaskFromButton(button) {
  openTaskDialog(null, button.dataset.status || "todo");
}

function updateTodayDate() {
  const date = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  document.querySelector("#today-date").textContent = date;
}

document.querySelectorAll("[data-add-task]").forEach((button) => {
  button.addEventListener("click", () => openNewTaskFromButton(button));
});

document.querySelector("[data-dialog-cancel]").addEventListener("click", () => taskDialog.close());
document.querySelector(".dialog-close").addEventListener("click", () => taskDialog.close());

taskDialog.addEventListener("click", (event) => {
  if (event.target === taskDialog) taskDialog.close();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskForm.reportValidity()) return;

  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity("Escribe un nombre para la tarea.");
    titleInput.reportValidity();
    titleInput.setCustomValidity("");
    return;
  }

  const now = new Date().toISOString();
  if (editingTaskId) {
    const task = tasks.find((item) => item.id === editingTaskId);
    if (!task) {
      showNotice("No encontramos la tarea que intentas editar.", true);
      taskDialog.close();
      return;
    }

    task.title = title;
    task.description = descriptionInput.value.trim();
    task.priority = priorityInput.value;
    task.status = statusInput.value;
    task.updatedAt = now;
  } else {
    tasks.push({
      id: createTaskId(),
      title,
      description: descriptionInput.value.trim(),
      priority: priorityInput.value,
      status: statusInput.value,
      createdAt: now,
      updatedAt: now,
    });
  }

  const saved = saveTasks();
  renderTasks();
  taskDialog.close();
  if (saved) showNotice(editingTaskId ? "Cambios guardados." : "Tarea creada.");
  editingTaskId = null;
});

board.addEventListener("click", (event) => {
  const card = event.target.closest(".task-card");
  if (!card) return;

  const task = tasks.find((item) => item.id === card.dataset.taskId);
  if (!task) return;

  if (event.target.closest(".task-edit")) openTaskDialog(task);
  if (event.target.closest(".task-delete")) deleteTask(task.id);
});

board.addEventListener("change", (event) => {
  const moveSelect = event.target.closest(".task-move");
  const card = moveSelect && moveSelect.closest(".task-card");
  if (card) moveTask(card.dataset.taskId, moveSelect.value);
});

searchInput.addEventListener("input", renderTasks);
priorityFilterTrigger.addEventListener("click", () => {
  if (priorityFilterTrigger.getAttribute("aria-expanded") === "true") {
    closePriorityMenu();
  } else {
    openPriorityMenu();
  }
});

priorityFilterTrigger.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  openPriorityMenu();
});

priorityFilterMenu.addEventListener("click", (event) => {
  const option = event.target.closest("[data-priority]");
  if (option) selectPriority(option.dataset.priority);
});

priorityFilterMenu.addEventListener("keydown", (event) => {
  const currentIndex = priorityFilterOptions.indexOf(event.target.closest("[data-priority]"));
  if (currentIndex === -1) return;

  let nextIndex = currentIndex;
  if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % priorityFilterOptions.length;
  else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + priorityFilterOptions.length) % priorityFilterOptions.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = priorityFilterOptions.length - 1;
  else if (event.key === "Escape") {
    event.preventDefault();
    closePriorityMenu(true);
    return;
  } else {
    return;
  }

  event.preventDefault();
  priorityFilterOptions[nextIndex].focus();
});

document.addEventListener("pointerdown", (event) => {
  if (!priorityFilter.contains(event.target)) closePriorityMenu();
});

document.addEventListener("focusin", (event) => {
  if (!priorityFilter.contains(event.target)) closePriorityMenu();
});

board.addEventListener("dragstart", (event) => {
  const card = event.target.closest(".task-card");
  if (!card || event.target.closest("button, select")) {
    event.preventDefault();
    return;
  }

  draggedTaskId = card.dataset.taskId;
  card.classList.add("is-dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedTaskId);
});

board.addEventListener("dragend", (event) => {
  const card = event.target.closest(".task-card");
  if (card) card.classList.remove("is-dragging");
  board.querySelectorAll(".is-drop-target").forEach((column) => column.classList.remove("is-drop-target"));
  draggedTaskId = null;
});

board.addEventListener("dragover", (event) => {
  const column = event.target.closest(".board-column");
  if (!column || !draggedTaskId) return;

  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  column.classList.add("is-drop-target");
});

board.addEventListener("dragleave", (event) => {
  const column = event.target.closest(".board-column");
  if (column && !column.contains(event.relatedTarget)) column.classList.remove("is-drop-target");
});

board.addEventListener("drop", (event) => {
  const column = event.target.closest(".board-column");
  if (!column || !draggedTaskId) return;

  event.preventDefault();
  const taskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
  column.classList.remove("is-drop-target");
  moveTask(taskId, column.dataset.status);
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
  if (meta !== themeColor) meta.remove();
});

const theme = getPreferredTheme();
setTheme(theme, false);
updateTodayDate();
renderTasks();
