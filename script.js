/**
 * SkillCraft Technology — Task 04
 * Interactive To-Do & Task Manager Web Application
 * LocalStorage Persistence & State Management
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskForm = document.getElementById('taskForm');
    const taskTitleInput = document.getElementById('taskTitle');
    const taskCategorySelect = document.getElementById('taskCategory');
    const taskPrioritySelect = document.getElementById('taskPriority');
    const taskDateTimeInput = document.getElementById('taskDateTime');

    const tasksList = document.getElementById('tasksList');
    const emptyTasksState = document.getElementById('emptyTasksState');

    const completionPercent = document.getElementById('completionPercent');
    const completedCounter = document.getElementById('completedCounter');
    const progressBarFill = document.getElementById('progressBarFill');

    const countAll = document.getElementById('countAll');
    const countActive = document.getElementById('countActive');
    const countCompleted = document.getElementById('countCompleted');

    const filterBtns = document.querySelectorAll('.filter-btn');
    const categoryFilter = document.getElementById('categoryFilter');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');

    // Modal Elements
    const editModal = document.getElementById('editModal');
    const editTaskForm = document.getElementById('editTaskForm');
    const editTaskId = document.getElementById('editTaskId');
    const editTaskTitle = document.getElementById('editTaskTitle');
    const editTaskCategory = document.getElementById('editTaskCategory');
    const editTaskPriority = document.getElementById('editTaskPriority');
    const editTaskDateTime = document.getElementById('editTaskDateTime');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    // App State
    let tasks = JSON.parse(localStorage.getItem('sct_tasks_v1')) || [
        {
            id: '1',
            title: 'Complete SkillCraft Web Development Internship Tasks',
            category: 'Work',
            priority: 'High',
            dateTime: '2026-08-31T23:59',
            completed: false
        },
        {
            id: '2',
            title: 'Review Information Science & Eng. Semester Notes',
            category: 'Study',
            priority: 'Medium',
            dateTime: '2026-08-25T18:00',
            completed: true
        }
    ];

    let currentFilter = 'all';
    let currentCategoryFilter = 'all';

    /* ==========================================================================
       1. SAVE TO LOCALSTORAGE & RENDER TASKS
       ========================================================================== */
    function saveTasks() {
        localStorage.setItem('sct_tasks_v1', JSON.stringify(tasks));
        renderTasks();
    }

    function renderTasks() {
        // Filter tasks based on status and category
        let filteredTasks = tasks.filter(task => {
            const matchesStatus = 
                currentFilter === 'all' ? true :
                currentFilter === 'active' ? !task.completed :
                currentFilter === 'completed' ? task.completed : true;

            const matchesCategory = 
                currentCategoryFilter === 'all' ? true : task.category === currentCategoryFilter;

            return matchesStatus && matchesCategory;
        });

        // Update Counter Stats
        const totalCount = tasks.length;
        const completedCount = tasks.filter(t => t.completed).length;
        const activeCount = totalCount - completedCount;

        countAll.textContent = totalCount;
        countActive.textContent = activeCount;
        countCompleted.textContent = completedCount;

        completedCounter.textContent = `${completedCount} of ${totalCount} Completed`;
        const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        completionPercent.textContent = `${percentage}%`;
        progressBarFill.style.width = `${percentage}%`;

        // Render List HTML
        if (filteredTasks.length === 0) {
            emptyTasksState.style.display = 'block';
            tasksList.innerHTML = '';
            return;
        }

        emptyTasksState.style.display = 'none';
        tasksList.innerHTML = filteredTasks.map(task => {
            const formattedDate = task.dateTime ? formatDisplayDateTime(task.dateTime) : 'No due date';

            return `
                <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                    <div class="task-left">
                        <div class="custom-checkbox" onclick="toggleTaskCompletion('${task.id}')">
                            ${task.completed ? '<i class="fa-solid fa-check"></i>' : ''}
                        </div>
                        <div class="task-details">
                            <span class="task-text">${escapeHTML(task.title)}</span>
                            <div class="task-meta">
                                <span class="tag tag-category">${task.category}</span>
                                <span class="tag tag-priority ${task.priority}">${task.priority}</span>
                                <span class="tag-datetime"><i class="fa-regular fa-clock"></i> ${formattedDate}</span>
                            </div>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="icon-btn edit-btn" onclick="openEditModal('${task.id}')" title="Edit Task">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="icon-btn delete-btn" onclick="deleteTask('${task.id}')" title="Delete Task">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </li>
            `;
        }).join('');
    }

    /* ==========================================================================
       2. TASK OPERATIONS (CREATE, TOGGLE, EDIT, DELETE)
       ========================================================================== */
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newTask = {
            id: Date.now().toString(),
            title: taskTitleInput.value.trim(),
            category: taskCategorySelect.value,
            priority: taskPrioritySelect.value,
            dateTime: taskDateTimeInput.value,
            completed: false
        };

        tasks.unshift(newTask);
        saveTasks();

        taskForm.reset();
    });

    window.toggleTaskCompletion = function(id) {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveTasks();
    };

    window.deleteTask = function(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
    };

    clearCompletedBtn.addEventListener('click', () => {
        if (tasks.some(t => t.completed)) {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
        }
    });

    /* ==========================================================================
       3. EDIT MODAL LOGIC
       ========================================================================== */
    window.openEditModal = function(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        editTaskId.value = task.id;
        editTaskTitle.value = task.title;
        editTaskCategory.value = task.category;
        editTaskPriority.value = task.priority;
        editTaskDateTime.value = task.dateTime || '';

        editModal.style.display = 'flex';
    };

    function closeEditModal() {
        editModal.style.display = 'none';
        editTaskForm.reset();
    }

    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);

    editTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editTaskId.value;

        tasks = tasks.map(t => t.id === id ? {
            ...t,
            title: editTaskTitle.value.trim(),
            category: editTaskCategory.value,
            priority: editTaskPriority.value,
            dateTime: editTaskDateTime.value
        } : t);

        saveTasks();
        closeEditModal();
    });

    /* ==========================================================================
       4. FILTERS & HELPER FUNCTIONS
       ========================================================================== */
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    categoryFilter.addEventListener('change', () => {
        currentCategoryFilter = categoryFilter.value;
        renderTasks();
    });

    function formatDisplayDateTime(dtStr) {
        const dt = new Date(dtStr);
        if (isNaN(dt.getTime())) return dtStr;

        return dt.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Initial Render
    renderTasks();
});
