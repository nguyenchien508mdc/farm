// static/js/dashboard/modules/AdminDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);

export class AdminDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
    }

    renderCustomHeader() {
        return `
            <!-- Additional header content for admin dashboard -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-info d-flex align-items-center">
                        <i class="fas fa-info-circle me-2"></i>
                        <div>
                            <strong>Quản trị hệ thống:</strong> Theo dõi toàn bộ hoạt động của tất cả trang trại
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Production Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-line text-primary me-2"></i>
                            Tổng Quan Sản Xuất
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card analytics-card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h5 class="card-title mb-0">Thống Kê Cây Trồng</h5>
                                        <span class="badge bg-success">Theo trạng thái</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="cropAnalyticsChart" style="height: 280px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê cây trồng...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card analytics-card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h5 class="card-title mb-0">Thống Kê Vật Nuôi</h5>
                                        <span class="badge bg-warning">Theo trạng thái</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="animalAnalyticsChart" style="height: 280px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê vật nuôi...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Operations & Tasks Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tasks text-info me-2"></i>
                            Hoạt Động & Công Việc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hiệu Suất Công Việc',
            icon: 'fa-list-check',
            color: 'info',
            content: '<div id="taskPerformanceChart" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Kế Hoạch Chăm Sóc',
            icon: 'fa-calendar-check',
            color: 'success',
            content: '<div id="carePlansStatus" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Inventory & Resources Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-boxes-stacked text-secondary me-2"></i>
                            Quản Lý Kho & Vật Tư
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tồn Kho Vật Tư',
            icon: 'fa-warehouse',
            color: 'secondary',
            content: '<div id="inventoryStatus" style="height: 200px;">Đang tải tồn kho...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Nhà Cung Cấp',
            icon: 'fa-truck',
            color: 'primary',
            content: '<div id="suppliersStatus" style="height: 200px;">Đang tải nhà cung cấp...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Giao Dịch Kho',
            icon: 'fa-exchange-alt',
            color: 'warning',
            content: '<div id="transactionsStatus" style="height: 200px;">Đang tải giao dịch...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Recent Activities Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-clock text-dark me-2"></i>
                            Hoạt Động Gần Đây
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc Mới',
            icon: 'fa-clipboard-list',
            color: 'info',
            content: '<div id="recentTasks" style="min-height: 250px;">Đang tải công việc...</div>'
        })}
                            </div>
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hoạt Động Chăm Sóc',
            icon: 'fa-hand-holding-heart',
            color: 'success',
            content: '<div id="recentCareActivities" style="min-height: 250px;">Đang tải hoạt động...</div>'
        })}
                            </div>
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Thu Hoạch & Giám Sát',
            icon: 'fa-chart-line',
            color: 'warning',
            content: '<div id="recentHarvests" style="min-height: 250px;">Đang tải dữ liệu...</div>'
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
            const [
                users, farms, crops, animals, inventory,
                tasks, suppliers, carePlans, harvests, transactions
            ] = await Promise.all([
                this.components.safeFetchWithFarm('/api/core/users/', d => d.data),
                this.components.safeFetchWithFarm('/api/farm/farms/', d => d.data),
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/suppliers/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/harvest/harvests/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/transactions/', d => d.data)
            ]);

            // Calculate stats
            const completedTasks = tasks.filter(task =>
                task.status === 'completed' || task.status === 'done'
            ).length;
            const completionRate = tasks.length > 0 ?
                Math.round((completedTasks / tasks.length) * 100) : 0;

            const activeCrops = crops.filter(crop =>
                crop.status === 'diseased' || crop.status === 'pest'
            ).length;

            const activeAnimals = animals.filter(animal =>
                animal.status === 'sick'
            ).length;

            const lowInventory = inventory.filter(item =>
                (item.current_stock || 0) <= (item.min_stock_level || 0)
            ).length;

            const activeCarePlans = carePlans.filter(plan => {
                const today = new Date();
                const startDate = new Date(plan.start_date);
                const endDate = new Date(plan.end_date);
                return today >= startDate && today <= endDate;
            }).length;

            const recentTransactions = transactions.filter(trans => {
                const transDate = new Date(trans.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return transDate >= weekAgo;
            }).length;

            return [
                {
                    icon: 'fa-users',
                    label: 'Người dùng',
                    value: users.length,
                    color: 'primary',
                    subtitle: 'Tổng người dùng hệ thống',
                    bgColor: 'bg-primary bg-opacity-10'
                },
                {
                    icon: 'fa-tractor',
                    label: 'Trang trại',
                    value: farms.length,
                    color: 'success',
                    subtitle: 'Trang trại đang hoạt động',
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-seedling',
                    label: 'Cây trồng',
                    value: crops.length,
                    color: 'success',
                    subtitle: `${activeCrops} đang bệnh/sâu hại`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-cow',
                    label: 'Vật nuôi',
                    value: animals.length,
                    color: 'warning',
                    subtitle: `${activeAnimals} đang bị bệnh`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-boxes-stacked',
                    label: 'Vật tư',
                    value: inventory.length,
                    color: 'secondary',
                    subtitle: `${lowInventory} vật tư sắp hết`,
                    bgColor: 'bg-secondary bg-opacity-10'
                },
                {
                    icon: 'fa-list-check',
                    label: 'Công việc',
                    value: tasks.length,
                    color: 'info',
                    subtitle: `${completionRate}% hoàn thành`,
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-calendar-check',
                    label: 'Kế hoạch',
                    value: carePlans.length,
                    color: 'success',
                    subtitle: `${activeCarePlans} đang hoạt động`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-exchange-alt',
                    label: 'Giao dịch',
                    value: recentTransactions,
                    color: 'warning',
                    subtitle: '7 ngày gần đây',
                    bgColor: 'bg-warning bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê admin:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'cropAnalyticsChart', text: 'Đang tải thống kê cây trồng...' },
            { id: 'animalAnalyticsChart', text: 'Đang tải thống kê vật nuôi...' },
            { id: 'taskPerformanceChart', text: 'Đang tải hiệu suất công việc...' },
            { id: 'carePlansStatus', text: 'Đang tải kế hoạch chăm sóc...' },
            { id: 'inventoryStatus', text: 'Đang tải tồn kho...' },
            { id: 'suppliersStatus', text: 'Đang tải nhà cung cấp...' },
            { id: 'transactionsStatus', text: 'Đang tải giao dịch...' },
            { id: 'recentTasks', text: 'Đang tải công việc gần đây...' },
            { id: 'recentCareActivities', text: 'Đang tải hoạt động chăm sóc...' },
            { id: 'recentHarvests', text: 'Đang tải thu hoạch...' }
        ];
    }

    async loadCustomData() {
        return [
            this.loadProductionAnalytics(),
            this.loadOperationsData(),
            this.loadInventoryData(),
            this.loadRecentActivities()
        ];
    }

    async loadProductionAnalytics() {
        try {
            const [crops, animals] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data)
            ]);

            this.renderCropAnalyticsChart(crops);
            this.renderAnimalAnalyticsChart(animals);
        } catch (error) {
            console.error('Lỗi tải dữ liệu sản xuất:', error);
        }
    }

    async loadOperationsData() {
        try {
            const [tasks, carePlans] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data)
            ]);

            this.renderTaskPerformanceChart(tasks);
            this.renderCarePlansStatus(carePlans);
        } catch (error) {
            console.error('Lỗi tải dữ liệu hoạt động:', error);
        }
    }

    async loadInventoryData() {
        try {
            const [inventory, suppliers, transactions] = await Promise.all([
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/suppliers/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/transactions/', d => d.data)
            ]);

            this.renderInventoryStatus(inventory);
            this.renderSuppliersStatus(suppliers);
            this.renderTransactionsStatus(transactions);
        } catch (error) {
            console.error('Lỗi tải dữ liệu tồn kho:', error);
        }
    }

    async loadRecentActivities() {
        try {
            const [recentTasks, careActivities, harvests, fieldMonitorings] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data).then(tasks =>
                    tasks.slice(0, 5).sort((a, b) => new Date(b.start_date) - new Date(a.start_date))
                ),
                this.components.safeFetchWithFarm('/api/operations/care-activitys/', d => d.data).then(activities =>
                    activities.slice(0, 5).sort((a, b) => new Date(b.date) - new Date(a.date))
                ),
                this.components.safeFetchWithFarm('/api/harvest/harvests/', d => d.data).then(harvests =>
                    harvests.slice(0, 5).sort((a, b) => new Date(b.harvest_date) - new Date(a.harvest_date))
                ),
                this.components.safeFetchWithFarm('/api/field_monitoring/field-monitorings/', d => d.data).then(monitorings =>
                    monitorings.slice(0, 5).sort((a, b) => new Date(b.monitoring_date) - new Date(a.monitoring_date))
                )
            ]);

            this.renderRecentTasks(recentTasks);
            this.renderRecentCareActivities(careActivities);
            this.renderRecentHarvests(harvests, fieldMonitorings);
        } catch (error) {
            console.error('Lỗi tải hoạt động gần đây:', error);
        }
    }

    renderCropAnalyticsChart(crops) {
        const container = document.getElementById('cropAnalyticsChart');
        if (!container) return;

        const statusCount = crops.reduce((acc, crop) => {
            acc[crop.status] = (acc[crop.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getCropStatusLabel(status),
            value: count
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="cropAnalyticsChartCanvas" height="280"></canvas>';

        this.components.renderPieChart('cropAnalyticsChartCanvas', chartData);
    }

    renderAnimalAnalyticsChart(animals) {
        const container = document.getElementById('animalAnalyticsChart');
        if (!container) return;

        const statusCount = animals.reduce((acc, animal) => {
            acc[animal.status] = (acc[animal.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getAnimalStatusLabel(status),
            value: count
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="animalAnalyticsChartCanvas" height="280"></canvas>';

        this.components.renderPieChart('animalAnalyticsChartCanvas', chartData);
    }

    renderTaskPerformanceChart(tasks) {
        const container = document.getElementById('taskPerformanceChart');
        if (!container) return;

        const completed = tasks.filter(t => t.status === 'completed').length;
        const inProgress = tasks.filter(t => t.status === 'in_progress').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        const total = tasks.length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${percentage}%</div>
                <div class="progress mt-3" style="height: 20px;">
                    <div class="progress-bar bg-info" style="width: ${percentage}%"></div>
                </div>
                <div class="row mt-3 text-center">
                    <div class="col-4">
                        <div class="text-success fw-bold">${completed}</div>
                        <small class="text-muted">Hoàn thành</small>
                    </div>
                    <div class="col-4">
                        <div class="text-warning fw-bold">${inProgress}</div>
                        <small class="text-muted">Đang làm</small>
                    </div>
                    <div class="col-4">
                        <div class="text-secondary fw-bold">${pending}</div>
                        <small class="text-muted">Chờ xử lý</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderCarePlansStatus(carePlans) {
        const container = document.getElementById('carePlansStatus');
        if (!container) return;

        const today = new Date();
        const active = carePlans.filter(plan => {
            const startDate = new Date(plan.start_date);
            const endDate = new Date(plan.end_date);
            return today >= startDate && today <= endDate;
        }).length;

        const upcoming = carePlans.filter(plan => {
            const startDate = new Date(plan.start_date);
            return startDate > today;
        }).length;

        const completed = carePlans.filter(plan => {
            const endDate = new Date(plan.end_date);
            return endDate < today;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="row text-center">
                    <div class="col-4">
                        <div class="text-success fw-bold fs-4">${active}</div>
                        <small class="text-muted">Đang hoạt động</small>
                    </div>
                    <div class="col-4">
                        <div class="text-warning fw-bold fs-4">${upcoming}</div>
                        <small class="text-muted">Sắp tới</small>
                    </div>
                    <div class="col-4">
                        <div class="text-info fw-bold fs-4">${completed}</div>
                        <small class="text-muted">Đã hoàn thành</small>
                    </div>
                </div>
                <div class="mt-3">
                    <small class="text-muted">Tổng: ${carePlans.length} kế hoạch</small>
                </div>
            </div>
        `;
    }

    renderInventoryStatus(inventory) {
        const container = document.getElementById('inventoryStatus');
        if (!container) return;

        const totalItems = inventory.length;

        // Nếu không có vật tư
        if (totalItems === 0) {
            container.innerHTML = `
                <div class="text-center p-3">
                    <div class="fs-4 fw-bold text-secondary">0</div>
                    <div class="text-muted mb-2">Tổng vật tư</div>
                    <div class="alert alert-info py-2">
                        <i class="fas fa-info-circle me-1"></i>
                        Chưa có vật tư trong kho
                    </div>
                </div>
            `;
            return;
        }

        const lowStock = inventory.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-secondary">${totalItems}</div>
                <div class="text-muted mb-2">Tổng vật tư</div>
                ${lowStock > 0 ? `
                    <div class="alert alert-warning py-2">
                        <i class="fas fa-exclamation-triangle me-1"></i>
                        ${lowStock} vật tư sắp hết
                    </div>
                ` : `
                    <div class="alert alert-success py-2">
                        <i class="fas fa-check me-1"></i>
                        Kho đủ vật tư
                    </div>
                `}
            </div>
        `;
    }

    renderSuppliersStatus(suppliers) {
        const container = document.getElementById('suppliersStatus');
        if (!container) return;

        const activeSuppliers = suppliers.filter(s => s.is_active).length;
        const totalSuppliers = suppliers.length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-primary">${totalSuppliers}</div>
                <div class="text-muted mb-2">Tổng nhà cung cấp</div>
                <div class="text-success">
                    <i class="fas fa-check-circle me-1"></i>
                    ${activeSuppliers} đang hoạt động
                </div>
            </div>
        `;
    }

    renderTransactionsStatus(transactions) {
        const container = document.getElementById('transactionsStatus');
        if (!container) return;

        const today = new Date();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const recentTransactions = transactions.filter(trans => {
            const transDate = new Date(trans.date);
            return transDate >= weekAgo;
        }).length;

        const inTransactions = transactions.filter(trans =>
            trans.transaction_type === 'in'
        ).length;

        const outTransactions = transactions.filter(trans =>
            trans.transaction_type === 'out'
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-warning">${recentTransactions}</div>
                <div class="text-muted mb-2">Giao dịch 7 ngày</div>
                <div class="row text-center">
                    <div class="col-6">
                        <small class="text-success">${inTransactions} nhập</small>
                    </div>
                    <div class="col-6">
                        <small class="text-danger">${outTransactions} xuất</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderRecentTasks(tasks) {
        const container = document.getElementById('recentTasks');
        if (!container) return;

        if (!tasks || tasks.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Không có công việc nào</p>';
            return;
        }

        container.innerHTML = tasks.map(task => `
            <div class="activity-item d-flex align-items-center mb-3 p-2 border rounded">
                <div class="flex-grow-1">
                    <div class="fw-semibold">${this.escapeHtml(task.title || 'Không có tiêu đề')}</div>
                    <small class="text-muted">${this.formatDate(task.start_date)}</small>
                </div>
                <span class="badge bg-${this.getTaskStatusColor(task.status)}">${this.getTaskStatusLabel(task.status)}</span>
            </div>
        `).join('');
    }

    renderRecentCareActivities(activities) {
        const container = document.getElementById('recentCareActivities');
        if (!container) return;

        if (!activities || activities.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Không có hoạt động nào</p>';
            return;
        }

        container.innerHTML = activities.map(activity => `
            <div class="activity-item d-flex align-items-center mb-3 p-2 border rounded">
                <div class="flex-grow-1">
                    <div class="fw-semibold">${this.escapeHtml(activity.care_plan?.name || 'Hoạt động chăm sóc')}</div>
                    <small class="text-muted">${this.formatDate(activity.date)} • ${this.getTaskStatusLabel(activity.task.status)}</small>
                </div>
                <div class="text-end">
                    <small class="text-primary">${activity.amount} ${activity.unit}</small>
                </div>
            </div>
        `).join('');
    }

    renderRecentHarvests(harvests, monitorings) {
        const container = document.getElementById('recentHarvests');
        if (!container) return;

        let content = '';

        if (harvests && harvests.length > 0) {
            content += harvests.map(harvest => `
                <div class="activity-item d-flex align-items-center mb-2 p-2 border rounded">
                    <i class="fas fa-harvest text-success me-2"></i>
                    <div class="flex-grow-1">
                        <div class="fw-semibold">Thu hoạch</div>
                        <small class="text-muted">${this.formatDate(harvest.harvest_date)} • ${harvest.quantity} ${harvest.unit}</small>
                    </div>
                </div>
            `).join('');
        }

        if (monitorings && monitorings.length > 0) {
            content += monitorings.map(monitoring => `
                <div class="activity-item d-flex align-items-center mb-2 p-2 border rounded">
                    <i class="fas fa-chart-line text-warning me-2"></i>
                    <div class="flex-grow-1">
                        <div class="fw-semibold">Giám sát ${monitoring.measurement_type}</div>
                        <small class="text-muted">${this.formatDate(monitoring.monitoring_date)} • ${monitoring.value} ${monitoring.unit}</small>
                    </div>
                </div>
            `).join('');
        }

        if (!content) {
            content = '<p class="text-muted text-center">Không có dữ liệu gần đây</p>';
        }

        container.innerHTML = content;
    }

    // Helper methods for status labels
    getCropStatusLabel(status) {
        const statusMap = {
            planned: 'Dự kiến trồng',
            prepared: 'Chuẩn bị đất/giống',
            seedling: 'Cây giống',
            growing: 'Đang phát triển',
            flowering: 'Ra hoa',
            fruiting: 'Ra quả',
            harvested: 'Đã thu hoạch',
            failed: 'Thất bại',
            diseased: 'Bị bệnh',
            pest: 'Sâu hại',
            nutrient_deficiency: 'Thiếu dinh dưỡng',
            water_stress: 'Thiếu/Nhiều nước',
            fertilized: 'Đã bón phân',
            pruned: 'Đã tỉa cành',
            transplanted: 'Đã cấy/trồng lại',
            dormant: 'Ngủ nghỉ (ngoài vụ)',
            removed: 'Đã loại bỏ',
            delete: 'Đánh dấu xóa'
        };
        return statusMap[status] || status;
    }

    getAnimalStatusLabel(status) {
        const statusMap = {
            'active': 'Đang nuôi',
            'healthy': 'Khỏe mạnh',
            'sold': 'Đã bán',
            'deceased': 'Đã chết',
            'sick': 'Đang bệnh',
            'retired': 'Đã nghỉ nuôi',
            'pregnant': 'Mang thai',
            'newborn': 'Mới sinh'
        };
        return statusMap[status] || status;
    }

    getTaskStatusLabel(status) {
        const statusMap = {
            'pending': 'Chờ thực hiện',
            'assigned': 'Đã giao',
            'in_progress': 'Đang thực hiện',
            'completed': 'Hoàn thành',
            'cancelled': 'Đã hủy',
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
        };
        return colorMap[status] || 'secondary';
    }

    attachCustomEvents() {
        // Custom events cho admin dashboard
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }
    }

    getQuickActions() {
        const quickActions = [
            this.userContext.isStaffOrAdmin && {
                href: '/users/',
                icon: 'fa-users',
                color: 'primary',
                title: 'Quản lý người dùng',
                subtitle: 'Thêm/sửa người dùng'
            },
            {
                href: '/admin/farms/',
                icon: 'fa-tractor',
                color: 'success',
                title: 'Quản lý trang trại',
                subtitle: 'Thêm/sửa trang trại'
            },
            {
                href: '/crop/',
                icon: 'fa-seedling',
                color: 'success',
                title: 'Quản lý cây trồng',
                subtitle: 'Theo dõi cây trồng'
            },
            {
                href: '/livestock/',
                icon: 'fa-cow',
                color: 'warning',
                title: 'Quản lý vật nuôi',
                subtitle: 'Theo dõi vật nuôi'
            },
            {
                href: '/operations/tasks/',
                icon: 'fa-tasks',
                color: 'info',
                title: 'Công việc',
                subtitle: 'Quản lý công việc'
            },
            {
                href: '/inventory/',
                icon: 'fa-warehouse',
                color: 'secondary',
                title: 'Quản lý kho',
                subtitle: 'Vật tư tồn kho'
            }
        ].filter(Boolean);

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }

    async refreshCustomData() {
        return [
            this.loadProductionAnalytics(),
            this.loadOperationsData(),
            this.loadInventoryData(),
            this.loadRecentActivities()
        ];
    }
}