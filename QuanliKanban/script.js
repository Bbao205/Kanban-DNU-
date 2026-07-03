// Dữ liệu mẫu ban đầu theo yêu cầu tương thích mốc thời gian 2026
const defaultTasks = [
    { id: "task-1", text: "Nghiên cứu tài liệu yêu cầu và phân chia sơ đồ chức năng", assignee: "Văn Hiếu", priority: "high", createdAt: "2026-07-01", deadline: "2026-07-05", status: "todo" },
    { id: "task-2", text: "Thiết kế layout responsive Figma và viết khung CSS Grid", assignee: "Tuấn Anh", priority: "medium", createdAt: "2026-07-02", deadline: "2026-07-08", status: "todo" },
    { id: "task-3", text: "Xây dựng lõi xử lý Drag & Drop API bằng Javascript thuần", assignee: "Bùi Bảo", priority: "high", createdAt: "2026-07-02", deadline: "2026-07-04", status: "progress" }
];

let tasks = JSON.parse(localStorage.getItem('kanban-group-tasks')) || defaultTasks;

// Quản lý Đóng/Mở Modal Popup
const modalOverlay = document.getElementById('task-modal');
document.getElementById('btn-trigger-modal').addEventListener('click', () => {
    modalOverlay.classList.add('active');
    document.getElementById('task-input').focus();
});

const closeModal = () => { modalOverlay.classList.remove('active'); };
document.getElementById('btn-close-modal').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

// Định dạng ngày thành dd/mm/yyyy
function formatDate(dateStr) {
    if (!dateStr) return "Không có";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
}

// Gán class cảnh báo màu sắc cho hạn chót
function getDeadlineClass(deadlineStr, status) {
    if (!deadlineStr || status === 'done') return 'badge-date';
    const today = new Date(); today.setHours(0,0,0,0);
    const deadlineDate = new Date(deadlineStr); deadlineDate.setHours(0,0,0,0);
    const diffDays = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'badge-deadline overdue';
    if (diffDays <= 2) return 'badge-deadline near-due';
    return 'badge-date';
}

// Cập nhật bộ đếm thống kê kích thước lớn
function updateCounters() {
    const todoCount = tasks.filter(t => t.status === 'todo').length;
    const progressCount = tasks.filter(t => t.status === 'progress').length;
    const doneCount = tasks.filter(t => t.status === 'done').length;

    document.getElementById('count-todo').innerText = todoCount;
    document.getElementById('count-progress').innerText = progressCount;
    document.getElementById('count-done').innerText = doneCount;

    document.getElementById('stat-total-tasks').innerText = tasks.length;
    document.getElementById('stat-completed-tasks').innerText = doneCount;
}

function saveAndRender() {
    localStorage.setItem('kanban-group-tasks', JSON.stringify(tasks));
    renderBoard();
}

// Khởi tạo đồ họa thẻ công việc
function renderBoard() {
    document.getElementById('todo').innerHTML = '';
    document.getElementById('progress').innerHTML = '';
    document.getElementById('done').innerHTML = '';

    tasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = `task-card p-${task.priority}`;
        taskCard.setAttribute('draggable', 'true');
        taskCard.setAttribute('id', task.id);
        const dlClass = getDeadlineClass(task.deadline, task.status);

        taskCard.innerHTML = `
            <div class="card-top">
                <div class="task-content">${task.text}</div>
                <button class="btn-delete" title="Xóa công việc">&times;</button>
            </div>
            <div class="card-metadata">
                <span class="badge badge-user">👤 ${task.assignee}</span>
                <span class="badge badge-date">📅 ${formatDate(task.createdAt)}</span>
                <span class="badge ${dlClass}">🏁 Hạn: ${formatDate(task.deadline)}</span>
            </div>
        `;

        taskCard.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData("text/plain", task.id);
            setTimeout(() => taskCard.classList.add('dragging'), 0);
        });
        taskCard.addEventListener('dragend', () => taskCard.classList.remove('dragging'));

        taskCard.querySelector('.btn-delete').addEventListener('click', () => {
            if (confirm(`Bạn chắc chắn muốn xóa nhiệm vụ này?`)) {
                tasks = tasks.filter(t => t.id !== task.id);
                saveAndRender();
            }
        });

        const column = document.getElementById(task.status);
        if (column) column.appendChild(taskCard);
    });
    updateCounters();
    filterTasks();
}

// Thiết lập Drag & Drop API cho các cột
document.querySelectorAll('.kanban-column').forEach(columnEl => {
    columnEl.addEventListener('dragover', (e) => e.preventDefault());
    columnEl.addEventListener('dragenter', () => columnEl.classList.add('drag-over'));
    columnEl.addEventListener('dragleave', () => columnEl.classList.remove('drag-over'));
    columnEl.addEventListener('drop', (e) => {
        e.preventDefault();
        columnEl.classList.remove('drag-over');
        const taskId = e.dataTransfer.getData("text/plain");
        const task = tasks.find(t => t.id === taskId);
        if (task) { 
            task.status = columnEl.querySelector('.task-list').id; 
            saveAndRender(); 
        }
    });
});

// Đặt thời gian mặc định cho ô lịch trình là ngày mai
function setDefaultDeadlineInput() {
    const local = new Date();
    local.setDate(local.getDate() + 1);
    const tomorrowStr = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
    document.getElementById('task-deadline').value = tomorrowStr;
}

// Xử lý tạo tác vụ từ dữ liệu trong Khung Modal Popup
function addNewTask() {
    const inputEl = document.getElementById('task-input');
    const assigneeEl = document.getElementById('task-assignee');
    const deadlineEl = document.getElementById('task-deadline');
    const priorityEl = document.querySelector('input[name="task-priority"]:checked');

    if (!inputEl.value.trim()) { alert("Vui lòng nhập nội dung công việc!"); return; }

    const local = new Date();
    const todayStr = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;

    tasks.push({
        id: "task-" + Date.now(),
        text: inputEl.value.trim(),
        assignee: assigneeEl.value,
        priority: priorityEl ? priorityEl.value : "medium",
        createdAt: todayStr,
        deadline: deadlineEl.value || todayStr,
        status: "todo"
    });

    saveAndRender();
    
    // Reset và đóng khung Popup
    inputEl.value = "";
    assigneeEl.value = "Chưa phân công";
    document.querySelector('input[name="task-priority"][value="medium"]').checked = true;
    setDefaultDeadlineInput();
    closeModal();
}

document.getElementById('btn-submit-task').addEventListener('click', addNewTask);
// Gắn phím tắt Enter khi đang gõ tên công việc trong popup để submit luôn
document.getElementById('task-input').addEventListener('keypress', (e) => { if (e.key === 'Enter') addNewTask(); });

// Cơ chế tìm kiếm quét lọc thời gian thực
function filterTasks() {
    const query = document.getElementById('search-input').value.toLowerCase().trim();
    document.querySelectorAll('.task-card').forEach(card => {
        const match = card.querySelector('.task-content').innerText.toLowerCase().includes(query) ||
                      card.querySelector('.badge-user').innerText.toLowerCase().includes(query);
        card.style.display = match ? "flex" : "none";
    });
}

// Vận hành ứng dụng
setDefaultDeadlineInput();
renderBoard();