// static/js/dashboard/modules/AnalyticsDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);

export class AnalyticsDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.reports = [];
        this.scheduledReports = [];
        this.dashboards = [];
        this.analyticsData = {};
    }

    get apiModules() {
        return ['analytics', 'crop', 'livestock', 'sales', 'inventory', 'operations'];
    }

    async loadAnalyticsApi() {
        const reportApi = await this.api.analytics.report;
        const scheduledReportApi = await this.api.analytics.scheduledReport;
        const dashboardApi = await this.api.analytics.dashBoard;

        this.reportApi = reportApi;
        this.scheduledReportApi = scheduledReportApi;
        this.dashboardApi = dashboardApi;
    }

    renderCustomHeader() {
        return `
            <!-- Analytics Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-dark d-flex align-items-center">
                        <i class="fas fa-chart-bar me-2"></i>
                        <div>
                            <strong>Phân tích & Báo cáo:</strong> Tổng hợp và phân tích dữ liệu toàn diện từ tất cả lĩnh vực
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Key Metrics Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tachometer-alt text-dark me-2"></i>
                            Chỉ Số Hiệu Suất Chính
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Xu Hướng Hiệu Suất</h6>
                                        <div class="btn-group">
                                            <button class="btn btn-sm btn-outline-dark active" data-period="week">Tuần</button>
                                            <button class="btn btn-sm btn-outline-dark" data-period="month">Tháng</button>
                                            <button class="btn btn-sm btn-outline-dark" data-period="quarter">Quý</button>
                                        </div>
                                    </div>
                                    <div class="card-body">
                                        <div id="performanceTrendChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ xu hướng...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">So Sánh Hiệu Suất</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="performanceComparison" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải so sánh...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Production Analytics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-seedling text-success me-2"></i>
                            Phân Tích Sản Xuất
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hiệu Suất Cây Trồng',
            icon: 'fa-chart-line',
            color: 'success',
            content: '<div id="cropPerformance" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hiệu Suất Vật Nuôi',
            icon: 'fa-chart-bar',
            color: 'warning',
            content: '<div id="livestockPerformance" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Tích Năng Suất Theo Thời Gian</h6>
                                        <button class="btn btn-success btn-sm" id="exportProductionData">
                                            <i class="fas fa-download me-1"></i>Xuất dữ liệu
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="productionTimeline" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải dữ liệu sản xuất...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Financial Analytics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-dollar-sign text-warning me-2"></i>
                            Phân Tích Tài Chính
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Doanh Thu',
            icon: 'fa-money-bill-wave',
            color: 'success',
            content: '<div id="revenueMetrics" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Chi Phí',
            icon: 'fa-receipt',
            color: 'danger',
            content: '<div id="costMetrics" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-lg-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Lợi Nhuận',
            icon: 'fa-chart-pie',
            color: 'primary',
            content: '<div id="profitMetrics" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Phân Tích Dòng Tiền</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="cashFlowAnalysis" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải phân tích dòng tiền...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Operations Analytics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-cogs text-info me-2"></i>
                            Phân Tích Vận Hành
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Hiệu Suất Công Việc</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="taskEfficiency" style="height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải hiệu suất...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Tối Ưu Hóa Kho Hàng</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="inventoryOptimization" style="height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải phân tích kho...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Reports & Dashboards Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-file-alt text-secondary me-2"></i>
                            Báo Cáo & Dashboard
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Báo Cáo Gần Đây</h6>
                                        <button class="btn btn-secondary btn-sm" onclick="window.location.href='/analytics/reports/'">
                                            <i class="fas fa-plus me-1"></i>Tạo báo cáo
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentReports" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải báo cáo...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Báo Cáo Định Kỳ</h6>
                                        <button class="btn btn-dark btn-sm" onclick="window.location.href='/analytics/scheduledReports/'">
                                            <i class="fas fa-clock me-1"></i>Lập lịch
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="scheduledReports" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải báo cáo định kỳ...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Predictive Analytics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-crystal-ball text-primary me-2"></i>
                            Phân Tích Dự Báo
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Dự Báo Sản Lượng',
            icon: 'fa-chart-line',
            color: 'success',
            content: '<div id="yieldForecast" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Dự Báo Nhu Cầu',
            icon: 'fa-shopping-cart',
            color: 'warning',
            content: '<div id="demandForecast" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Dự Báo Tài Chính',
            icon: 'fa-chart-pie',
            color: 'info',
            content: '<div id="financialForecast" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Phân Tích Rủi Ro & Cơ Hội</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="riskAnalysis" style="min-height: 200px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải phân tích rủi ro...')}
                                        </div>
                                    </div>
                                </div>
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
                crops, animals, tasks, sales, inventory, reports,
                scheduledReports, dashboards
            ] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/sales/orders/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/analytics/reports/', d => d.data),
                this.components.safeFetchWithFarm('/api/analytics/scheduledReports/', d => d.data),
                this.components.safeFetchWithFarm('/api/analytics/dashBoards/', d => d.data)
            ]);

            this.reports = reports;
            this.scheduledReports = scheduledReports;
            this.dashboards = dashboards;

            // Calculate analytics stats
            const completedTasks = tasks.filter(task =>
                task.status === 'completed' || task.status === 'done'
            ).length;
            const taskCompletionRate = tasks.length > 0 ?
                Math.round((completedTasks / tasks.length) * 100) : 0;

            const totalRevenue = sales.reduce((sum, order) =>
                sum + (parseFloat(order.total) || 0), 0
            );

            const healthyCrops = crops.filter(crop =>
                ['growing', 'flowering', 'fruiting', 'healthy'].includes(crop.status)
            ).length;
            const cropHealthRate = crops.length > 0 ?
                Math.round((healthyCrops / crops.length) * 100) : 0;

            const healthyAnimals = animals.filter(animal =>
                ['active', 'healthy'].includes(animal.status)
            ).length;
            const animalHealthRate = animals.length > 0 ?
                Math.round((healthyAnimals / animals.length) * 100) : 0;

            const lowStockItems = inventory.filter(item =>
                (item.current_stock || 0) <= (item.min_stock_level || 0)
            ).length;

            const activeScheduledReports = scheduledReports.filter(report =>
                report.is_active
            ).length;

            return [
                {
                    icon: 'fa-chart-line',
                    label: 'Hiệu Suất CV',
                    value: `${taskCompletionRate}%`,
                    color: 'success',
                    subtitle: `${completedTasks}/${tasks.length} công việc`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-dollar-sign',
                    label: 'Doanh Thu',
                    value: this.formatCurrency(totalRevenue),
                    color: 'warning',
                    subtitle: `${sales.length} đơn hàng`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-seedling',
                    label: 'Sức Khỏe Cây',
                    value: `${cropHealthRate}%`,
                    color: 'success',
                    subtitle: `${healthyCrops}/${crops.length} cây`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-cow',
                    label: 'Sức Khỏe Vật Nuôi',
                    value: `${animalHealthRate}%`,
                    color: 'warning',
                    subtitle: `${healthyAnimals}/${animals.length} con`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-warehouse',
                    label: 'Cảnh Báo Kho',
                    value: lowStockItems,
                    color: 'danger',
                    subtitle: 'Vật tư sắp hết',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-file-alt',
                    label: 'Báo Cáo',
                    value: activeScheduledReports,
                    color: 'dark',
                    subtitle: 'Báo cáo tự động',
                    bgColor: 'bg-dark bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê phân tích:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'performanceTrendChart', text: 'Đang tải biểu đồ xu hướng...' },
            { id: 'performanceComparison', text: 'Đang tải so sánh hiệu suất...' },
            { id: 'cropPerformance', text: 'Đang tải hiệu suất cây trồng...' },
            { id: 'livestockPerformance', text: 'Đang tải hiệu suất vật nuôi...' },
            { id: 'productionTimeline', text: 'Đang tải dòng thời gian sản xuất...' },
            { id: 'revenueMetrics', text: 'Đang tải chỉ số doanh thu...' },
            { id: 'costMetrics', text: 'Đang tải chỉ số chi phí...' },
            { id: 'profitMetrics', text: 'Đang tải chỉ số lợi nhuận...' },
            { id: 'cashFlowAnalysis', text: 'Đang tải phân tích dòng tiền...' },
            { id: 'taskEfficiency', text: 'Đang tải hiệu suất công việc...' },
            { id: 'inventoryOptimization', text: 'Đang tải phân tích kho...' },
            { id: 'recentReports', text: 'Đang tải báo cáo gần đây...' },
            { id: 'scheduledReports', text: 'Đang tải báo cáo định kỳ...' },
            { id: 'yieldForecast', text: 'Đang tải dự báo sản lượng...' },
            { id: 'demandForecast', text: 'Đang tải dự báo nhu cầu...' },
            { id: 'financialForecast', text: 'Đang tải dự báo tài chính...' },
            { id: 'riskAnalysis', text: 'Đang tải phân tích rủi ro...' }
        ];
    }

    async loadCustomData() {
        await this.loadAnalyticsApi();
        return [
            this.loadPerformanceAnalytics(),
            this.loadProductionAnalytics(),
            this.loadFinancialAnalytics(),
            this.loadOperationsAnalytics(),
            this.loadReportsData(),
            this.loadPredictiveAnalytics()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadPerformanceAnalytics(),
            this.loadProductionAnalytics(),
            this.loadFinancialAnalytics(),
            this.loadOperationsAnalytics(),
            this.loadReportsData(),
            this.loadPredictiveAnalytics()
        ];
    }

    async loadPerformanceAnalytics() {
        try {
            const [tasks, crops, animals] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data)
            ]);

            this.renderPerformanceTrendChart(tasks, crops, animals);
            this.renderPerformanceComparison(tasks, crops, animals);
        } catch (error) {
            console.error('Lỗi tải dữ liệu hiệu suất:', error);
        }
    }

    async loadProductionAnalytics() {
        try {
            const [crops, animals, harvests] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/harvest/harvests/', d => d.data)
            ]);

            this.renderCropPerformance(crops, harvests);
            this.renderLivestockPerformance(animals);
            this.renderProductionTimeline(harvests);
        } catch (error) {
            console.error('Lỗi tải dữ liệu sản xuất:', error);
        }
    }

    async loadFinancialAnalytics() {
        try {
            const [sales, inventory, tasks] = await Promise.all([
                this.components.safeFetchWithFarm('/api/sales/orders/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data)
            ]);

            this.renderRevenueMetrics(sales);
            this.renderCostMetrics(inventory, tasks);
            this.renderProfitMetrics(sales, inventory, tasks);
            this.renderCashFlowAnalysis(sales);
        } catch (error) {
            console.error('Lỗi tải dữ liệu tài chính:', error);
        }
    }

    async loadOperationsAnalytics() {
        try {
            const [tasks, inventory] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data)
            ]);

            this.renderTaskEfficiency(tasks);
            this.renderInventoryOptimization(inventory);
        } catch (error) {
            console.error('Lỗi tải dữ liệu vận hành:', error);
        }
    }

    async loadReportsData() {
        try {
            const [reports, scheduledReports] = await Promise.all([
                this.components.safeFetchWithFarm('/api/analytics/reports/', d => d.data),
                this.components.safeFetchWithFarm('/api/analytics/scheduledReports/', d => d.data)
            ]);

            this.renderRecentReports(reports);
            this.renderScheduledReports(scheduledReports);
        } catch (error) {
            console.error('Lỗi tải dữ liệu báo cáo:', error);
        }
    }

    async loadPredictiveAnalytics() {
        try {
            const [crops, sales, inventory] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/sales/orders/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data)
            ]);

            this.renderYieldForecast(crops);
            this.renderDemandForecast(sales);
            this.renderFinancialForecast(sales, inventory);
            this.renderRiskAnalysis(crops, inventory);
        } catch (error) {
            console.error('Lỗi tải dữ liệu dự báo:', error);
        }
    }

    // Render Methods
    renderPerformanceTrendChart(tasks, crops, animals) {
        const container = document.getElementById('performanceTrendChart');
        if (!container) return;

        // Tạo dữ liệu mẫu cho biểu đồ xu hướng
        const months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
        const taskData = [65, 59, 80, 81, 56, 75];
        const cropData = [28, 48, 40, 19, 86, 27];
        const animalData = [45, 25, 60, 31, 52, 43];

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="performanceTrendChartCanvas" height="300"></canvas>';

        const ctx = document.getElementById('performanceTrendChartCanvas');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Hiệu suất công việc',
                        data: taskData,
                        borderColor: '#36A2EB',
                        backgroundColor: 'rgba(54,162,235,0.2)',
                        tension: 0.3
                    },
                    {
                        label: 'Hiệu suất cây trồng',
                        data: cropData,
                        borderColor: '#28a745',
                        backgroundColor: 'rgba(40,167,69,0.2)',
                        tension: 0.3
                    },
                    {
                        label: 'Hiệu suất vật nuôi',
                        data: animalData,
                        borderColor: '#fd7e14',
                        backgroundColor: 'rgba(253,126,20,0.2)',
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' },
                    title: { display: true, text: 'Xu Hướng Hiệu Suất 6 Tháng' }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Điểm hiệu suất' }
                    }
                }
            }
        });
    }

    renderPerformanceComparison(tasks, crops, animals) {
        const container = document.getElementById('performanceComparison');
        if (!container) return;

        const taskCompletionRate = tasks.length > 0 ?
            Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0;

        const cropHealthRate = crops.length > 0 ?
            Math.round((crops.filter(c => ['growing', 'flowering', 'fruiting'].includes(c.status)).length / crops.length) * 100) : 0;

        const animalHealthRate = animals.length > 0 ?
            Math.round((animals.filter(a => ['active', 'healthy'].includes(a.status)).length / animals.length) * 100) : 0;

        container.innerHTML = `
            <div class="text-center">
                <div class="mb-4">
                    <div class="fw-bold text-primary fs-4">${taskCompletionRate}%</div>
                    <small class="text-muted">Công việc</small>
                    <div class="progress mt-1" style="height: 8px;">
                        <div class="progress-bar bg-primary" style="width: ${taskCompletionRate}%"></div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="fw-bold text-success fs-4">${cropHealthRate}%</div>
                    <small class="text-muted">Cây trồng</small>
                    <div class="progress mt-1" style="height: 8px;">
                        <div class="progress-bar bg-success" style="width: ${cropHealthRate}%"></div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="fw-bold text-warning fs-4">${animalHealthRate}%</div>
                    <small class="text-muted">Vật nuôi</small>
                    <div class="progress mt-1" style="height: 8px;">
                        <div class="progress-bar bg-warning" style="width: ${animalHealthRate}%"></div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCropPerformance(crops, harvests) {
        const container = document.getElementById('cropPerformance');
        if (!container) return;

        const totalYield = harvests.reduce((sum, harvest) =>
            sum + (parseFloat(harvest.quantity) || 0), 0
        );
        const avgYieldPerCrop = crops.length > 0 ? totalYield / crops.length : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-3 fw-bold text-success">${totalYield.toFixed(1)}kg</div>
                <div class="text-muted">Tổng sản lượng</div>
                <div class="row mt-3 text-center">
                    <div class="col-6">
                        <div class="text-primary fw-bold">${crops.length}</div>
                        <small class="text-muted">Cây trồng</small>
                    </div>
                    <div class="col-6">
                        <div class="text-warning fw-bold">${avgYieldPerCrop.toFixed(1)}kg</div>
                        <small class="text-muted">Trung bình/cây</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderLivestockPerformance(animals) {
        const container = document.getElementById('livestockPerformance');
        if (!container) return;

        const healthyRate = animals.length > 0 ?
            Math.round((animals.filter(a => ['active', 'healthy'].includes(a.status)).length / animals.length) * 100) : 0;

        const breedingRate = animals.length > 0 ?
            Math.round((animals.filter(a => a.status === 'pregnant').length / animals.length) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-3 fw-bold text-warning">${healthyRate}%</div>
                <div class="text-muted">Tỷ lệ khỏe mạnh</div>
                <div class="row mt-3 text-center">
                    <div class="col-6">
                        <div class="text-success fw-bold">${animals.length}</div>
                        <small class="text-muted">Tổng số</small>
                    </div>
                    <div class="col-6">
                        <div class="text-info fw-bold">${breedingRate}%</div>
                        <small class="text-muted">Đang sinh sản</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderProductionTimeline(harvests) {
        const container = document.getElementById('productionTimeline');
        if (!container) return;

        // Nhóm harvests theo tháng
        const monthlyData = harvests.reduce((acc, harvest) => {
            const date = new Date(harvest.harvest_date);
            const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
            acc[monthYear] = (acc[monthYear] || 0) + (parseFloat(harvest.quantity) || 0);
            return acc;
        }, {});

        const chartData = Object.entries(monthlyData).slice(-6); // 6 tháng gần nhất

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="productionTimelineCanvas" height="200"></canvas>';

        this.components.renderBarChart('productionTimelineCanvas',
            chartData.map(([month, quantity]) => ({
                label: month,
                value: quantity,
                color: '#28a745'
            }))
        );
    }

    renderRevenueMetrics(sales) {
        const container = document.getElementById('revenueMetrics');
        if (!container) return;

        const totalRevenue = sales.reduce((sum, order) =>
            sum + (parseFloat(order.total) || 0), 0
        );
        const avgOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-success">${this.formatCurrency(totalRevenue)}</div>
                <div class="text-muted">Tổng doanh thu</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-shopping-cart me-1"></i>
                        ${sales.length} đơn hàng
                    </small>
                </div>
                <div class="mt-1">
                    <small class="text-warning">
                        ${this.formatCurrency(avgOrderValue)}/đơn
                    </small>
                </div>
            </div>
        `;
    }

    renderCostMetrics(inventory, tasks) {
        const container = document.getElementById('costMetrics');
        if (!container) return;

        // Giả định tính chi phí từ inventory và tasks
        const inventoryCost = inventory.reduce((sum, item) => {
            const unitPrice = item.unit_price || 0;
            const stock = item.current_stock || 0;
            return sum + (unitPrice * stock);
        }, 0);

        const laborCost = tasks.length * 500000; // Giả định chi phí nhân công

        const totalCost = inventoryCost + laborCost;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-danger">${this.formatCurrency(totalCost)}</div>
                <div class="text-muted">Tổng chi phí</div>
                <div class="mt-2">
                    <small class="text-warning">
                        <i class="fas fa-warehouse me-1"></i>
                        ${this.formatCurrency(inventoryCost)}
                    </small>
                </div>
                <div class="mt-1">
                    <small class="text-info">
                        <i class="fas fa-users me-1"></i>
                        ${this.formatCurrency(laborCost)}
                    </small>
                </div>
            </div>
        `;
    }

    renderProfitMetrics(sales, inventory, tasks) {
        const container = document.getElementById('profitMetrics');
        if (!container) return;

        const revenue = sales.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
        const inventoryCost = inventory.reduce((sum, item) => sum + ((item.unit_price || 0) * (item.current_stock || 0)), 0);
        const laborCost = tasks.length * 500000;
        const totalCost = inventoryCost + laborCost;
        const profit = revenue - totalCost;
        const profitMargin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-primary">${this.formatCurrency(profit)}</div>
                <div class="text-muted">Lợi nhuận</div>
                <div class="mt-2">
                    <small class="text-${profit >= 0 ? 'success' : 'danger'}">
                        <i class="fas fa-chart-line me-1"></i>
                        Biên lợi nhuận: ${profitMargin}%
                    </small>
                </div>
                <div class="progress mt-2" style="height: 6px;">
                    <div class="progress-bar bg-${profit >= 0 ? 'success' : 'danger'}" 
                         style="width: ${Math.min(Math.abs(profitMargin), 100)}%"></div>
                </div>
            </div>
        `;
    }

    renderCashFlowAnalysis(sales) {
        const container = document.getElementById('cashFlowAnalysis');
        if (!container) return;

        // Phân tích dòng tiền đơn giản
        const monthlyRevenue = sales.reduce((acc, order) => {
            const date = new Date(order.created_at || order.order_date);
            const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
            acc[monthYear] = (acc[monthYear] || 0) + (parseFloat(order.total) || 0);
            return acc;
        }, {});

        const recentMonths = Object.entries(monthlyRevenue).slice(-3);

        container.innerHTML = `
            <div class="cash-flow-analysis">
                <h6 class="text-center mb-3">Dòng Tiền 3 Tháng Gần Nhất</h6>
                ${recentMonths.map(([month, revenue]) => `
                    <div class="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                        <span class="text-muted">Tháng ${month}</span>
                        <span class="fw-bold text-success">${this.formatCurrency(revenue)}</span>
                    </div>
                `).join('')}
                ${recentMonths.length === 0 ? `
                    <p class="text-muted text-center">Không có dữ liệu dòng tiền</p>
                ` : ''}
            </div>
        `;
    }

    renderTaskEfficiency(tasks) {
        const container = document.getElementById('taskEfficiency');
        if (!container) return;

        const completedTasks = tasks.filter(task => task.status === 'completed').length;
        const onTimeTasks = tasks.filter(task => {
            if (task.status !== 'completed' || !task.due_date) return false;
            const dueDate = new Date(task.due_date);
            const completedDate = new Date(task.completed_date || task.updated_at);
            return completedDate <= dueDate;
        }).length;

        const efficiencyRate = completedTasks > 0 ?
            Math.round((onTimeTasks / completedTasks) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${efficiencyRate}%</div>
                <div class="text-muted">Hiệu suất hoàn thành</div>
                <div class="progress mt-3" style="height: 12px;">
                    <div class="progress-bar bg-info" style="width: ${efficiencyRate}%"></div>
                </div>
                <div class="row mt-3 text-center">
                    <div class="col-6">
                        <div class="text-success fw-bold">${onTimeTasks}</div>
                        <small class="text-muted">Đúng hạn</small>
                    </div>
                    <div class="col-6">
                        <div class="text-warning fw-bold">${completedTasks - onTimeTasks}</div>
                        <small class="text-muted">Trễ hạn</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderInventoryOptimization(inventory) {
        const container = document.getElementById('inventoryOptimization');
        if (!container) return;

        const lowStockItems = inventory.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0)
        ).length;

        const overStockItems = inventory.filter(item =>
            (item.current_stock || 0) > (item.max_stock_level || (item.min_stock_level || 0) * 3)
        ).length;

        const optimizationScore = inventory.length > 0 ?
            Math.round(((inventory.length - lowStockItems - overStockItems) / inventory.length) * 100) : 100;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-${optimizationScore >= 80 ? 'success' : optimizationScore >= 60 ? 'warning' : 'danger'}">
                    ${optimizationScore}%
                </div>
                <div class="text-muted">Điểm tối ưu kho</div>
                <div class="row mt-3 text-center">
                    <div class="col-4">
                        <div class="text-danger fw-bold">${lowStockItems}</div>
                        <small class="text-muted">Sắp hết</small>
                    </div>
                    <div class="col-4">
                        <div class="text-warning fw-bold">${overStockItems}</div>
                        <small class="text-muted">Tồn kho cao</small>
                    </div>
                    <div class="col-4">
                        <div class="text-success fw-bold">${inventory.length - lowStockItems - overStockItems}</div>
                        <small class="text-muted">Tối ưu</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderRecentReports(reports) {
        const container = document.getElementById('recentReports');
        if (!container) return;

        const recentReports = reports
            .sort((a, b) => new Date(b.created_at || b.start_date) - new Date(a.created_at || a.start_date))
            .slice(0, 4);

        container.innerHTML = `
            <div class="reports-list">
                ${recentReports.map(report => `
                    <div class="report-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-file-pdf text-danger me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(report.title || 'Không có tiêu đề')}</div>
                            <small class="text-muted">
                                ${this.getReportTypeLabel(report.report_type)} • 
                                ${this.formatDate(report.start_date)}
                            </small>
                        </div>
                        <span class="badge bg-${this.getReportStatusColor(report.status)}">
                            ${this.getReportStatusLabel(report.status)}
                        </span>
                    </div>
                `).join('')}
                ${recentReports.length === 0 ? `
                    <p class="text-muted text-center">Không có báo cáo nào</p>
                ` : ''}
            </div>
        `;
    }

    renderScheduledReports(scheduledReports) {
        const container = document.getElementById('scheduledReports');
        if (!container) return;

        const activeReports = scheduledReports.filter(report => report.is_active).slice(0, 4);

        container.innerHTML = `
            <div class="scheduled-reports-list">
                ${activeReports.map(report => `
                    <div class="report-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-clock text-dark me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(report.title || 'Không có tiêu đề')}</div>
                            <small class="text-muted">
                                ${this.getReportIntervalLabel(report.interval)} • 
                                ${this.formatDate(report.start_date)}
                            </small>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${report.last_generated ? this.formatDate(report.last_generated) : 'Chưa chạy'}</small>
                        </div>
                    </div>
                `).join('')}
                ${activeReports.length === 0 ? `
                    <p class="text-muted text-center">Không có báo cáo định kỳ</p>
                ` : ''}
            </div>
        `;
    }

    renderYieldForecast(crops) {
        const container = document.getElementById('yieldForecast');
        if (!container) return;

        const upcomingCrops = crops.filter(crop =>
            ['flowering', 'fruiting'].includes(crop.status)
        );
        const expectedYield = upcomingCrops.reduce((total, crop) =>
            total + (Number(crop.expected_yield) || 0), 0
        );

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${expectedYield.toLocaleString()}kg</div>
                <div class="text-muted">Dự báo sản lượng</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-seedling me-1"></i>
                        ${upcomingCrops.length} cây sắp thu hoạch
                    </small>
                </div>
            </div>
        `;
    }

    renderDemandForecast(sales) {
        const container = document.getElementById('demandForecast');
        if (!container) return;

        // Dự báo đơn giản dựa trên dữ liệu lịch sử
        const avgMonthlySales = sales.length > 0 ? sales.length / 6 : 0; // Giả định 6 tháng
        const forecast = Math.round(avgMonthlySales * 1.1); // Tăng 10%

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${forecast}</div>
                <div class="text-muted">Dự báo đơn hàng</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-chart-line me-1"></i>
                        Tháng tới
                    </small>
                </div>
            </div>
        `;
    }

    renderFinancialForecast(sales, inventory) {
        const container = document.getElementById('financialForecast');
        if (!container) return;

        const avgRevenue = sales.length > 0 ?
            sales.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0) / sales.length : 0;
        const forecastRevenue = avgRevenue * 1.15; // Tăng 15%

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-3 fw-bold text-info">${this.formatCurrency(forecastRevenue)}</div>
                <div class="text-muted">Dự báo doanh thu</div>
                <div class="mt-2">
                    <small class="text-success">
                        <i class="fas fa-arrow-up me-1"></i>
                        +15% so với TBT
                    </small>
                </div>
            </div>
        `;
    }

    renderRiskAnalysis(crops, inventory) {
        const container = document.getElementById('riskAnalysis');
        if (!container) return;

        const sickCrops = crops.filter(crop =>
            ['diseased', 'pest'].includes(crop.status)
        ).length;

        const lowStockCount = inventory.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0)
        ).length;

        const riskScore = Math.min(sickCrops * 10 + lowStockCount * 5, 100);

        container.innerHTML = `
            <div class="risk-analysis">
                <div class="text-center mb-3">
                    <div class="fs-4 fw-bold text-${riskScore >= 70 ? 'danger' : riskScore >= 40 ? 'warning' : 'success'}">
                        ${riskScore}/100
                    </div>
                    <div class="text-muted">Điểm rủi ro</div>
                </div>
                
                <div class="risk-items">
                    ${sickCrops > 0 ? `
                        <div class="risk-item d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                            <span class="text-danger">
                                <i class="fas fa-exclamation-triangle me-1"></i>
                                Cây trồng bệnh
                            </span>
                            <span class="fw-bold text-danger">${sickCrops}</span>
                        </div>
                    ` : ''}
                    
                    ${lowStockCount > 0 ? `
                        <div class="risk-item d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                            <span class="text-warning">
                                <i class="fas fa-box me-1"></i>
                                Vật tư sắp hết
                            </span>
                            <span class="fw-bold text-warning">${lowStockCount}</span>
                        </div>
                    ` : ''}
                    
                    ${sickCrops === 0 && lowStockCount === 0 ? `
                        <p class="text-success text-center">
                            <i class="fas fa-check-circle me-1"></i>
                            Rủi ro thấp, hoạt động ổn định
                        </p>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // Helper Methods
    getReportTypeLabel(type) {
        const typeMap = {
            'production': 'Sản xuất',
            'financial': 'Tài chính',
            'inventory': 'Kho hàng',
            'operations': 'Vận hành',
            'sales': 'Bán hàng',
            'comprehensive': 'Tổng hợp'
        };
        return typeMap[type] || type;
    }

    getReportStatusLabel(status) {
        const statusMap = {
            'draft': 'Nháp',
            'generating': 'Đang tạo',
            'completed': 'Hoàn thành',
            'failed': 'Lỗi'
        };
        return statusMap[status] || status;
    }

    getReportStatusColor(status) {
        const colorMap = {
            'draft': 'secondary',
            'generating': 'warning',
            'completed': 'success',
            'failed': 'danger'
        };
        return colorMap[status] || 'secondary';
    }

    getReportIntervalLabel(interval) {
        const intervalMap = {
            'daily': 'Hàng ngày',
            'weekly': 'Hàng tuần',
            'monthly': 'Hàng tháng',
            'quarterly': 'Hàng quý',
            'yearly': 'Hàng năm'
        };
        return intervalMap[interval] || interval;
    }

    attachCustomEvents() {
        // Period selector
        document.querySelectorAll('[data-period]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('[data-period]').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.handlePeriodChange(e.target.dataset.period);
            });
        });

        // Export button
        document.getElementById('exportProductionData')?.addEventListener('click', () => {
            this.exportProductionData();
        });

        // Quick actions
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }
    }

    handlePeriodChange(period) {
        console.log('Period changed to:', period);
        // Có thể thêm logic reload data theo period
    }

    exportProductionData() {
        this.components.showAlert('info', 'Đang chuẩn bị xuất dữ liệu sản xuất...');
        // Logic export data sẽ được thêm sau
    }

    getQuickActions() {
        const quickActions = [
            {
                href: '/analytics/reports/',
                icon: 'fa-plus',
                color: 'dark',
                title: 'Tạo báo cáo',
                subtitle: 'Báo cáo tùy chỉnh'
            },
            {
                href: '/analytics/scheduledReports/',
                icon: 'fa-clock',
                color: 'secondary',
                title: 'Lập lịch',
                subtitle: 'Báo cáo tự động'
            },
            {
                href: '/analytics/dashBoards/',
                icon: 'fa-chart-bar',
                color: 'primary',
                title: 'Dashboard',
                subtitle: 'Tùy chỉnh dashboard'
            },
            {
                href: '/sales/',
                icon: 'fa-dollar-sign',
                color: 'warning',
                title: 'Phân tích DT',
                subtitle: 'Doanh thu & lợi nhuận'
            },
            {
                href: '/crop/',
                icon: 'fa-seedling',
                color: 'success',
                title: 'Phân tích NT',
                subtitle: 'Nông trại & cây trồng'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }
}