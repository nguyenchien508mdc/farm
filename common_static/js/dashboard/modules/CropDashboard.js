// static/js/dashboard/modules/CropDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class CropDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.crops = [];
        this.carePlans = [];
        this.harvests = [];
        this.fieldMonitorings = [];
    }

    get apiModules() {
        return ['crop', 'operations', 'harvest', 'field_monitoring'];
    }

    async loadCropApi() {
        const cropApi = await this.api.crop.crop;
        const carePlanApi = await this.api.operations.carePlan;
        const harvestApi = await this.api.harvest.harvest;
        const fieldMonitoringApi = await this.api.field_monitoring.fieldMonitoring;

        this.cropApi = cropApi;
        this.carePlanApi = carePlanApi;
        this.harvestApi = harvestApi;
        this.fieldMonitoringApi = fieldMonitoringApi;
    }

    renderCustomHeader() {
        return `
            <!-- Crop Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-success d-flex align-items-center">
                        <i class="fas fa-seedling me-2"></i>
                        <div>
                            <strong>Quản lý cây trồng:</strong> Theo dõi và quản lý toàn diện thông tin cây trồng, chăm sóc và thu hoạch
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Crop Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-success me-2"></i>
                            Tổng Quan Cây Trồng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Trạng Thái</h6>
                                        <span class="badge bg-success">Thời gian thực</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="cropStatusChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Loại Cây</h6>
                                        <span class="badge bg-info">Theo chủng loại</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="cropTypeChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ loại cây...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Crop Health & Monitoring Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-heartbeat text-danger me-2"></i>
                            Sức Khỏe & Giám Sát
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Cây Cần Chăm Sóc',
            icon: 'fa-exclamation-triangle',
            color: 'warning',
            content: '<div id="needsCareCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Lần Giám Sát Gần Đây',
            icon: 'fa-chart-line',
            color: 'info',
            content: '<div id="recentMonitoring" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Vấn Đề Sức Khỏe',
            icon: 'fa-bug',
            color: 'danger',
            content: '<div id="healthIssues" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Care Plans & Activities Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-calendar-check text-primary me-2"></i>
                            Kế Hoạch Chăm Sóc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Kế Hoạch Đang Hoạt Động</h6>
                                        <button class="btn btn-primary btn-sm" onclick="window.location.href='/operations/carePlan/'">
                                            <i class="fas fa-plus me-1"></i>Thêm kế hoạch
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="activeCarePlans" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải kế hoạch chăm sóc...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thống Kê Chăm Sóc</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="careStats" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Harvest & Yield Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-harvest text-warning me-2"></i>
                            Thu Hoạch & Năng Suất
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Thu Hoạch',
            icon: 'fa-weight-hanging',
            color: 'warning',
            content: '<div id="totalHarvest" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Dự Báo Thu Hoạch',
            icon: 'fa-chart-line',
            color: 'success',
            content: '<div id="harvestForecast" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Lịch Sử Thu Hoạch Gần Đây</h6>
                                        <button class="btn btn-warning btn-sm" onclick="window.location.href='/harvest/'">
                                            <i class="fas fa-clipboard-list me-1"></i>Xem tất cả
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentHarvests" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải lịch sử thu hoạch...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Field Monitoring Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-binoculars text-info me-2"></i>
                            Giám Sát Đồng Ruộng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Chỉ Số Môi Trường</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="environmentMetrics" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải chỉ số môi trường...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Giám Sát Gần Đây</h6>
                                        <button class="btn btn-info btn-sm" onclick="window.location.href='/field_monitoring/'">
                                            <i class="fas fa-plus me-1"></i>Thêm giám sát
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentMonitoringList" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải giám sát...')}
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
            const [crops, carePlans, harvests, fieldMonitorings] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/harvest/harvests/', d => d.data),
                this.components.safeFetchWithFarm('/api/field_monitoring/field-monitorings/', d => d.data)
            ]);

            this.crops = crops;
            this.carePlans = carePlans;
            this.harvests = harvests;
            this.fieldMonitorings = fieldMonitorings;

            // Calculate stats
            const needsCare = crops.filter(crop =>
                ['diseased', 'pest', 'nutrient_deficiency', 'water_stress'].includes(crop.status)
            ).length;

            const activeCarePlans = carePlans.filter(plan => {
                const today = new Date();
                const startDate = new Date(plan.start_date);
                const endDate = new Date(plan.end_date);
                return today >= startDate && today <= endDate;
            }).length;

            const totalHarvestWeight = harvests.reduce((sum, harvest) =>
                sum + (parseFloat(harvest.quantity) || 0), 0
            );

            const recentMonitoring = fieldMonitorings.filter(monitoring => {
                const monitoringDate = this.utils.parseDate(monitoring.monitoring_date);
                if (!monitoringDate) return false;
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return monitoringDate >= weekAgo;
            }).length;

            const healthyCrops = crops.filter(crop =>
                ['growing', 'flowering', 'fruiting', 'healthy'].includes(crop.status)
            ).length;

            const upcomingHarvest = crops.filter(crop =>
                ['flowering', 'fruiting'].includes(crop.status)
            ).length;

            return [
                {
                    icon: 'fa-seedling',
                    label: 'Tổng Cây Trồng',
                    value: crops.length,
                    color: 'success',
                    subtitle: `${healthyCrops} cây khỏe mạnh`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-calendar-check',
                    label: 'Kế Hoạch Chăm Sóc',
                    value: carePlans.length,
                    color: 'primary',
                    subtitle: `${activeCarePlans} đang hoạt động`,
                    bgColor: 'bg-primary bg-opacity-10'
                },
                {
                    icon: 'fa-harvest',
                    label: 'Tổng Thu Hoạch',
                    value: `${totalHarvestWeight.toFixed(1)}kg`,
                    color: 'warning',
                    subtitle: `${harvests.length} lần thu hoạch`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-exclamation-triangle',
                    label: 'Cần Chăm Sóc',
                    value: needsCare,
                    color: 'danger',
                    subtitle: 'Cây có vấn đề sức khỏe',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-chart-line',
                    label: 'Giám Sát',
                    value: recentMonitoring,
                    color: 'info',
                    subtitle: '7 ngày gần đây',
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-clock',
                    label: 'Sắp Thu Hoạch',
                    value: upcomingHarvest,
                    color: 'success',
                    subtitle: 'Đang ra hoa/quả',
                    bgColor: 'bg-success bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê cây trồng:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'cropStatusChart', text: 'Đang tải biểu đồ trạng thái...' },
            { id: 'cropTypeChart', text: 'Đang tải biểu đồ loại cây...' },
            { id: 'needsCareCount', text: 'Đang tải số lượng cần chăm sóc...' },
            { id: 'recentMonitoring', text: 'Đang tải giám sát gần đây...' },
            { id: 'healthIssues', text: 'Đang tải vấn đề sức khỏe...' },
            { id: 'activeCarePlans', text: 'Đang tải kế hoạch chăm sóc...' },
            { id: 'careStats', text: 'Đang tải thống kê chăm sóc...' },
            { id: 'totalHarvest', text: 'Đang tải tổng thu hoạch...' },
            { id: 'harvestForecast', text: 'Đang tải dự báo thu hoạch...' },
            { id: 'recentHarvests', text: 'Đang tải thu hoạch gần đây...' },
            { id: 'environmentMetrics', text: 'Đang tải chỉ số môi trường...' },
            { id: 'recentMonitoringList', text: 'Đang tải giám sát gần đây...' }
        ];
    }

    async loadCustomData() {
        await this.loadCropApi();
        return [
            this.loadCropAnalytics(),
            this.loadCropHealth(),
            this.loadCarePlans(),
            this.loadHarvestData(),
            this.loadFieldMonitoring()
        ];
    }

    async loadCropAnalytics() {
        try {
            const crops = await this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data);
            this.renderCropStatusChart(crops);
            this.renderCropTypeChart(crops);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích cây trồng:', error);
        }
    }

    async loadCropHealth() {
        try {
            const [crops, fieldMonitorings] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/field_monitoring/field-monitorings/', d => d.data)
            ]);

            this.renderNeedsCareCount(crops);
            this.renderRecentMonitoring(fieldMonitorings);
            this.renderHealthIssues(crops);
        } catch (error) {
            console.error('Lỗi tải dữ liệu sức khỏe cây trồng:', error);
        }
    }

    async loadCarePlans() {
        try {
            const [carePlans, careActivities] = await Promise.all([
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-activitys/', d => d.data)
            ]);

            this.renderActiveCarePlans(carePlans);
            this.renderCareStats(carePlans, careActivities);
        } catch (error) {
            console.error('Lỗi tải dữ liệu kế hoạch chăm sóc:', error);
        }
    }

    async loadHarvestData() {
        try {
            const [harvests, crops] = await Promise.all([
                this.components.safeFetchWithFarm('/api/harvest/harvests/', d => d.data),
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data)
            ]);

            this.renderTotalHarvest(harvests);
            this.renderHarvestForecast(crops);
            this.renderRecentHarvests(harvests);
        } catch (error) {
            console.error('Lỗi tải dữ liệu thu hoạch:', error);
        }
    }

    async loadFieldMonitoring() {
        try {
            const fieldMonitorings = await this.components.safeFetchWithFarm('/api/field_monitoring/field-monitorings/', d => d.data);
            this.renderEnvironmentMetrics(fieldMonitorings);
            this.renderRecentMonitoringList(fieldMonitorings);
        } catch (error) {
            console.error('Lỗi tải dữ liệu giám sát:', error);
        }
    }

    // Render Methods
    renderCropStatusChart(crops) {
        const container = document.getElementById('cropStatusChart');
        if (!container) return;

        const statusCount = crops.reduce((acc, crop) => {
            acc[crop.status] = (acc[crop.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getCropStatusLabel(status),
            value: count,
            color: this.getCropStatusColor(status)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="cropStatusChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('cropStatusChartCanvas', chartData, {
            cutout: '50%'
        });
    }

    renderCropTypeChart(crops) {
        const container = document.getElementById('cropTypeChart');
        if (!container) return;

        // ✅ Gom nhóm theo tên loại cây trồng
        const typeCount = crops.reduce((acc, crop) => {
            const typeName = crop.croptype?.name || 'Không xác định';
            acc[typeName] = (acc[typeName] || 0) + 1;
            return acc;
        }, {});

        // ✅ Tạo dữ liệu biểu đồ
        const chartData = Object.entries(typeCount).map(([type, count]) => ({
            label: this.getCropTypeLabel(type),
            value: count,
            color: this.getCropTypeColor(type)
        }));

        // ✅ Render Chart.js
        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="cropTypeChartCanvas" height="300"></canvas>';
        this.components.renderDoughnutChart('cropTypeChartCanvas', chartData);
    }

    renderNeedsCareCount(crops) {
        const container = document.getElementById('needsCareCount');
        if (!container) return;

        const needsCare = crops.filter(crop =>
            ['diseased', 'pest', 'nutrient_deficiency', 'water_stress'].includes(crop.status)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${needsCare}</div>
                <div class="text-muted">Cây cần chăm sóc</div>
                ${needsCare > 0 ? `
                    <div class="mt-2">
                        <small class="text-warning">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần chú ý
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Tất cả ổn định
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderRecentMonitoring(fieldMonitorings) {
        const container = document.getElementById('recentMonitoring');
        if (!container) return;

        let recentList = fieldMonitorings.filter(m => {
            const d = this.utils.parseDate(m.monitoring_date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return d && d >= weekAgo;
        });

        if (recentList.length === 0 && fieldMonitorings.length > 0) {
            recentList = [...fieldMonitorings].sort((a, b) =>
                this.utils.parseDate(b.monitoring_date) - this.utils.parseDate(a.monitoring_date)
            ).slice(0, 1);
        }

        const recentCount = recentList.length;
        const latest = recentList[0];


        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${recentCount}</div>
                <div class="text-muted">Lần giám sát</div>
                <div class="small text-muted">7 ngày gần đây</div>
            </div>
        `;
    }

    renderHealthIssues(crops) {
        const container = document.getElementById('healthIssues');
        if (!container) return;

        const issues = {
            diseased: crops.filter(crop => crop.status === 'diseased').length,
            pest: crops.filter(crop => crop.status === 'pest').length,
            nutrient_deficiency: crops.filter(crop => crop.status === 'nutrient_deficiency').length,
            water_stress: crops.filter(crop => crop.status === 'water_stress').length
        };

        const totalIssues = Object.values(issues).reduce((sum, count) => sum + count, 0);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${totalIssues}</div>
                <div class="text-muted">Vấn đề sức khỏe</div>
                ${totalIssues > 0 ? `
                    <div class="mt-2">
                        ${issues.diseased > 0 ? `<div class="small text-danger">${issues.diseased} bệnh</div>` : ''}
                        ${issues.pest > 0 ? `<div class="small text-warning">${issues.pest} sâu hại</div>` : ''}
                    </div>
                ` : `
                    <div class="small text-success mt-2">Không có vấn đề</div>
                `}
            </div>
        `;
    }

    renderActiveCarePlans(carePlans) {
        const container = document.getElementById('activeCarePlans');
        if (!container) return;

        if (!Array.isArray(carePlans) || carePlans.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-calendar-times fs-1 mb-2"></i>
                    <p>Chưa có dữ liệu kế hoạch</p>
                </div>`;
            return;
        }

        const today = new Date();

        // 1️⃣ Lọc kế hoạch đang hoạt động
        const activePlans = carePlans.filter(plan => {
            const startDate = this.utils.parseDate(plan.start_date);
            const endDate = this.utils.parseDate(plan.end_date);
            return startDate && endDate && today >= startDate && today <= endDate;
        });

        const plansToRender = activePlans.length > 0
            ? activePlans.slice(0, 5)
            : this.utils.getRecentRecords(carePlans, 'start_date', 30).slice(0, 5);

        // 3️⃣ Render danh sách
        container.innerHTML = `
            <div class="care-plans-list" stype="max-hieght: 100%; overflow-y: auto;">
                ${plansToRender.map(plan => `
                    <div class="care-plan-item d-flex align-items-center mb-3 p-3 border rounded">
                        <div class="care-plan-icon bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" 
                            style="width: 50px; height: 50px;">
                            <i class="fas fa-calendar-check text-primary fs-5"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">
                                ${this.escapeHtml(plan.name || 'Không có tên')}
                            </div>
                            <div class="text-muted small">
                                ${this.formatDate(plan.start_date)} - ${this.formatDate(plan.end_date)}
                            </div>
                            <div class="progress mt-2" style="height: 6px;">
                                <div class="progress-bar bg-success" style="width: ${this.getPlanProgress(plan)}%;"></div>
                            </div>
                        </div>
                        <div class="text-end">
                            <span class="badge bg-${this.getPlanStatusColor(plan)}">
                                ${this.getPlanStatusLabel(plan)}
                            </span>
                        </div>
                    </div>
                `).join('')}
                ${plansToRender.length === 0 ? `
                    <div class="text-center text-muted py-4">
                        <i class="fas fa-calendar-times fs-1 mb-2"></i>
                        <p>Không có kế hoạch nào</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderCareStats(carePlans, careActivities) {
        const container = document.getElementById('careStats');
        if (!container) return;

        const today = new Date();
        const activePlans = carePlans.filter(plan => {
            const startDate = this.utils.parseDate(plan.start_date);
            const endDate = this.utils.parseDate(plan.end_date);
            return startDate && endDate && today >= startDate && today <= endDate;
        }).length;

        const completedActivities = careActivities.filter(activity =>
            activity.task?.status === 'completed'
        ).length;

        // --- Lọc hoạt động 7 ngày qua ---
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        let recentActivitiesList = careActivities.filter(activity => {
            const activityDate = this.utils.parseDate(activity.date);
            return activityDate && activityDate >= weekAgo;
        });

        // Nếu không có hoạt động trong 7 ngày → lấy hoạt động gần nhất
        if (recentActivitiesList.length === 0 && careActivities.length > 0) {
            recentActivitiesList = [...careActivities].sort((a, b) => {
                const da = this.utils.parseDate(a.date);
                const db = this.utils.parseDate(b.date);
                return db - da; // sắp xếp giảm dần
            }).slice(0, 1);
        }

        const recentActivities = recentActivitiesList.length;
        const latestActivity = recentActivitiesList[0] || null;

        const totalActivities = careActivities.length || 1;
        const performance = Math.round((completedActivities / totalActivities) * 100);

        container.innerHTML = `
            <div class="text-center">
                <div class="row mb-4">
                    <div class="col-6">
                        <div class="fw-bold text-primary fs-4">${activePlans}</div>
                        <small class="text-muted">Kế hoạch đang chạy</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-success fs-4">${completedActivities}</div>
                        <small class="text-muted">Hoạt động hoàn thành</small>
                    </div>
                </div>

                <div class="row">
                    <div class="col-12">
                        <div class="fw-bold text-info fs-4">${recentActivities}</div>
                        <small class="text-muted">Hoạt động 7 ngày</small>
                        ${latestActivity ? `
                            <div class="text-muted small mt-1">
                                Gần nhất: ${this.utils.formatDate(latestActivity.date)}<br>
                                ${this.utils.escapeHtml(latestActivity.task?.title || '')}
                            </div>
                        ` : ''}
                    </div>
                </div>

                ${carePlans.length > 0 ? `
                    <div class="mt-4">
                        <div class="small text-muted">
                            Hiệu suất: ${performance}%
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderTotalHarvest(harvests) {
        const container = document.getElementById('totalHarvest');
        if (!container) return;

        const totalWeight = harvests.reduce((sum, harvest) =>
            sum + (parseFloat(harvest.quantity) || 0), 0
        );

        const avgPerHarvest = harvests.length > 0 ? totalWeight / harvests.length : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${totalWeight.toFixed(1)}kg</div>
                <div class="text-muted">Tổng thu hoạch</div>
                <div class="row mt-3 text-center">
                    <div class="col-6">
                        <div class="text-primary fw-bold">${harvests.length}</div>
                        <small class="text-muted">Lần thu hoạch</small>
                    </div>
                    <div class="col-6">
                        <div class="text-success fw-bold">${avgPerHarvest.toFixed(1)}kg</div>
                        <small class="text-muted">Trung bình/lần</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderHarvestForecast(crops) {
        const container = document.getElementById('harvestForecast');
        if (!container) return;

        const upcomingCrops = crops.filter(crop =>
            ['flowering', 'fruiting'].includes(crop.status)
        );
        const upcomingHarvest = upcomingCrops.length;

        // 👉 Tính tổng expected_yield từ danh sách upcomingCrops
        const expected_yield = upcomingCrops.reduce((total, crop) => {
            const yieldValue = Number(crop.expected_yield) || 0;
            return total + yieldValue;
        }, 0);

        container.innerHTML = `
            <div class="text-center p-3 border rounded shadow-sm">
                <div class="fs-2 fw-bold text-success">${upcomingHarvest}</div>
                <div class="text-muted">Cây sắp thu hoạch</div>
                <div class="mt-3">
                    <small class="text-info">
                        <i class="fas fa-chart-line me-1"></i>
                        Dự kiến: ${expected_yield.toLocaleString()} kg
                    </small>
                </div>
                ${upcomingHarvest > 0 ? `
                    <div class="mt-2">
                        <button class="btn btn-sm btn-outline-warning" 
                                data-bs-toggle="modal" 
                                data-bs-target="#harvestListModal">
                            <i class="fas fa-list me-1"></i> Xem danh sách
                        </button>
                    </div>
                ` : '<p class="text-muted mt-3">Chưa có cây nào sắp thu hoạch.</p>'}
            </div>

            <!-- Modal Bootstrap -->
            <div class="modal fade" id="harvestListModal" tabindex="-1" aria-labelledby="harvestListLabel" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title" id="harvestListLabel">
                                Danh sách cây sắp thu hoạch (${upcomingHarvest})
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Đóng"></button>
                        </div>
                        <div class="modal-body">
                            <div class="list-group small">
                                ${upcomingCrops.map(crop => `
                                    <div class="list-group-item d-flex justify-content-between align-items-center">
                                        <div>
                                            <i class="fas fa-leaf text-success me-2"></i>
                                            ${this.getCropTypeLabel(crop.croptype.name)}
                                        </div>
                                        <div class="text-end">
                                            <span class="badge bg-warning text-dark text-capitalize">${this.getCropStatusLabel(crop.status)}</span>
                                            <span class="ms-2 text-muted">${crop.expected_yield || 0} kg</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderRecentHarvests(harvests) {
        const container = document.getElementById('recentHarvests');
        if (!container) return;

        const recentHarvests = harvests
            .sort((a, b) => new Date(b.harvest_date) - new Date(a.harvest_date))
            .slice(0, 5);

        container.innerHTML = `
            <div class="harvests-list">
                ${recentHarvests.map(harvest => `
                    <div class="harvest-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-harvest text-warning me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(this.getCropTypeLabel(harvest?.crop_type.name) || 'Cây trồng')}</div>
                            <small class="text-muted">${this.formatDate(harvest.harvest_date)}</small>
                        </div>
                        <div class="text-end">
                            <div class="fw-bold text-success">${harvest.quantity} ${harvest.unit}</div>
                            <small class="text-muted">${this.getHarvestQualityLabel(harvest.quality)}</small>
                        </div>
                    </div>
                `).join('')}
                ${recentHarvests.length === 0 ? `
                    <p class="text-muted text-center">Chưa có thu hoạch nào</p>
                ` : ''}
            </div>
        `;
    }

    renderEnvironmentMetrics(fieldMonitorings) {
        const container = document.getElementById('environmentMetrics');
        if (!container) return;

        if (!Array.isArray(fieldMonitorings) || fieldMonitorings.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Chưa có dữ liệu giám sát</p>';
            return;
        }

        // Lấy 5 bản ghi gần nhất
        const recentMonitorings = this.utils.getRecentRecords(fieldMonitorings, 'monitoring_date', 7).slice(0, 5);

        // ✅ Bước 1: Chuẩn hóa dữ liệu cảm biến từ từng record
        const normalizeMonitoring = (fm) => {
            let data = {};

            // Nếu có data_json → parse ra
            if (fm.data_json) {
                try {
                    const parsed = typeof fm.data_json === 'string'
                        ? JSON.parse(fm.data_json)
                        : fm.data_json;
                    data = { ...data, ...parsed };
                } catch (e) {
                    console.warn('Không đọc được JSON:', e);
                }
            }

            // Nếu có data_file (sau này có thể đọc CSV/Excel) → TODO: parse thêm ở đây

            // Merge thêm một số field fallback
            return {
                temperature: data.temperature ?? data.temp ?? null,
                humidity: data.humidity ?? data.air_humidity ?? null,
                soil_moisture: data.soil_moisture ?? data.soil ?? null,
                ph_level: data.ph ?? null,
                monitoring_date: fm.monitoring_date,
                location: fm.location,
                summary: fm.summary,
            };
        };

        // ✅ Bước 2: Chuẩn hóa bản ghi mới nhất
        const latest = normalizeMonitoring(recentMonitorings[0]);

        // ✅ Bước 3: Hiển thị
        container.innerHTML = `
            <div class="environment-metrics">
                ${this.renderMetric("fas fa-thermometer-half text-danger", "Nhiệt độ", latest.temperature, "°C")}
                ${this.renderMetric("fas fa-tint text-primary", "Độ ẩm", latest.humidity, "%")}
                ${this.renderMetric("fas fa-wind text-info", "Độ ẩm đất", latest.soil_moisture, "%")}
                ${latest.ph_level ? this.renderMetric("fas fa-flask text-success", "Độ pH", latest.ph_level, "") : ""}
                <div class="text-center mt-3">
                    <small class="text-muted">Cập nhật: ${this.formatDate(latest.monitoring_date)}</small>
                </div>
            </div>
        `;
    }

    // Tiện ích render từng dòng
    renderMetric(icon, label, value, unit = "") {
        return `
            <div class="metric-item d-flex justify-content-between align-items-center mb-3 p-2 border rounded">
                <div><i class="${icon} me-2"></i>${label}</div>
                <div class="fw-bold">${value != null ? value + unit : 'N/A'}</div>
            </div>
        `;
    }

    renderRecentMonitoringList(fieldMonitorings) {
        const container = document.getElementById('recentMonitoringList');
        if (!container) return;

        if (!Array.isArray(fieldMonitorings) || fieldMonitorings.length === 0) {
            container.innerHTML = `<p class="text-muted text-center">Chưa có dữ liệu giám sát</p>`;
            return;
        }

        // Lấy 5 bản ghi mới nhất
        const recentMonitorings = this.utils.getRecentRecords(fieldMonitorings, 'monitoring_date', 7).slice(0, 5);

        // Hàm chuẩn hóa dữ liệu
        const normalizeMonitoring = (fm) => {
            let data = {};

            if (fm.data_json) {
                try {
                    const parsed = typeof fm.data_json === "string"
                        ? JSON.parse(fm.data_json)
                        : fm.data_json;
                    data = { ...parsed };
                } catch (e) {
                    console.warn("Không đọc được JSON trong data_json:", e);
                }
            }

            return {
                location: fm.location || "Không xác định",
                date: fm.monitoring_date || "",
                summary: fm.summary || "",
                sensors: data, // nếu có dữ liệu cảm biến
            };
        };

        // Biến đổi danh sách
        const normalized = recentMonitorings.map(normalizeMonitoring);

        container.innerHTML = `
            <div class="monitoring-list" style="max-height: 100%; overflow-y: auto;">
                ${normalized.map(m => `
                    <div class="monitoring-item d-flex flex-column p-3 border rounded mb-2">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <div class="fw-semibold text-success">
                                <i class="fas fa-map-marker-alt me-1"></i> ${m.location}
                            </div>
                            <small class="text-muted">${m.date}</small>
                        </div>
                        <div class="text-muted mb-1">${m.summary}</div>
                        ${Object.keys(m.sensors || {}).length > 0 ? `
                            <div class="small mt-2">
                                ${Object.entries(m.sensors).map(([k, v]) => `
                                    <span class="badge bg-light text-dark border me-1">${k}: ${v}</span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Helper Methods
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

    getCropStatusColor(status) {
        const colorMap = {
            'planned': '#71b3ecff',
            'prepared': '#17a2b8',
            'seedling': '#20c997',
            'growing': '#28a745',
            'flowering': '#e83e8c',
            'fruiting': '#fd7e14',
            'harvested': '#ffc107',
            'failed': '#dc3545',
            'diseased': '#dc3545',
            'pest': '#fd7e14',
            'nutrient_deficiency': '#ffc107',
            'water_stress': '#17a2b8',
            'fertilized': '#28a745',
            'pruned': '#6f42c1',
            'transplanted': '#20c997',
            'dormant': '#324453ff',
            'removed': '#dc3545'
        };
        return colorMap[status] || '#6c757d';
    }

    getCropTypeLabel(type) {
        return type;
    }

    getCropTypeColor(type) {
        const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        return randomColor;
    }

    getPlanProgress(plan) {
        const today = new Date();
        const startDate = new Date(plan.start_date);
        const endDate = new Date(plan.end_date);

        const totalDuration = endDate - startDate;
        const elapsed = today - startDate;

        return Math.min(Math.max(Math.round((elapsed / totalDuration) * 100), 0), 100);
    }

    getPlanStatusColor(plan) {
        const progress = this.getPlanProgress(plan);
        if (progress >= 100) return 'success';
        if (progress >= 75) return 'warning';
        if (progress >= 50) return 'info';
        return 'primary';
    }

    getPlanStatusLabel(plan) {
        const progress = this.getPlanProgress(plan);
        if (progress >= 100) return 'Hoàn thành';
        if (progress >= 75) return 'Sắp xong';
        if (progress >= 50) return 'Đang tiến hành';
        return 'Mới bắt đầu';
    }

    getHarvestQualityLabel(quality) {
        const qualityMap = {
            'low': 'Thấp',
            'medium': 'Trung bình',
            'high': 'Cao'
        };
        return qualityMap[quality] || quality;
    }

    getMeasurementTypeLabel(type) {
        const typeMap = {
            'temperature': 'Nhiệt độ',
            'humidity': 'Độ ẩm',
            'soil_moisture': 'Độ ẩm đất',
            'ph_level': 'Độ pH',
            'light_intensity': 'Cường độ ánh sáng',
            'rainfall': 'Lượng mưa'
        };
        return typeMap[type] || type;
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
                href: '/crop/',
                icon: 'fa-seedling',
                color: 'success',
                title: 'Thêm cây trồng',
                subtitle: 'Ghi nhận cây mới'
            },
            {
                href: '/operations/carePlan/',
                icon: 'fa-calendar-plus',
                color: 'primary',
                title: 'Tạo kế hoạch',
                subtitle: 'Lập kế hoạch chăm sóc'
            },
            {
                href: '/field_monitoring/',
                icon: 'fa-binoculars',
                color: 'info',
                title: 'Giám sát',
                subtitle: 'Theo dõi đồng ruộng'
            },
            {
                href: '/harvest/',
                icon: 'fa-harvest',
                color: 'warning',
                title: 'Ghi nhận thu hoạch',
                subtitle: 'Nhập liệu thu hoạch'
            },
            {
                href: '/operations/task/',
                icon: 'fa-tasks',
                color: 'secondary',
                title: 'Công việc',
                subtitle: 'Quản lý công việc'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }

    async refreshCustomData() {
        return [
            this.loadCropAnalytics(),
            this.loadCropHealth(),
            this.loadCarePlans(),
            this.loadHarvestData(),
            this.loadFieldMonitoring()
        ];
    }
}