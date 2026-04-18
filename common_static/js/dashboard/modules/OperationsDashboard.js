// static/js/dashboard/modules/OperationsDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class OperationsDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.tasks = [];
        this.carePlans = [];
        this.careActivities = [];
        this.taskCategories = [];
        this.taskReports = [];
    }

    get apiModules() {
        return ['operations'];
    }

    async loadOperationsApi() {
        const taskApi = await this.api.operations.task;
        const carePlanApi = await this.api.operations.carePlan;
        const careActivityApi = await this.api.operations.careActivity;
        const taskCategoryApi = await this.api.operations.taskCategory;
        const taskReportApi = await this.api.operations.taskReport;

        this.taskApi = taskApi;
        this.carePlanApi = carePlanApi;
        this.careActivityApi = careActivityApi;
        this.taskCategoryApi = taskCategoryApi;
        this.taskReportApi = taskReportApi;
    }

    renderCustomHeader() {
        return `
            <!-- Operations Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-info d-flex align-items-center">
                        <i class="fas fa-cogs me-2"></i>
                        <div>
                            <strong>Quản lý vận hành:</strong> Theo dõi và quản lý toàn diện công việc, nhiệm vụ và kế hoạch chăm sóc
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Operations Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-info me-2"></i>
                            Tổng Quan Vận Hành
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Công Việc Theo Trạng Thái</h6>
                                        <span class="badge bg-info">Thời gian thực</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="taskStatusChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Công Việc Theo Độ Ưu Tiên</h6>
                                        <span class="badge bg-warning">Mức độ ưu tiên</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="taskPriorityChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ ưu tiên...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Task Performance Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tachometer-alt text-primary me-2"></i>
                            Hiệu Suất Công Việc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Hoàn Thành',
            icon: 'fa-check-circle',
            color: 'success',
            content: '<div id="completionRate" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc Trễ Hạn',
            icon: 'fa-clock',
            color: 'danger',
            content: '<div id="overdueTasks" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc Hôm Nay',
            icon: 'fa-calendar-day',
            color: 'info',
            content: '<div id="todayTasks" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc Tuần Này',
            icon: 'fa-calendar-week',
            color: 'warning',
            content: '<div id="weekTasks" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Tasks Management Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tasks text-secondary me-2"></i>
                            Quản Lý Công Việc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Công Việc Gần Đây</h6>
                                        <button class="btn btn-secondary btn-sm" onclick="window.location.href='/operations/tasks/'">
                                            <i class="fas fa-plus me-1"></i>Thêm công việc
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentTasks" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải công việc...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thống Kê Theo Danh Mục</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="taskCategoryStats" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Care Plans Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-calendar-check text-success me-2"></i>
                            Kế Hoạch Chăm Sóc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Kế Hoạch Đang Hoạt Động',
            icon: 'fa-play-circle',
            color: 'success',
            content: '<div id="activeCarePlans" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hoạt Động Chăm Sóc',
            icon: 'fa-hand-holding-heart',
            color: 'primary',
            content: '<div id="careActivities" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Kế Hoạch Chăm Sóc Gần Đây</h6>
                                        <button class="btn btn-success btn-sm" onclick="window.location.href='/operations/carePlan/'">
                                            <i class="fas fa-plus me-1"></i>Thêm kế hoạch
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentCarePlans" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải kế hoạch...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Team Performance Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-users text-warning me-2"></i>
                            Hiệu Suất Nhóm
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Thành Viên Tích Cực',
            icon: 'fa-user-check',
            color: 'success',
            content: '<div id="activeMembers" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc Được Giao',
            icon: 'fa-user-tag',
            color: 'info',
            content: '<div id="assignedTasks" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Báo Cáo Đã Gửi',
            icon: 'fa-file-alt',
            color: 'primary',
            content: '<div id="taskReports" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    async getOverviewStats() {
        try {
            const [tasks, carePlans, careActivities, taskCategories, taskReports] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-activitys/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/task-categorys/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/task-reports/', d => d.data)
            ]);

            this.tasks = tasks;
            this.carePlans = carePlans;
            this.careActivities = careActivities;
            this.taskCategories = taskCategories;
            this.taskReports = taskReports;

            // Calculate stats
            const completedTasks = tasks.filter(task =>
                task.status === 'completed' || task.status === 'done'
            ).length;

            const completionRate = tasks.length > 0 ?
                Math.round((completedTasks / tasks.length) * 100) : 0;

            const overdueTasks = tasks.filter(task => {
                if (!task.due_date || task.status === 'completed') return false;
                const dueDate = new Date(task.due_date);
                return dueDate < new Date();
            }).length;

            const todayTasks = tasks.filter(task => {
                const dueDate = new Date(task.due_date);
                const today = new Date();
                return dueDate.toDateString() === today.toDateString();
            }).length;

            const thisWeekTasks = tasks.filter(task => {
                const dueDate = new Date(task.due_date);
                const now = new Date();
                const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(endOfWeek.getDate() + 6);
                return dueDate >= startOfWeek && dueDate <= endOfWeek;
            }).length;

            const activeCarePlans = carePlans.filter(plan => {
                const today = new Date();
                const startDate = new Date(plan.start_date);
                const endDate = new Date(plan.end_date);
                return today >= startDate && today <= endDate;
            }).length;

            const recentCareActivities = careActivities.filter(activity => {
                const activityDate = new Date(activity.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return activityDate >= weekAgo;
            }).length;

            return [
                {
                    icon: 'fa-tasks',
                    label: 'Tổng Công Việc',
                    value: tasks.length,
                    color: 'info',
                    subtitle: `${completedTasks} đã hoàn thành`,
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-check-circle',
                    label: 'Tỷ Lệ Hoàn Thành',
                    value: `${completionRate}%`,
                    color: 'success',
                    subtitle: 'Hiệu suất công việc',
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-clock',
                    label: 'Trễ Hạn',
                    value: overdueTasks,
                    color: 'danger',
                    subtitle: 'Cần xử lý ngay',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-calendar-check',
                    label: 'Kế Hoạch Chăm Sóc',
                    value: carePlans.length,
                    color: 'success',
                    subtitle: `${activeCarePlans} đang hoạt động`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-hand-holding-heart',
                    label: 'Hoạt Động Chăm Sóc',
                    value: recentCareActivities,
                    color: 'primary',
                    subtitle: '7 ngày gần đây',
                    bgColor: 'bg-primary bg-opacity-10'
                },
                {
                    icon: 'fa-file-alt',
                    label: 'Báo Cáo',
                    value: taskReports.length,
                    color: 'secondary',
                    subtitle: 'Báo cáo công việc',
                    bgColor: 'bg-secondary bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê vận hành:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'taskStatusChart', text: 'Đang tải biểu đồ trạng thái...' },
            { id: 'taskPriorityChart', text: 'Đang tải biểu đồ ưu tiên...' },
            { id: 'completionRate', text: 'Đang tải tỷ lệ hoàn thành...' },
            { id: 'overdueTasks', text: 'Đang tải công việc trễ hạn...' },
            { id: 'todayTasks', text: 'Đang tải công việc hôm nay...' },
            { id: 'weekTasks', text: 'Đang tải công việc tuần này...' },
            { id: 'recentTasks', text: 'Đang tải công việc gần đây...' },
            { id: 'taskCategoryStats', text: 'Đang tải thống kê danh mục...' },
            { id: 'activeCarePlans', text: 'Đang tải kế hoạch hoạt động...' },
            { id: 'careActivities', text: 'Đang tải hoạt động chăm sóc...' },
            { id: 'recentCarePlans', text: 'Đang tải kế hoạch gần đây...' },
            { id: 'activeMembers', text: 'Đang tải thành viên tích cực...' },
            { id: 'assignedTasks', text: 'Đang tải công việc được giao...' },
            { id: 'taskReports', text: 'Đang tải báo cáo...' }
        ];
    }

    async loadCustomData() {
        await this.loadOperationsApi();
        return [
            this.loadTaskAnalytics(),
            this.loadTaskPerformance(),
            this.loadTasksManagement(),
            this.loadCarePlans(),
            this.loadTeamPerformance()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadTaskAnalytics(),
            this.loadTaskPerformance(),
            this.loadTasksManagement(),
            this.loadCarePlans(),
            this.loadTeamPerformance()
        ];
    }

    async loadTaskAnalytics() {
        try {
            const tasks = await this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data);
            this.renderTaskStatusChart(tasks);
            this.renderTaskPriorityChart(tasks);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích công việc:', error);
        }
    }

    async loadTaskPerformance() {
        try {
            const tasks = await this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data);
            this.renderCompletionRate(tasks);
            this.renderOverdueTasks(tasks);
            this.renderTodayTasks(tasks);
            this.renderWeekTasks(tasks);
        } catch (error) {
            console.error('Lỗi tải dữ liệu hiệu suất công việc:', error);
        }
    }

    async loadTasksManagement() {
        try {
            const [tasks, taskCategories] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/task-categorys/', d => d.data)
            ]);

            this.renderRecentTasks(tasks);
            this.renderTaskCategoryStats(tasks, taskCategories);
        } catch (error) {
            console.error('Lỗi tải dữ liệu quản lý công việc:', error);
        }
    }

    async loadCarePlans() {
        try {
            const [carePlans, careActivities] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-activitys/', d => d.data)
            ]);

            this.renderActiveCarePlans(carePlans);
            this.renderCareActivities(careActivities);
            this.renderRecentCarePlans(carePlans);
        } catch (error) {
            console.error('Lỗi tải dữ liệu kế hoạch chăm sóc:', error);
        }
    }

    async loadTeamPerformance() {
        try {
            const [tasks, taskReports] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/task-reports/', d => d.data)
            ]);

            this.renderActiveMembers(tasks);
            this.renderAssignedTasks(tasks);
            this.renderTaskReports(taskReports);
        } catch (error) {
            console.error('Lỗi tải dữ liệu hiệu suất nhóm:', error);
        }
    }

    // Render Methods
    renderTaskStatusChart(tasks) {
        const container = document.getElementById('taskStatusChart');
        if (!container) return;

        const statusCount = tasks.reduce((acc, task) => {
            acc[task.status] = (acc[task.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getTaskStatusLabel(status),
            value: count,
            color: this.getTaskStatusColor(status)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="taskStatusChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('taskStatusChartCanvas', chartData, {
            cutout: '50%'
        });
    }

    renderTaskPriorityChart(tasks) {
        const container = document.getElementById('taskPriorityChart');
        if (!container) return;

        const priorityCount = tasks.reduce((acc, task) => {
            acc[task.priority] = (acc[task.priority] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(priorityCount).map(([priority, count]) => ({
            label: this.getTaskPriorityLabel(priority),
            value: count,
            color: this.getTaskPriorityColor(priority)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="taskPriorityChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('taskPriorityChartCanvas', chartData);
    }

    renderCompletionRate(tasks) {
        const container = document.getElementById('completionRate');
        if (!container) return;

        const completedTasks = tasks.filter(task =>
            task.status === 'completed' || task.status === 'done'
        ).length;

        const completionRate = tasks.length > 0 ?
            Math.round((completedTasks / tasks.length) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${completionRate}%</div>
                <div class="text-muted">Tỷ lệ hoàn thành</div>
                <div class="progress mt-2" style="height: 10px;">
                    <div class="progress-bar bg-success" style="width: ${completionRate}%"></div>
                </div>
                <small class="text-muted mt-2">${completedTasks}/${tasks.length} công việc</small>
            </div>
        `;
    }

    renderOverdueTasks(tasks) {
        const container = document.getElementById('overdueTasks');
        if (!container) return;

        const overdueTasks = tasks.filter(task => {
            if (!task.due_date || task.status === 'completed') return false;
            const dueDate = new Date(task.due_date);
            return dueDate < new Date();
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${overdueTasks}</div>
                <div class="text-muted">Công việc trễ hạn</div>
                ${overdueTasks > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần xử lý
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Đúng hẹn
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderTodayTasks(tasks) {
        const container = document.getElementById('todayTasks');
        if (!container) return;

        const todayTasks = tasks.filter(task => {
            const dueDate = new Date(task.due_date);
            const today = new Date();
            return dueDate.toDateString() === today.toDateString();
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${todayTasks}</div>
                <div class="text-muted">Công việc hôm nay</div>
            </div>
        `;
    }

    renderWeekTasks(tasks) {
        const container = document.getElementById('weekTasks');
        if (!container) return;

        const thisWeekTasks = tasks.filter(task => {
            const dueDate = new Date(task.due_date);
            const now = new Date();
            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(endOfWeek.getDate() + 6);
            return dueDate >= startOfWeek && dueDate <= endOfWeek;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${thisWeekTasks}</div>
                <div class="text-muted">Công việc tuần này</div>
            </div>
        `;
    }

    renderRecentTasks(tasks) {
        const container = document.getElementById('recentTasks');
        if (!container) return;

        const recentTasks = tasks
            .sort((a, b) => new Date(b.start_date || b.created_at) - new Date(a.start_date || a.created_at))
            .slice(0, 5);

        container.innerHTML = `
            <div class="tasks-list">
                ${recentTasks.map(task => `
                    <div class="task-item d-flex align-items-center mb-3 p-2 border rounded">
                        <div class="task-icon bg-${this.getTaskStatusColor(task.status)} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" 
                            style="width: 40px; height: 40px;">
                            <i class="fas fa-tasks text-${this.getTaskStatusColor(task.status)}"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(task.title || 'Không có tiêu đề')}</div>
                            <small class="text-muted">
                                ${this.formatDate(task.due_date)} • 
                                ${task.assigned_to?.username || 'Chưa giao'}
                            </small>
                        </div>
                        <div class="text-end">
                            <span class="badge bg-${this.getTaskPriorityColor(task.priority)} me-1">
                                ${this.getTaskPriorityLabel(task.priority)}
                            </span>
                            <span class="badge bg-${this.getTaskStatusColor(task.status)}">
                                ${this.getTaskStatusLabel(task.status)}
                            </span>
                        </div>
                    </div>
                `).join('')}
                ${recentTasks.length === 0 ? `
                    <p class="text-muted text-center">Không có công việc nào</p>
                ` : ''}
            </div>
        `;
    }

    renderTaskCategoryStats(tasks, taskCategories) {
        const container = document.getElementById('taskCategoryStats');
        if (!container) return;

        const categoryCount = tasks.reduce((acc, task) => {
            const categoryName = task.category?.name || 'Không phân loại';
            acc[categoryName] = (acc[categoryName] || 0) + 1;
            return acc;
        }, {});

        const topCategories = Object.entries(categoryCount)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 4);

        container.innerHTML = `
            <div class="category-stats">
                ${topCategories.map(([category, count]) => `
                    <div class="category-item d-flex justify-content-between align-items-center mb-3 p-2 border rounded">
                        <span class="text-muted">${category}</span>
                        <span class="fw-bold text-primary">${count}</span>
                    </div>
                `).join('')}
                ${topCategories.length === 0 ? `
                    <p class="text-muted text-center">Không có dữ liệu</p>
                ` : ''}
            </div>
        `;
    }

    renderActiveCarePlans(carePlans) {
        const container = document.getElementById('activeCarePlans');
        if (!container) return;

        const activeCarePlans = carePlans.filter(plan => {
            const today = new Date();
            const startDate = new Date(plan.start_date);
            const endDate = new Date(plan.end_date);
            return today >= startDate && today <= endDate;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${activeCarePlans}</div>
                <div class="text-muted">Kế hoạch đang hoạt động</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-calendar me-1"></i>
                        ${carePlans.length} tổng số
                    </small>
                </div>
            </div>
        `;
    }

    renderCareActivities(careActivities) {
        const container = document.getElementById('careActivities');
        if (!container) return;

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recentActivities = careActivities.filter(activity => {
            const activityDate = new Date(activity.date);
            return activityDate >= weekAgo;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-primary">${recentActivities}</div>
                <div class="text-muted">Hoạt động 7 ngày</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-hand-holding-heart me-1"></i>
                        ${careActivities.length} tổng số
                    </small>
                </div>
            </div>
        `;
    }

    renderRecentCarePlans(carePlans) {
        const container = document.getElementById('recentCarePlans');
        if (!container) return;

        const recentCarePlans = carePlans
            .sort((a, b) => new Date(b.start_date || b.created_at) - new Date(a.start_date || a.created_at))
            .slice(0, 4);

        container.innerHTML = `
            <div class="care-plans-list">
                ${recentCarePlans.map(plan => `
                    <div class="care-plan-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-calendar-check text-success me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(plan.name || 'Không có tên')}</div>
                            <small class="text-muted">
                                ${this.formatDate(plan.start_date)} - ${this.formatDate(plan.end_date)}
                            </small>
                        </div>
                        <span class="badge bg-${this.getCarePlanStatusColor(plan)}">
                            ${this.getCarePlanStatusLabel(plan)}
                        </span>
                    </div>
                `).join('')}
                ${recentCarePlans.length === 0 ? `
                    <p class="text-muted text-center">Không có kế hoạch nào</p>
                ` : ''}
            </div>
        `;
    }

    renderActiveMembers(tasks) {
        const container = document.getElementById('activeMembers');
        if (!container) return;

        // Lấy danh sách thành viên đã được giao việc
        const assignedMembers = [...new Set(tasks
            .filter(task => task.assigned_to)
            .map(task => task.assigned_to?.username)
        )].length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${assignedMembers}</div>
                <div class="text-muted">Thành viên tích cực</div>
            </div>
        `;
    }

    renderAssignedTasks(tasks) {
        const container = document.getElementById('assignedTasks');
        if (!container) return;

        const assignedTasks = tasks.filter(task => task.assigned_to).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${assignedTasks}</div>
                <div class="text-muted">Công việc được giao</div>
                <div class="mt-2">
                    <small class="text-muted">
                        ${tasks.length} tổng số
                    </small>
                </div>
            </div>
        `;
    }

    renderTaskReports(taskReports) {
        const container = document.getElementById('taskReports');
        if (!container) return;

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recentReports = taskReports.filter(report => {
            const reportDate = new Date(report.report_date);
            return reportDate >= weekAgo;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-primary">${recentReports}</div>
                <div class="text-muted">Báo cáo 7 ngày</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-file-alt me-1"></i>
                        ${taskReports.length} tổng số
                    </small>
                </div>
            </div>
        `;
    }

    // Helper Methods
    getTaskStatusLabel(status) {
        const statusMap = {
            'pending': 'Chờ thực hiện',
            'assigned': 'Đã giao',
            'in_progress': 'Đang thực hiện',
            'completed': 'Hoàn thành',
            'cancelled': 'Đã hủy',
            'on_hold': 'Tạm dừng'
        };
        return statusMap[status] || status;
    }

    getTaskStatusColor(status) {
        const colorMap = {
            'pending': 'secondary',
            'assigned': 'info',
            'in_progress': 'warning',
            'completed': 'success',
            'cancelled': 'danger',
            'on_hold': 'dark'
        };
        return colorMap[status] || 'secondary';
    }

    getTaskPriorityLabel(priority) {
        const priorityMap = {
            'low': 'Thấp',
            'medium': 'Trung bình',
            'high': 'Cao',
            'urgent': 'Khẩn cấp'
        };
        return priorityMap[priority] || priority;
    }

    getTaskPriorityColor(priority) {
        const colorMap = {
            'low': 'success',
            'medium': 'warning',
            'high': 'danger',
            'urgent': 'dark'
        };
        return colorMap[priority] || 'secondary';
    }

    getCarePlanStatusColor(plan) {
        const today = new Date();
        const startDate = new Date(plan.start_date);
        const endDate = new Date(plan.end_date);

        if (today < startDate) return 'info';
        if (today > endDate) return 'success';
        return 'warning';
    }

    getCarePlanStatusLabel(plan) {
        const today = new Date();
        const startDate = new Date(plan.start_date);
        const endDate = new Date(plan.end_date);

        if (today < startDate) return 'Sắp tới';
        if (today > endDate) return 'Hoàn thành';
        return 'Đang chạy';
    }

    attachCustomEvents() {
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }
    }

    getQuickActions() {
        const quickActions = [
            {
                href: '/operations/tasks/',
                icon: 'fa-plus',
                color: 'secondary',
                title: 'Thêm công việc',
                subtitle: 'Tạo công việc mới'
            },
            {
                href: '/operations/carePlan/',
                icon: 'fa-calendar-plus',
                color: 'success',
                title: 'Tạo kế hoạch',
                subtitle: 'Lập kế hoạch chăm sóc'
            },
            {
                href: '/operations/task-categorys/',
                icon: 'fa-tags',
                color: 'primary',
                title: 'Danh mục',
                subtitle: 'Quản lý danh mục'
            },
            {
                href: '/operations/task-reports/',
                icon: 'fa-file-alt',
                color: 'info',
                title: 'Báo cáo',
                subtitle: 'Xem báo cáo'
            },
            {
                href: '/operations/care-activitys/',
                icon: 'fa-hand-holding-heart',
                color: 'warning',
                title: 'Hoạt động',
                subtitle: 'Hoạt động chăm sóc'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }
}