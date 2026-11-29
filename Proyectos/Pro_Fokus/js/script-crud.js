"use strict";

const addTaskButton = document.querySelector(".app__button--add-task");
const taskForm = document.querySelector(".app__form-add-task");
const taskTextarea = document.querySelector(".app__form-textarea");
const taskList = document.querySelector(".app__section-task-list");
const activeTaskDescription = document.querySelector(".app__section-active-task-description");
const removeCompletedButton = document.getElementById("btn-remover-concluidas");
const removeAllButton = document.getElementById("btn-remover-todas");
const moreButton = document.querySelector(".app_button-more");
const taskMenu = document.querySelector(".app__section-task-header__ul");
const cancelButton = document.querySelector(".app__form-footer__button--cancel");
const deleteButton = document.querySelector(".app__form-footer__button--delete");
const formTitle = document.querySelector(".app__form-label");

const storedTasks = (() => {
    try {
        const parsed = JSON.parse(localStorage.getItem("tareas") || "[]");
        return Array.isArray(parsed)
            ? parsed.filter((task) => task && typeof task.descripcion === "string")
            : [];
    } catch {
        return [];
    }
})();

let tasks = storedTasks.map((task) => ({ descripcion: task.descripcion, complete: Boolean(task.complete) }));
let selectedTask = null;
let editingTask = null;

function saveTasks() {
    localStorage.setItem("tareas", JSON.stringify(tasks));
}

function closeTaskForm() {
    taskForm.classList.add("hidden");
    taskForm.setAttribute("aria-hidden", "true");
    taskForm.reset();
    editingTask = null;
}

function openTaskForm(task = null) {
    editingTask = task;
    formTitle.textContent = task ? "Editando tarea" : "Agregando tarea";
    taskTextarea.value = task ? task.descripcion : "";
    deleteButton.classList.toggle("hidden", !task);
    taskForm.classList.remove("hidden");
    taskForm.setAttribute("aria-hidden", "false");
    taskTextarea.focus();
}

function clearSelection() {
    selectedTask = null;
    activeTaskDescription.textContent = "";
    taskList.querySelectorAll(".app__section-task-list-item-active").forEach((item) => {
        item.classList.remove("app__section-task-list-item-active");
    });
}

function selectTask(task, item) {
    if (selectedTask === task) {
        clearSelection();
        return;
    }
    clearSelection();
    selectedTask = task;
    item.classList.add("app__section-task-list-item-active");
    activeTaskDescription.textContent = task.descripcion;
}

function renderTasks() {
    taskList.replaceChildren();
    tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "app__section-task-list-item";
        item.tabIndex = task.complete ? -1 : 0;
        item.setAttribute("aria-label", `${task.descripcion}${task.complete ? ", completada" : ", seleccionar tarea"}`);

        const status = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        status.setAttribute("class", "app__section-task-icon-status");
        status.setAttribute("width", "24");
        status.setAttribute("height", "24");
        status.setAttribute("viewBox", "0 0 24 24");
        status.innerHTML = '<circle cx="12" cy="12" r="12" fill="#FFF"></circle><path d="M9 16.1719 19.5938 5.5781 21 6.9844 9 18.9844 3.4219 13.4062 4.8281 12 9 16.1719Z" fill="#01080E"></path>';

        const description = document.createElement("p");
        description.className = "app__section-task-list-item-description";
        description.textContent = task.descripcion;
        item.append(status, description);

        const actions = document.createElement("div");
        actions.className = "app__section-task-actions";
        if (task.complete) {
            item.classList.add("app__section-task-list-item-complete");
            const repeat = document.createElement("button");
            repeat.type = "button";
            repeat.className = "app__task-action";
            repeat.textContent = "Repetir";
            repeat.setAttribute("aria-label", `Repetir tarea: ${task.descripcion}`);
            repeat.addEventListener("click", () => {
                task.complete = false;
                selectedTask = task;
                activeTaskDescription.textContent = task.descripcion;
                saveTasks();
                renderTasks();
            });

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "app__task-action app__task-action--delete";
            remove.textContent = "Eliminar";
            remove.setAttribute("aria-label", `Eliminar tarea: ${task.descripcion}`);
            remove.addEventListener("click", () => {
                tasks = tasks.filter((savedTask) => savedTask !== task);
                if (selectedTask === task) clearSelection();
                saveTasks();
                renderTasks();
            });

            actions.append(repeat, remove);
        } else {
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "app_button-edit";
            edit.setAttribute("aria-label", `Editar: ${task.descripcion}`);
            const editIcon = document.createElement("img");
            editIcon.src = "./imagenes/edit.png";
            editIcon.alt = "";
            edit.append(editIcon);
            actions.append(edit);
            item.addEventListener("click", () => selectTask(task, item));
            item.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectTask(task, item);
                }
            });
            edit.addEventListener("click", (event) => {
                event.stopPropagation();
                openTaskForm(task);
            });
        }
        item.append(actions);
        if (selectedTask === task) item.classList.add("app__section-task-list-item-active");
        taskList.append(item);
    });
}

addTaskButton.addEventListener("click", () => {
    if (taskForm.classList.contains("hidden")) openTaskForm();
    else closeTaskForm();
});

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const description = taskTextarea.value.trim();
    if (!description) {
        taskTextarea.focus();
        return;
    }
    if (editingTask) {
        editingTask.descripcion = description;
        if (selectedTask === editingTask) activeTaskDescription.textContent = description;
    } else {
        tasks.push({ descripcion: description, complete: false });
    }
    saveTasks();
    renderTasks();
    closeTaskForm();
});

cancelButton.addEventListener("click", closeTaskForm);
deleteButton.addEventListener("click", () => {
    if (!editingTask) return;
    const removedTask = editingTask;
    tasks = tasks.filter((task) => task !== removedTask);
    if (selectedTask === removedTask) clearSelection();
    saveTasks();
    renderTasks();
    closeTaskForm();
});

moreButton.setAttribute("aria-expanded", "false");
moreButton.setAttribute("aria-label", "Opciones de tareas");
moreButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = taskMenu.classList.toggle("is-open");
    moreButton.setAttribute("aria-expanded", String(isOpen));
});
document.addEventListener("click", (event) => {
    if (!taskMenu.contains(event.target) && !moreButton.contains(event.target)) {
        taskMenu.classList.remove("is-open");
        moreButton.setAttribute("aria-expanded", "false");
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeTaskForm();
        taskMenu.classList.remove("is-open");
        moreButton.setAttribute("aria-expanded", "false");
    }
});

function removeTasks(completedOnly) {
    const removed = new Set(tasks.filter((task) => !completedOnly || task.complete));
    tasks = tasks.filter((task) => !removed.has(task));
    if (selectedTask && removed.has(selectedTask)) clearSelection();
    saveTasks();
    renderTasks();
    taskMenu.classList.remove("is-open");
    moreButton.setAttribute("aria-expanded", "false");
}
removeCompletedButton.addEventListener("click", () => removeTasks(true));
removeAllButton.addEventListener("click", () => removeTasks(false));

document.addEventListener("EnfoqueFinalizado", () => {
    if (!selectedTask || selectedTask.complete) return;
    selectedTask.complete = true;
    clearSelection();
    saveTasks();
    renderTasks();
});

renderTasks();
