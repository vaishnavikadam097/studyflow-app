        // Data storage
        let currentUser = {
            todos: [],
            sessions: 0,
            completedTasks: 0,
            streak: 0,
            flowers: 0,
            calendarTasks: {},
            darkMode: false
        };

        let timerInterval = null;
        let timeLeft = 1500;
        let timerMode = 'focus';
        let currentFilter = 'all';
        let currentDate = new Date();
        let selectedDate = null;

        // Initialize app on load
        window.addEventListener('DOMContentLoaded', function() {
            loadUserData();
            renderCalendar();
            loadDarkMode();
        });

        function loadUserData() {
            loadTodos();
            loadProgress();
            loadGarden();
        }

        // Dark mode functionality
        document.getElementById('darkModeToggle').addEventListener('click', function() {
            currentUser.darkMode = !currentUser.darkMode;
            applyDarkMode();
        });

        function loadDarkMode() {
            if (currentUser.darkMode) {
                applyDarkMode();
            }
        }

        function applyDarkMode() {
            const body = document.body;
            const icon = document.getElementById('toggleIcon');
            const text = document.getElementById('modeText');
            
            if (currentUser.darkMode) {
                body.classList.add('dark-mode');
                icon.textContent = '☀️';
                text.textContent = 'Light Mode';
            } else {
                body.classList.remove('dark-mode');
                icon.textContent = '🌙';
                text.textContent = 'Dark Mode';
            }
        }

        // Sidebar navigation
        document.querySelectorAll('.sidebar-item').forEach(function(item) {
            item.addEventListener('click', function() {
                const section = item.dataset.section;
                
                document.querySelectorAll('.sidebar-item').forEach(function(i) {
                    i.classList.remove('active');
                });
                item.classList.add('active');
                
                document.querySelectorAll('.section').forEach(function(s) {
                    s.classList.remove('active');
                });
                document.getElementById(section).classList.add('active');
            });
        });

        // Timer functionality
        const timerDisplay = document.getElementById('timerDisplay');
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');

        // Custom timer setter
        document.getElementById('setCustomTimer').addEventListener('click', function() {
            const minutes = parseInt(document.getElementById('customMinutes').value);
            
            if (minutes && minutes > 0 && minutes <= 120) {
                // Deactivate all mode buttons
                document.querySelectorAll('.mode-btn').forEach(function(b) {
                    b.classList.remove('active');
                });
                
                timerMode = 'custom';
                timeLeft = minutes * 60;
                updateTimerDisplay();
                
                if (timerInterval) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                }
                
                document.getElementById('customMinutes').value = '';
                alert('Custom timer set to ' + minutes + ' minutes!');
            } else {
                alert('Please enter a valid number between 1 and 120 minutes.');
            }
        });

        document.querySelectorAll('.mode-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.mode-btn').forEach(function(b) {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                timerMode = btn.dataset.mode;
                
                if (timerMode === 'focus') timeLeft = 1500;
                else if (timerMode === 'short') timeLeft = 300;
                else timeLeft = 900;
                
                updateTimerDisplay();
                if (timerInterval) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                }
            });
        });

        startBtn.addEventListener('click', function() {
            if (!timerInterval) {
                timerInterval = setInterval(function() {
                    timeLeft--;
                    updateTimerDisplay();
                    
                    if (timeLeft === 0) {
                        clearInterval(timerInterval);
                        timerInterval = null;
                        if (timerMode === 'focus') {
                            currentUser.sessions++;
                            currentUser.flowers++;
                            loadProgress();
                            loadGarden();
                            alert('Focus session complete! 🎉 A flower has bloomed in your garden!');
                        } else {
                            alert('Break time is over! Ready for another session?');
                        }
                    }
                }, 1000);
            }
        });

        pauseBtn.addEventListener('click', function() {
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
        });

        resetBtn.addEventListener('click', function() {
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
            if (timerMode === 'focus') timeLeft = 1500;
            else if (timerMode === 'short') timeLeft = 300;
            else if (timerMode === 'long') timeLeft = 900;
            else {
                // For custom timer, ask for reset value
                const minutes = prompt('Enter minutes to reset to (1-120):');
                if (minutes && minutes > 0 && minutes <= 120) {
                    timeLeft = minutes * 60;
                }
            }
            updateTimerDisplay();
        });

        function updateTimerDisplay() {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerDisplay.textContent = minutes.toString().padStart(2, '0') + ':' + seconds.toString().padStart(2, '0');
        }

        // To-Do List with enhanced features
        document.getElementById('addTodoBtn').addEventListener('click', addTodo);
        document.getElementById('todoInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') addTodo();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.filter-btn').forEach(function(b) {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                loadTodos();
            });
        });

        function addTodo() {
            const input = document.getElementById('todoInput');
            const priority = document.getElementById('todoPriority').value;
            const text = input.value.trim();
            
            if (text) {
                currentUser.todos.push({ 
                    text: text, 
                    completed: false,
                    priority: priority,
                    id: Date.now()
                });
                input.value = '';
                loadTodos();
            }
        }

        function loadTodos() {
            const todoList = document.getElementById('todoList');
            todoList.innerHTML = '';
            
            let filteredTodos = currentUser.todos;
            if (currentFilter === 'active') {
                filteredTodos = currentUser.todos.filter(t => !t.completed);
            } else if (currentFilter === 'completed') {
                filteredTodos = currentUser.todos.filter(t => t.completed);
            }

            filteredTodos.forEach(function(todo, index) {
                const actualIndex = currentUser.todos.findIndex(t => t.id === todo.id);
                const li = document.createElement('li');
                li.className = 'todo-item priority-' + todo.priority + (todo.completed ? ' completed' : '');
                
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = todo.completed;
                checkbox.addEventListener('change', function() {
                    toggleTodo(actualIndex);
                });
                
                const span = document.createElement('span');
                span.className = 'todo-text';
                span.textContent = todo.text;
                
                const priorityBadge = document.createElement('span');
                priorityBadge.className = 'todo-priority priority-' + todo.priority;
                priorityBadge.textContent = todo.priority.toUpperCase();
                
                const actions = document.createElement('div');
                actions.className = 'todo-actions';
                
                const editBtn = document.createElement('button');
                editBtn.className = 'edit-btn';
                editBtn.textContent = 'Edit';
                editBtn.addEventListener('click', function() {
                    editTodo(actualIndex);
                });
                
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = 'Delete';
                deleteBtn.addEventListener('click', function() {
                    deleteTodo(actualIndex);
                });
                
                actions.appendChild(editBtn);
                actions.appendChild(deleteBtn);
                
                li.appendChild(checkbox);
                li.appendChild(span);
                li.appendChild(priorityBadge);
                li.appendChild(actions);
                todoList.appendChild(li);
            });

            updateTodoStats();
        }

        function toggleTodo(index) {
            currentUser.todos[index].completed = !currentUser.todos[index].completed;
            if (currentUser.todos[index].completed) {
                currentUser.completedTasks++;
            } else {
                currentUser.completedTasks--;
            }
            loadTodos();
            loadProgress();
        }

        function editTodo(index) {
            const newText = prompt('Edit task:', currentUser.todos[index].text);
            if (newText && newText.trim()) {
                currentUser.todos[index].text = newText.trim();
                loadTodos();
            }
        }

        function deleteTodo(index) {
            if (confirm('Are you sure you want to delete this task?')) {
                if (currentUser.todos[index].completed) {
                    currentUser.completedTasks--;
                }
                currentUser.todos.splice(index, 1);
                loadTodos();
                loadProgress();
            }
        }

        function updateTodoStats() {
            const total = currentUser.todos.length;
            const completed = currentUser.todos.filter(t => t.completed).length;
            const pending = total - completed;
            
            document.getElementById('totalTasks').textContent = total;
            document.getElementById('completedTasks').textContent = completed;
            document.getElementById('pendingTasks').textContent = pending;
        }

        // Progress Tracker
        function loadProgress() {
            document.getElementById('sessionsCount').textContent = currentUser.sessions + ' sessions completed today';
            document.getElementById('sessionsProgress').style.width = Math.min(currentUser.sessions * 10, 100) + '%';
            
            document.getElementById('tasksCount').textContent = currentUser.completedTasks + ' tasks completed';
            document.getElementById('tasksProgress').style.width = Math.min(currentUser.completedTasks * 5, 100) + '%';
            
            document.getElementById('streakCount').textContent = currentUser.streak + ' days streak 🔥';
        }

        // AI Buddy
        document.getElementById('sendChatBtn').addEventListener('click', sendMessage);
        document.getElementById('chatInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendMessage();
        });

        function sendMessage() {
            const input = document.getElementById('chatInput');
            const text = input.value.trim();
            
            if (text) {
                const chatContainer = document.getElementById('chatContainer');
                
                const userMsg = document.createElement('div');
                userMsg.className = 'chat-message user';
                userMsg.textContent = text;
                chatContainer.appendChild(userMsg);
                
                input.value = '';
                
                setTimeout(function() {
                    const aiMsg = document.createElement('div');
                    aiMsg.className = 'chat-message ai';
                    aiMsg.textContent = getAIResponse(text);
                    chatContainer.appendChild(aiMsg);
                    chatContainer.scrollTop = chatContainer.scrollHeight;
                }, 500);
            }
        }

        function getAIResponse(message) {
            const responses = [
                "That's a great question! Keep up the good work! 💪",
                "Remember to take breaks regularly. Your wellbeing matters! 🌟",
                "You're doing amazing! Stay focused on your goals! 🎯",
                "Try breaking that into smaller tasks. You've got this! ✨",
                "Great progress today! Keep the momentum going! 🚀",
                "Don't forget to celebrate your wins, no matter how small! 🎉",
                "Stay consistent and you'll see amazing results! 💫",
                "Believe in yourself - you're capable of great things! 🌈"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        // Calendar functionality
        function renderCalendar() {
            const grid = document.getElementById('calendarGrid');
            grid.innerHTML = '';
            
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            // Set header
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            document.getElementById('currentMonth').textContent = monthNames[month] + ' ' + year;
            
            // Day headers
            const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            dayHeaders.forEach(function(day) {
                const header = document.createElement('div');
                header.className = 'calendar-day-header';
                header.textContent = day;
                grid.appendChild(header);
            });
            
            // Get first day of month and number of days
            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const daysInPrevMonth = new Date(year, month, 0).getDate();
            
            // Previous month days
            for (let i = firstDay - 1; i >= 0; i--) {
                const day = document.createElement('div');
                day.className = 'calendar-day other-month';
                day.innerHTML = '<div class="calendar-day-number">' + (daysInPrevMonth - i) + '</div>';
                grid.appendChild(day);
            }
            
            // Current month days
            const today = new Date();
            for (let i = 1; i <= daysInMonth; i++) {
                const day = document.createElement('div');
                day.className = 'calendar-day';
                
                const dateKey = year + '-' + (month + 1) + '-' + i;
                const tasksForDay = currentUser.calendarTasks[dateKey] || [];
                
                if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
                    day.classList.add('today');
                }
                
                day.innerHTML = '<div class="calendar-day-number">' + i + '</div>';
                if (tasksForDay.length > 0) {
                    day.innerHTML += '<div class="calendar-day-tasks">' + tasksForDay.length + ' task(s)</div>';
                }
                
                day.addEventListener('click', function() {
                    openTaskModal(year, month + 1, i);
                });
                
                grid.appendChild(day);
            }
            
            // Next month days
            const totalCells = grid.children.length - 7; // Subtract headers
            const remainingCells = 42 - totalCells - 7; // 6 rows * 7 days - current cells - headers
            for (let i = 1; i <= remainingCells; i++) {
                const day = document.createElement('div');
                day.className = 'calendar-day other-month';
                day.innerHTML = '<div class="calendar-day-number">' + i + '</div>';
                grid.appendChild(day);
            }

            // Display tasks below calendar
            displayTasksList();
        }

        function displayTasksList() {
            const tasksList = document.getElementById('tasksList');
            tasksList.innerHTML = '';
            
            const sortedDates = Object.keys(currentUser.calendarTasks).sort();
            
            if (sortedDates.length === 0) {
                tasksList.innerHTML = '<p class="no-tasks">No tasks scheduled yet. Click on a calendar day to add tasks!</p>';
                return;
            }
            
            sortedDates.forEach(function(dateKey) {
                const tasks = currentUser.calendarTasks[dateKey];
                if (tasks && tasks.length > 0) {
                    const section = document.createElement('div');
                    section.className = 'task-date-section';
                    
                    const dateParts = dateKey.split('-');
                    const dateObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
                    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                    const formattedDate = dateObj.toLocaleDateString('en-US', options);
                    
                    section.innerHTML = '<h4>📅 ' + formattedDate + '</h4>';
                    
                    const ul = document.createElement('ul');
                    tasks.forEach(function(task) {
                        const li = document.createElement('li');
                        li.textContent = '• ' + task;
                        ul.appendChild(li);
                    });
                    
                    section.appendChild(ul);
                    tasksList.appendChild(section);
                }
            });
        }

        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });

        document.getElementById('todayBtn').addEventListener('click', function() {
            currentDate = new Date();
            renderCalendar();
        });

        // Task modal
        function openTaskModal(year, month, day) {
            selectedDate = year + '-' + month + '-' + day;
            document.getElementById('modalDate').textContent = month + '/' + day + '/' + year;
            document.getElementById('modalTaskInput').value = '';
            
            const existingTasks = currentUser.calendarTasks[selectedDate] || [];
            if (existingTasks.length > 0) {
                document.getElementById('modalTaskInput').value = existingTasks.join(', ');
            }
            
            document.getElementById('taskModal').classList.add('active');
        }

        document.getElementById('cancelModal').addEventListener('click', function() {
            document.getElementById('taskModal').classList.remove('active');
        });

        document.getElementById('saveTask').addEventListener('click', function() {
            const taskInput = document.getElementById('modalTaskInput').value.trim();
            
            if (taskInput) {
                currentUser.calendarTasks[selectedDate] = taskInput.split(',').map(t => t.trim()).filter(t => t);
            } else {
                delete currentUser.calendarTasks[selectedDate];
            }
            
            document.getElementById('taskModal').classList.remove('active');
            renderCalendar();
        });

        // Close modal when clicking outside
        document.getElementById('taskModal').addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });

        // Flower Garden - only grows with focus sessions
        function loadGarden() {
            const gardenGrid = document.getElementById('gardenGrid');
            gardenGrid.innerHTML = '';
            const flowers = ['🌸', '🌺', '🌻', '🌷', '🌹', '🌼', '💐', '🏵️', '🌵', '🪷'];
            
            for (let i = 0; i < 20; i++) {
                const pot = document.createElement('div');
                pot.className = 'flower-pot';
                
                if (i < currentUser.flowers) {
                    pot.textContent = flowers[i % flowers.length];
                    pot.classList.add('bloomed');
                } else {
                    pot.textContent = '🪴';
                }
                
                gardenGrid.appendChild(pot);
            }
        }