const input = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const themeBtn = document.getElementById("themeBtn");
const taskCount = document.getElementById("taskCount");
const clearCompletedBtn = document.getElementById("clearCompleted");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let filter = "all";
let dragIndex = null;

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function updateCounter() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;

    taskCount.innerText = `Total: ${total} | Active: ${active} | Completed: ${completed}`;
}

function getFilteredTodos() {
    if (filter === "active") return todos.filter(t => !t.completed);
    if (filter === "completed") return todos.filter(t => t.completed);
    return todos;
}

function renderTodos() {
    todoList.innerHTML = "";
    const filteredTodos = getFilteredTodos();

    filteredTodos.forEach(todo => {
        const li = document.createElement("li");
        li.draggable = true;
        if (todo.completed) li.classList.add("completed");

        li.addEventListener("dragstart", () => {
            dragIndex = todos.indexOf(todo);
            li.classList.add("dragging");
        });

        li.addEventListener("dragend", () => {
            li.classList.remove("dragging");
            dragIndex = null;
        });

        li.addEventListener("dragover", e => e.preventDefault());

        li.addEventListener("drop", () => {
            const dropIndex = todos.indexOf(todo);
            if (dragIndex === null || dragIndex === dropIndex) return;

            const draggedItem = todos.splice(dragIndex, 1)[0];
            todos.splice(dropIndex, 0, draggedItem);

            saveTodos();
            renderTodos();
        });

        const span = document.createElement("span");
        span.innerText = todo.text;
        span.onclick = () => {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
        };

        const actions = document.createElement("div");
        actions.className = "actions";

        const editBtn = document.createElement("button");
        editBtn.innerText = "Edit";
        editBtn.className = "edit";
        editBtn.onclick = () => {
            const newText = prompt("Edit task", todo.text);
            if (newText) {
                todo.text = newText.trim();
                saveTodos();
                renderTodos();
            }
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.className = "delete";
        deleteBtn.onclick = () => {
            todos.splice(todos.indexOf(todo), 1);
            saveTodos();
            renderTodos();
        };

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(span);
        li.appendChild(actions);
        todoList.appendChild(li);
    });

    updateCounter();
}

function addTodo() {
    const text = input.value.trim();
    if (!text) return;

    todos.push({ text, completed: false });
    saveTodos();
    renderTodos();
    input.value = "";
}

function setFilter(type) {
    filter = type;
    renderTodos();
}

clearCompletedBtn.onclick = () => {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    renderTodos();
};

addBtn.onclick = addTodo;

input.addEventListener("keydown", e => {
    if (e.key === "Enter") addTodo();
});

themeBtn.onclick = () => {
    document.body.classList.toggle("dark");
};

renderTodos();
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js");
}
