// static/js/dashboard/modules/LivestockDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class LivestockDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.animals = [];
        this.animalTypes = [];
        this.breeds = [];
        this.carePlans = [];
    }

    get apiModules() {
        return ['livestock', 'operations'];
    }

    async loadLivestockApi() {
        const animalApi = await this.api.livestock.animal;
        const animalTypeApi = await this.api.livestock.animalType;
        const breedApi = await this.api.livestock.breed;

        this.animalApi = animalApi;
        this.animalTypeApi = animalTypeApi;
        this.breedApi = breedApi;
    }

    renderCustomHeader() {
        return `
            <!-- Livestock Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-warning d-flex align-items-center">
                        <i class="fas fa-cow me-2"></i>
                        <div>
                            <strong>Quản lý vật nuôi:</strong> Theo dõi và quản lý toàn diện thông tin vật nuôi, sức khỏe và chăm sóc
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Livestock Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-warning me-2"></i>
                            Tổng Quan Vật Nuôi
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Trạng Thái</h6>
                                        <span class="badge bg-warning">Thời gian thực</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="animalStatusChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Giống</h6>
                                        <span class="badge bg-info">Theo chủng loại</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="breedDistributionChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ giống...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Animal Health & Care Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-heartbeat text-danger me-2"></i>
                            Sức Khỏe & Chăm Sóc
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Vật Nuôi Bị Bệnh',
            icon: 'fa-stethoscope',
            color: 'danger',
            content: '<div id="sickAnimalsCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Cần Chăm Sóc',
            icon: 'fa-hand-holding-medical',
            color: 'warning',
            content: '<div id="needsCareCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Mang Thai/Mới Sinh',
            icon: 'fa-baby',
            color: 'success',
            content: '<div id="pregnantNewbornCount" style="height: 120px;">Đang tải...</div>'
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

            <!-- Animal List & Details Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-list text-info me-2"></i>
                            Danh Sách Vật Nuôi
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Vật Nuôi Theo Loại',
            icon: 'fa-cow',
            color: 'info',
            content: '<div id="animalsByType" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tuổi Trung Bình',
            icon: 'fa-birthday-cake',
            color: 'secondary',
            content: '<div id="averageAge" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Vật Nuôi Gần Đây</h6>
                                        <button class="btn btn-warning btn-sm" onclick="window.location.href='/livestock/animal/'">
                                            <i class="fas fa-plus me-1"></i>Thêm vật nuôi
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentAnimals" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải danh sách vật nuôi...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Breeding & Reproduction Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-venus-mars text-success me-2"></i>
                            Sinh Sản & Nhân Giống
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Giới Tính',
            icon: 'fa-venus-mars',
            color: 'success',
            content: '<div id="genderRatio" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Vật Nuôi Sinh Sản',
            icon: 'fa-seedling',
            color: 'primary',
            content: '<div id="breedingAnimals" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Dự Kiến Sinh',
            icon: 'fa-calendar-day',
            color: 'warning',
            content: '<div id="expectedBirths" style="height: 150px;">Đang tải...</div>'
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
            const [animals, breeds, animalTypes, carePlans, careActivities] = await Promise.all([
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/breeds/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animal-types/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-plans/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/care-activitys/', d => d.data)
            ]);

            this.animals = animals;
            this.breeds = breeds;
            this.animalTypes = animalTypes;
            this.carePlans = carePlans;

            // Calculate stats
            const sickAnimals = animals.filter(animal =>
                animal.status === 'sick'
            ).length;

            const pregnantNewborn = animals.filter(animal =>
                ['pregnant', 'newborn'].includes(animal.status)
            ).length;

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

            const maleAnimals = animals.filter(animal => animal.gender === 'male').length;
            const femaleAnimals = animals.filter(animal => animal.gender === 'female').length;

            const averageAge = this.calculateAverageAge(animals);

            return [
                {
                    icon: 'fa-cow',
                    label: 'Tổng Vật Nuôi',
                    value: animals.length,
                    color: 'warning',
                    subtitle: `${animalTypes.length} loại`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-stethoscope',
                    label: 'Đang Bị Bệnh',
                    value: sickAnimals,
                    color: 'danger',
                    subtitle: 'Cần chăm sóc đặc biệt',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-baby',
                    label: 'Mang Thai/Mới Sinh',
                    value: pregnantNewborn,
                    color: 'success',
                    subtitle: 'Đang sinh sản',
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
                    icon: 'fa-hand-holding-medical',
                    label: 'Hoạt Động Chăm Sóc',
                    value: recentCareActivities,
                    color: 'info',
                    subtitle: '7 ngày gần đây',
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-venus-mars',
                    label: 'Tỷ Lệ Giới Tính',
                    value: `${maleAnimals}♂/${femaleAnimals}♀`,
                    color: 'success',
                    subtitle: 'Phân bố giới tính',
                    bgColor: 'bg-success bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê vật nuôi:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'animalStatusChart', text: 'Đang tải biểu đồ trạng thái...' },
            { id: 'breedDistributionChart', text: 'Đang tải biểu đồ giống...' },
            { id: 'sickAnimalsCount', text: 'Đang tải số lượng bệnh...' },
            { id: 'needsCareCount', text: 'Đang tải số lượng cần chăm sóc...' },
            { id: 'pregnantNewbornCount', text: 'Đang tải số lượng mang thai/mới sinh...' },
            { id: 'activeCarePlans', text: 'Đang tải kế hoạch chăm sóc...' },
            { id: 'careStats', text: 'Đang tải thống kê chăm sóc...' },
            { id: 'animalsByType', text: 'Đang tải vật nuôi theo loại...' },
            { id: 'averageAge', text: 'Đang tải tuổi trung bình...' },
            { id: 'recentAnimals', text: 'Đang tải vật nuôi gần đây...' },
            { id: 'genderRatio', text: 'Đang tải tỷ lệ giới tính...' },
            { id: 'breedingAnimals', text: 'Đang tải vật nuôi sinh sản...' },
            { id: 'expectedBirths', text: 'Đang tải dự kiến sinh...' }
        ];
    }

    async loadCustomData() {
        await this.loadLivestockApi();
        return [
            this.loadAnimalAnalytics(),
            this.loadAnimalHealth(),
            this.loadCarePlans(),
            this.loadAnimalList(),
            this.loadBreedingInfo()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadAnimalAnalytics(),
            this.loadAnimalHealth(),
            this.loadCarePlans(),
            this.loadAnimalList(),
            this.loadBreedingInfo()
        ];
    }

    async loadAnimalAnalytics() {
        try {
            const animals = await this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data);
            this.renderAnimalStatusChart(animals);
            this.renderBreedDistributionChart(animals);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích vật nuôi:', error);
        }
    }

    async loadAnimalHealth() {
        try {
            const animals = await this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data);
            this.renderSickAnimalsCount(animals);
            this.renderNeedsCareCount(animals);
            this.renderPregnantNewbornCount(animals);
        } catch (error) {
            console.error('Lỗi tải dữ liệu sức khỏe vật nuôi:', error);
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

    async loadAnimalList() {
        try {
            const animals = await this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data);
            this.renderAnimalsByType(animals);
            this.renderAverageAge(animals);
            this.renderRecentAnimals(animals);
        } catch (error) {
            console.error('Lỗi tải danh sách vật nuôi:', error);
        }
    }

    async loadBreedingInfo() {
        try {
            const animals = await this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data);
            this.renderGenderRatio(animals);
            this.renderBreedingAnimals(animals);
            this.renderExpectedBirths(animals);
        } catch (error) {
            console.error('Lỗi tải thông tin sinh sản:', error);
        }
    }

    // Render Methods
    renderAnimalStatusChart(animals) {
        const container = document.getElementById('animalStatusChart');
        if (!container) return;

        const statusCount = animals.reduce((acc, animal) => {
            acc[animal.status] = (acc[animal.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getAnimalStatusLabel(status),
            value: count,
            color: this.getAnimalStatusColor(status)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="animalStatusChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('animalStatusChartCanvas', chartData, {
            cutout: '50%'
        });
    }

    renderBreedDistributionChart(animals) {
        const container = document.getElementById('breedDistributionChart');
        if (!container) return;

        const breedCount = animals.reduce((acc, animal) => {
            const breedName = animal.breed?.name || 'Không xác định';
            acc[breedName] = (acc[breedName] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(breedCount).map(([breed, count]) => ({
            label: breed,
            value: count
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="breedDistributionChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('breedDistributionChartCanvas', chartData);
    }

    renderSickAnimalsCount(animals) {
        const container = document.getElementById('sickAnimalsCount');
        if (!container) return;

        const sickCount = animals.filter(animal => animal.status === 'sick').length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${sickCount}</div>
                <div class="text-muted">Vật nuôi bị bệnh</div>
                ${sickCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần chăm sóc
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Tất cả khỏe mạnh
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderNeedsCareCount(animals) {
        const container = document.getElementById('needsCareCount');
        if (!container) return;

        const needsCare = animals.filter(animal =>
            ['sick', 'pregnant', 'newborn'].includes(animal.status)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${needsCare}</div>
                <div class="text-muted">Cần chăm sóc</div>
            </div>
        `;
    }

    renderPregnantNewbornCount(animals) {
        const container = document.getElementById('pregnantNewbornCount');
        if (!container) return;

        const pregnantNewborn = animals.filter(animal =>
            ['pregnant', 'newborn'].includes(animal.status)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${pregnantNewborn}</div>
                <div class="text-muted">Mang thai/Mới sinh</div>
            </div>
        `;
    }

    renderActiveCarePlans(carePlans) {
        const container = document.getElementById('activeCarePlans');
        if (!container) return;

        const today = new Date();
        const activePlans = carePlans.filter(plan => {
            const startDate = this.utils.parseDate(plan.start_date);
            const endDate = this.utils.parseDate(plan.end_date);
            return startDate && endDate && today >= startDate && today <= endDate;
        }).slice(0, 5);

        container.innerHTML = `
            <div class="care-plans-list">
                ${activePlans.map(plan => `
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
                ${activePlans.length === 0 ? `
                    <div class="text-center text-muted py-4">
                        <i class="fas fa-calendar-times fs-1 mb-2"></i>
                        <p>Không có kế hoạch đang hoạt động</p>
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

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recentActivities = careActivities.filter(activity => {
            const activityDate = this.utils.parseDate(activity.date);
            return activityDate && activityDate >= weekAgo;
        }).length;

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
                    </div>
                </div>
            </div>
        `;
    }

    renderAnimalsByType(animals) {
        const container = document.getElementById('animalsByType');
        if (!container) return;

        const typeCount = animals.reduce((acc, animal) => {
            const typeName = animal.animal_type?.name || 'Không xác định';
            acc[typeName] = (acc[typeName] || 0) + 1;
            return acc;
        }, {});

        const typesList = Object.entries(typeCount).slice(0, 4);

        container.innerHTML = `
            <div class="text-center p-3">
                ${typesList.map(([type, count]) => `
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="text-muted">${type}</span>
                        <span class="fw-bold">${count}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderAverageAge(animals) {
        const container = document.getElementById('averageAge');
        if (!container) return;

        const avgAge = this.calculateAverageAge(animals);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-secondary">${avgAge}</div>
                <div class="text-muted">Tháng tuổi trung bình</div>
            </div>
        `;
    }

    renderRecentAnimals(animals) {
        const container = document.getElementById('recentAnimals');
        if (!container) return;

        const recentAnimals = animals
            .sort((a, b) => new Date(b.birth_date || b.created_at) - new Date(a.birth_date || a.created_at))
            .slice(0, 5);

        container.innerHTML = `
            <div class="animals-list">
                ${recentAnimals.map(animal => `
                    <div class="animal-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas ${this.getAnimalIcon(animal.animal_type?.name)} text-warning me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(animal.identification_number || 'Không có mã')}</div>
                            <small class="text-muted">
                                ${animal.breed?.name || 'Không xác định'} • 
                                ${this.getAnimalStatusLabel(animal.status)}
                            </small>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${this.formatDate(animal.birth_date)}</small>
                        </div>
                    </div>
                `).join('')}
                ${recentAnimals.length === 0 ? `
                    <p class="text-muted text-center">Không có vật nuôi</p>
                ` : ''}
            </div>
        `;
    }

    renderGenderRatio(animals) {
        const container = document.getElementById('genderRatio');
        if (!container) return;

        const maleCount = animals.filter(animal => animal.gender === 'male').length;
        const femaleCount = animals.filter(animal => animal.gender === 'female').length;
        const total = animals.length;
        const malePercent = total > 0 ? Math.round((maleCount / total) * 100) : 0;
        const femalePercent = total > 0 ? Math.round((femaleCount / total) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-success">${malePercent}%♂ / ${femalePercent}%♀</div>
                <div class="text-muted">Tỷ lệ giới tính</div>
                <div class="progress mt-2" style="height: 10px;">
                    <div class="progress-bar bg-info" style="width: ${malePercent}%"></div>
                    <div class="progress-bar bg-warning" style="width: ${femalePercent}%"></div>
                </div>
            </div>
        `;
    }

    renderBreedingAnimals(animals) {
        const container = document.getElementById('breedingAnimals');
        if (!container) return;

        const breedingCount = animals.filter(animal =>
            animal.status === 'pregnant' || animal.gender === 'female'
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-primary">${breedingCount}</div>
                <div class="text-muted">Vật nuôi sinh sản</div>
            </div>
        `;
    }

    renderExpectedBirths(animals) {
        const container = document.getElementById('expectedBirths');
        if (!container) return;

        // Giả định vật nuôi mang thai sẽ sinh trong 30 ngày tới
        const pregnantAnimals = animals.filter(animal => animal.status === 'pregnant').length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${pregnantAnimals}</div>
                <div class="text-muted">Dự kiến sinh</div>
                ${pregnantAnimals > 0 ? `
                    <div class="mt-2">
                        <small class="text-warning">
                            <i class="fas fa-clock me-1"></i>
                            Trong 30 ngày tới
                        </small>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Helper Methods
    calculateAverageAge(animals) {
        const now = new Date();
        const ages = animals
            .filter(animal => animal.birth_date)
            .map(animal => {
                const birthDate = new Date(animal.birth_date);
                const diffTime = Math.abs(now - birthDate);
                const diffMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30.44));
                return diffMonths;
            })
            .filter(age => age >= 0);

        if (ages.length === 0) return 0;

        const avgAge = ages.reduce((sum, age) => sum + age, 0) / ages.length;
        return Math.round(avgAge);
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

    getAnimalStatusColor(status) {
        const colorMap = {
            'active': '#28a745',
            'healthy': '#20c997',
            'sold': '#6c757d',
            'deceased': '#dc3545',
            'sick': '#fd7e14',
            'retired': '#6c757d',
            'pregnant': '#e83e8c',
            'newborn': '#17a2b8'
        };
        return colorMap[status] || '#6c757d';
    }

    getAnimalIcon(animalType) {
        const iconMap = {
            'cattle': 'fa-cow',
            'pig': 'fa-piggy-bank',
            'chicken': 'fa-kiwi-bird',
            'duck': 'fa-feather',
            'goat': 'fa-deer',
            'sheep': 'fa-deer',
            'horse': 'fa-horse',
            'rabbit': 'fa-paw',
            'fish': 'fa-fish'
        };
        return iconMap[animalType?.toLowerCase()] || 'fa-paw';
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

    attachCustomEvents() {
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }
    }

    getQuickActions() {
        const quickActions = [
            {
                href: '/livestock/animal/',
                icon: 'fa-plus',
                color: 'warning',
                title: 'Thêm vật nuôi',
                subtitle: 'Ghi nhận vật nuôi mới'
            },
            {
                href: '/operations/carePlan/',
                icon: 'fa-calendar-plus',
                color: 'primary',
                title: 'Tạo kế hoạch',
                subtitle: 'Lập kế hoạch chăm sóc'
            },
            {
                href: '/livestock/animal-type/',
                icon: 'fa-tags',
                color: 'info',
                title: 'Quản lý loại',
                subtitle: 'Loại vật nuôi'
            },
            {
                href: '/livestock/breed/',
                icon: 'fa-dna',
                color: 'success',
                title: 'Quản lý giống',
                subtitle: 'Giống vật nuôi'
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
}