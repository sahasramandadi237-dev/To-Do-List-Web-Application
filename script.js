// =========================
// TASK DATA
// =========================

let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;


// =========================
// HTML ELEMENTS
// =========================

const modalOverlay = document.getElementById("modal-overlay");

const addTaskBtn = document.getElementById("add-task-btn");
const emptyAddBtn = document.getElementById("empty-add-btn");

const closeModalBtn = document.getElementById("close-modal");
const cancelBtn = document.getElementById("cancel-btn");

const taskForm = document.getElementById("task-form");

const modalTitle = document.getElementById("modal-title");

const taskTitle = document.getElementById("task-title");
const taskDescription = document.getElementById("task-description");
const taskDate = document.getElementById("task-date");
const taskTime = document.getElementById("task-time");
const taskPriority = document.getElementById("task-priority");
const taskCategory = document.getElementById("task-category");

const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

const filterButtons =
    document.querySelectorAll(".filter-btn");


// =========================
// OPEN ADD TASK MODAL
// =========================

function openAddModal() {

    editingTaskId = null;

    modalTitle.textContent = "Add New Task";

    taskForm.reset();

    taskPriority.value = "medium";

    taskCategory.value = "study";

    modalOverlay.classList.add("active");

    taskTitle.focus();
}


// =========================
// CLOSE MODAL
// =========================

function closeModal() {

    modalOverlay.classList.remove("active");

    editingTaskId = null;

    taskForm.reset();
}


// =========================
// ADD TASK BUTTONS
// =========================

addTaskBtn.addEventListener(
    "click",
    openAddModal
);

emptyAddBtn.addEventListener(
    "click",
    openAddModal
);

closeModalBtn.addEventListener(
    "click",
    closeModal
);

cancelBtn.addEventListener(
    "click",
    closeModal
);


// =========================
// CLOSE MODAL WHEN CLICKING OUTSIDE
// =========================

modalOverlay.addEventListener(
    "click",
    function (event) {

        if (event.target === modalOverlay) {

            closeModal();

        }

    }
);


// =========================
// SAVE TASK
// =========================

taskForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();

        const title =
            taskTitle.value.trim();

        const description =
            taskDescription.value.trim();

        const date =
            taskDate.value;

        const time =
            taskTime.value;

        const priority =
            taskPriority.value;

        const category =
            taskCategory.value;


        if (title === "") {

            alert("Please enter a task title.");

            return;

        }


        // =========================
        // EDIT EXISTING TASK
        // =========================

        if (editingTaskId !== null) {

            const task =
                tasks.find(function (item) {

                    return item.id === editingTaskId;

                });


            if (task) {

                task.title = title;

                task.description = description;

                task.date = date;

                task.time = time;

                task.priority = priority;

                task.category = category;

            }

        }


        // =========================
        // CREATE NEW TASK
        // =========================

        else {

            const newTask = {

                id: Date.now(),

                title: title,

                description: description,

                date: date,

                time: time,

                priority: priority,

                category: category,

                completed: false,

                createdAt: Date.now()

            };


            tasks.push(newTask);

        }


        saveTasks();

        renderTasks();

        closeModal();

    }
);


// =========================
// SAVE TO LOCAL STORAGE
// =========================

function saveTasks() {

    localStorage.setItem(
        "todoTasks",
        JSON.stringify(tasks)
    );

}


// =========================
// RENDER TASKS
// =========================

function renderTasks() {

    let filteredTasks = [...tasks];


    // =========================
    // FILTER
    // =========================

    if (currentFilter === "pending") {

        filteredTasks =
            filteredTasks.filter(function (task) {

                return !task.completed;

            });

    }


    if (currentFilter === "completed") {

        filteredTasks =
            filteredTasks.filter(function (task) {

                return task.completed;

            });

    }


    // =========================
    // SEARCH
    // =========================

    const searchText =
        searchInput.value
            .trim()
            .toLowerCase();


    if (searchText !== "") {

        filteredTasks =
            filteredTasks.filter(function (task) {

                return (
                    task.title.toLowerCase().includes(searchText) ||
                    task.description.toLowerCase().includes(searchText) ||
                    task.category.toLowerCase().includes(searchText)
                );

            });

    }


    // =========================
    // SORT
    // =========================

    if (sortSelect.value === "newest") {

        filteredTasks.sort(function (a, b) {

            return b.createdAt - a.createdAt;

        });

    }


    else if (sortSelect.value === "oldest") {

        filteredTasks.sort(function (a, b) {

            return a.createdAt - b.createdAt;

        });

    }


    else if (sortSelect.value === "priority") {

        const priorityOrder = {

            high: 1,
            medium: 2,
            low: 3

        };


        filteredTasks.sort(function (a, b) {

            return (
                priorityOrder[a.priority] -
                priorityOrder[b.priority]
            );

        });

    }


    // =========================
    // CLEAR TASK LIST
    // =========================

    taskList.innerHTML = "";


    // =========================
    // EMPTY STATE
    // =========================

    if (filteredTasks.length === 0) {

        taskList.appendChild(
            createEmptyState()
        );

        updateCounts();

        return;

    }


    // =========================
    // CREATE TASK CARDS
    // =========================

    filteredTasks.forEach(function (task) {

        const card =
            createTaskCard(task);

        taskList.appendChild(card);

    });


    updateCounts();

}


// =========================
// CREATE EMPTY STATE
// =========================

function createEmptyState() {

    const div =
        document.createElement("div");

    div.className = "empty-state";


    let message =
        "Add your first task and start organizing your day.";


    if (currentFilter === "completed") {

        message =
            "You don't have any completed tasks yet.";

    }


    if (currentFilter === "pending") {

        message =
            "Great! You have no pending tasks.";

    }


    div.innerHTML = `

        <div class="empty-icon">
            📝
        </div>

        <h3>No tasks found</h3>

        <p>${message}</p>

        <button
            class="empty-add-btn"
            id="dynamic-add-btn"
        >
            + Add Task
        </button>

    `;


    div.querySelector(
        "#dynamic-add-btn"
    ).addEventListener(
        "click",
        openAddModal
    );


    return div;

}


// =========================
// CREATE TASK CARD
// =========================

function createTaskCard(task) {

    const card =
        document.createElement("div");

    card.className =
        "task-card";


    if (task.completed) {

        card.classList.add("completed");

    }


    // =========================
    // DATE DISPLAY
    // =========================

    let dateText = "";
    let dateClass = "";

    if (task.date) {

        const dateObject =
            new Date(task.date + "T00:00:00");

        dateText =
            "📅 " +
            dateObject.toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );


        // =========================
        // CHECK DUE DATE
        // =========================

        const today =
            new Date();

        today.setHours(0, 0, 0, 0);


        const taskDay =
            new Date(task.date + "T00:00:00");


        if (!task.completed) {

            if (taskDay.getTime() === today.getTime()) {

                dateText =
                    "📅 Today";

                dateClass =
                    "due-today";

            }

            else if (taskDay < today) {

                dateText =
                    "⚠️ Overdue";

                dateClass =
                    "due-overdue";

            }

            else {

                dateClass =
                    "due-upcoming";

            }

        }

    }


    // =========================
    // TIME DISPLAY
    // =========================

    let timeText = "";

    if (task.time) {

        timeText =
            "⏰ " + formatTime(task.time);

    }


    // =========================
    // CATEGORY DISPLAY
    // =========================

    const categoryIcons = {

        study: "📚",

        work: "💼",

        personal: "🏠",

        shopping: "🛒"

    };


    const categoryText =
        categoryIcons[task.category] +
        " " +
        capitalize(task.category);


    // =========================
    // PRIORITY
    // =========================

    const priorityText =
        capitalize(task.priority);


    card.innerHTML = `

        <input
            type="checkbox"
            class="task-checkbox"
            ${task.completed ? "checked" : ""}
        >

        <div class="task-content">

            <div class="task-title">
                ${escapeHTML(task.title)}
            </div>

            ${
                task.description
                    ? `
                    <div class="task-description">
                        ${escapeHTML(task.description)}
                    </div>
                    `
                    : ""
            }

            <div class="task-meta">

                ${
                    dateText
                        ? `<span class="${dateClass}">${dateText}</span>`
                        : ""
                }

                ${
                    timeText
                        ? `<span>${timeText}</span>`
                        : ""
                }

                <span class="priority-${task.priority}">
                    ${priorityText}
                </span>

                <span>
                    ${categoryText}
                </span>

            </div>

        </div>


        <div class="task-actions">

            <button
                class="task-action-btn edit-btn"
                title="Edit Task"
            >
                ✏️
            </button>

            <button
                class="task-action-btn delete-btn"
                title="Delete Task"
            >
                🗑️
            </button>

        </div>

    `;


    // =========================
    // COMPLETE TASK
    // =========================

    const checkbox =
        card.querySelector(".task-checkbox");


    checkbox.addEventListener(
        "change",
        function () {

            toggleTask(task.id);

        }
    );


    // =========================
    // EDIT TASK
    // =========================

    const editBtn =
        card.querySelector(".edit-btn");


    editBtn.addEventListener(
        "click",
        function () {

            editTask(task.id);

        }
    );


    // =========================
    // DELETE TASK
    // =========================

    const deleteBtn =
        card.querySelector(".delete-btn");


    deleteBtn.addEventListener(
        "click",
        function () {

            deleteTask(task.id);

        }
    );


    return card;

}


// =========================
// TOGGLE TASK
// =========================

function toggleTask(id) {

    const task =
        tasks.find(function (item) {

            return item.id === id;

        });


    if (!task) {

        return;

    }


    task.completed =
        !task.completed;


    saveTasks();

    renderTasks();

}


// =========================
// EDIT TASK
// =========================

function editTask(id) {

    const task =
        tasks.find(function (item) {

            return item.id === id;

        });


    if (!task) {

        return;

    }


    editingTaskId = id;


    modalTitle.textContent =
        "Edit Task";


    taskTitle.value =
        task.title;

    taskDescription.value =
        task.description;

    taskDate.value =
        task.date;

    taskTime.value =
        task.time;

    taskPriority.value =
        task.priority;

    taskCategory.value =
        task.category;


    modalOverlay.classList.add(
        "active"
    );

}


// =========================
// DELETE TASK
// =========================

function deleteTask(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this task?"
        );


    if (!confirmDelete) {

        return;

    }


    tasks =
        tasks.filter(function (task) {

            return task.id !== id;

        });


    saveTasks();

    renderTasks();

}


// =========================
// FILTER BUTTONS
// =========================

filterButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                filterButtons.forEach(
                    function (btn) {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                button.classList.add(
                    "active"
                );


                currentFilter =
                    button.dataset.filter;


                updateSectionTitle();

                renderTasks();

            }
        );

    }
);


// =========================
// UPDATE SECTION TITLE
// =========================

function updateSectionTitle() {

    const title =
        document.getElementById(
            "task-section-title"
        );

    const subtitle =
        document.getElementById(
            "task-section-subtitle"
        );


    if (currentFilter === "all") {

        title.textContent =
            "All Tasks";

        subtitle.textContent =
            "Your tasks for today";

    }


    else if (currentFilter === "pending") {

        title.textContent =
            "Pending Tasks";

        subtitle.textContent =
            "Tasks that still need your attention";

    }


    else {

        title.textContent =
            "Completed Tasks";

        subtitle.textContent =
            "Tasks you have successfully completed";

    }

}


// =========================
// SEARCH
// =========================

searchInput.addEventListener(
    "input",
    function () {

        renderTasks();

    }
);


// =========================
// SORT
// =========================

sortSelect.addEventListener(
    "change",
    function () {

        renderTasks();

    }
);


// =========================
// UPDATE COUNTS
// =========================

function updateCounts() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(function (task) {

            return task.completed;

        }).length;


    const pending =
        total - completed;


    // =========================
    // COMPLETION PERCENTAGE
    // =========================

    let completionPercentage = 0;

    if (total > 0) {

        completionPercentage =
            Math.round(
                (completed / total) * 100
            );

    }


    // =========================
    // SIDEBAR COUNTS
    // =========================

    document.getElementById(
        "all-count"
    ).textContent = total;


    document.getElementById(
        "pending-count"
    ).textContent = pending;


    document.getElementById(
        "completed-count"
    ).textContent = completed;


    // =========================
    // STATISTICS
    // =========================

    document.getElementById(
        "total-stat"
    ).textContent = total;


    document.getElementById(
        "pending-stat"
    ).textContent = pending;


    document.getElementById(
        "completed-stat"
    ).textContent = completed;


    // =========================
    // COMPLETION STAT
    // =========================

    const completionStat =
        document.getElementById(
            "completion-stat"
        );

    const completionProgress =
        document.getElementById(
            "completion-progress"
        );


    if (completionStat) {

        completionStat.textContent =
            completionPercentage + "%";

    }


    if (completionProgress) {

        completionProgress.style.width =
            completionPercentage + "%";

    }

}


// =========================
// FORMAT TIME
// =========================

function formatTime(time) {

    const parts =
        time.split(":");

    let hour =
        parseInt(parts[0]);

    const minute =
        parts[1];


    const period =
        hour >= 12
            ? "PM"
            : "AM";


    hour =
        hour % 12 || 12;


    return `${hour}:${minute} ${period}`;

}


// =========================
// CAPITALIZE
// =========================

function capitalize(text) {

    return text.charAt(0).toUpperCase() +
        text.slice(1);

}


// =========================
// ESCAPE HTML
// =========================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// =========================
// INITIAL LOAD
// =========================

renderTasks();

updateSectionTitle();