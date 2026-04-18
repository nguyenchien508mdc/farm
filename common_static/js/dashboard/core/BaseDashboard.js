// static/js/dashboard/core/BaseDashboard.js
// --- Sau khi load các modules chung ---

export class BaseDashboard {
    constructor(config) {
        this.config = config;
        this.currentFarmId = null;
        this.eventListeners = [];
        this.components = {};
        this.isInitialized = false;
    }

    async init(root) {

        try {
            this.root = root;
            await this.loadDependencies();
            await this.setupContext();
            this.renderLayout();
            await this.loadDashboardData();

            this.isInitialized = true;
        } catch (error) {
            console.error(`Lỗi khởi tạo ${this.config.name} dashboard:`, error);
            this.showFatalError(`Không thể khởi tạo ${this.config.title}`);
        }
    }

    async loadDependencies() {
        // Import các modules chung
        const { importModules } = await import('/static/js/utils/importModules.js');

        this.importModules = async (input) => {
            const modules = Array.isArray(input)
                ? input
                : [{ path: input }]; // Nếu chỉ truyền string thì tạo object mặc định

            const results = [];
            for (const mod of modules) {
                const m = await import(mod.path);
                if (mod.assign) mod.assign(m);
                results.push(m);
            }

            return Array.isArray(input) ? results : results[0];
        };

        await importModules([
            {
                path: '/static/js/components/widgetComponent.js',
                assign: m => {
                    this.components.createInfoWidget = m.createInfoWidget;
                    this.components.createWidgetGrid = m.createWidgetGrid;
                    this.components.createChartWidget = m.createChartWidget;
                    this.components.safeFetchRaw = m.safeFetch;
                    this.components.safeFetchWithFarm = (url, extraParams = {}, ...args) => {
                        if (typeof extraParams === 'function') {
                            args.unshift(extraParams);
                            extraParams = {};
                        }
                        const fullUrl = this.createQueryString(url, extraParams);
                        return m.safeFetch(fullUrl, ...args);
                    };
                }
            },
            {
                path: '/static/js/components/charts.js',
                assign: m => {
                    this.components.renderPieChart = m.renderPieChart;
                    this.components.renderBarChart = m.renderBarChart;
                    this.components.renderLineChart = m.renderLineChart;
                    this.components.renderDoughnutChart = (canvasId, chartData, options = {}) => {
                        const config = {
                            ...options,
                            type: 'doughnut'
                        };
                        return this.components.renderPieChart(canvasId, chartData, config);
                    };
                }
            },
            {
                path: '/static/js/router.js',
                assign: m => (this.components.routeTo = m.routeTo)
            },
            {
                path: '/static/js/alerts.js',
                assign: m => (this.components.showAlert = m.showAlert)
            },
            {
                path: '/static/js/dashboard/core/DashboardUtils.js',
                assign: m => (this.utils = m.DashboardUtils)
            },
            {
                path: '/static/js/dashboard/components/LayoutTemplates.js',
                assign: m => (this.components.LayoutTemplates = m.LayoutTemplates)
            },
            {
                path: '/static/js/dashboard/components/WidgetTemplates.js',
                assign: m => (this.components.WidgetTemplates = m.WidgetTemplates)
            }
        ]);

        const apiMap = {
            farm: '/static/farm/js/api/index.js',
            crop: '/static/crop/js/api/index.js',
            livestock: '/static/livestock/js/api/index.js',
            inventory: '/static/inventory/js/api/index.js',
            operations: '/static/operations/js/api/index.js',
            sales: '/static/sales/js/api/index.js',
            analytics: '/static/analytics/js/api/index.js',
            approval: '/static/approval/js/api/index.js',
            notification: '/static/notification/js/api/index.js',
            core: '/static/core/js/api/index.js',
            field_monitoring: '/static/field_monitoring/js/api/index.js',
            harvest: '/static/harvest/js/api/index.js',
        };

        // 🔹 Nếu class con không override apiModules, thì dùng mặc định:
        if (!Array.isArray(this.apiModules) || this.apiModules.length === 0) {
            this.apiModules = Object.keys(apiMap);
        }

        this.api = {};

        for (const appName of this.apiModules) {
            const path = apiMap[appName];
            if (!path) {
                console.warn(`⚠️ Không tìm thấy API mapping cho "${appName}"`);
                continue;
            }

            try {
                const module = await this.importModules(path);
                this.api[appName] = module.default || module;
            } catch (err) {
                console.error(`❌ Lỗi khi load API "${appName}":`, err);
            }
        }
    }

    async setupContext() {
        const { getUserContext } = await import('/static/js/authHelper.js');
        const context = await getUserContext();
        this.currentFarmId = context.currentFarmId;
        this.showFarmFilter = context.isStaffOrAdmin;
        this.userContext = context;
    }

    renderLayout() {
        this.root.innerHTML = this.components.LayoutTemplates.mainLayout({
            config: this.config,
            showFarmFilter: this.showFarmFilter,
            customHeader: this.renderCustomHeader ? this.renderCustomHeader() : null,
            customSections: this.renderCustomSections ? this.renderCustomSections() : null
        });

        this.attachCommonEvents();
        if (this.attachCustomEvents) {
            this.attachCustomEvents();
        }
    }

    attachCommonEvents() {
        // Dropdown farm filter
        const dropdown = document.getElementById('farms-filter');
        const button = document.getElementById('farms-filter-btn');

        if (dropdown && button) {
            const handleClick = (e) => {
                e.preventDefault();
                const target = e.target.closest('a.dropdown-item');
                if (!target) return;

                const farmId = target.dataset.id || null;
                const farmName = target.textContent.trim();

                button.textContent = farmName;
                this.currentFarmId = farmId;
                this.refreshDashboardData();
            };

            // Event delegation cho tất cả <a> trong <ul>
            dropdown.addEventListener('click', handleClick);
            this.eventListeners.push({ element: dropdown, event: 'click', handler: handleClick });
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            const handler = () => this.refreshDashboardData();
            refreshBtn.addEventListener('click', handler);
            this.eventListeners.push({ element: refreshBtn, event: 'click', handler });
        }

        // Quick action cards hover effects (giữ nguyên)
        document.querySelectorAll('.quick-action-card').forEach(card => {
            const enterHandler = () => {
                card.style.transform = 'translateY(-2px)';
                card.style.boxShadow = '0 4px 15px rgba(0,0,0,0.15)';
            };
            const leaveHandler = () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = '';
            };

            card.addEventListener('mouseenter', enterHandler);
            card.addEventListener('mouseleave', leaveHandler);

            this.eventListeners.push(
                { element: card, event: 'mouseenter', handler: enterHandler },
                { element: card, event: 'mouseleave', handler: leaveHandler }
            );
        });
    }

    async loadDashboardData() {
        this.showLoadingState();

        try {
            const customDataLoaders = this.loadCustomData ? await this.loadCustomData() : [];
            await Promise.all([
                this.loadFarmSelector(),
                this.loadOverviewStats(),
                ...(Array.isArray(customDataLoaders) ? customDataLoaders : [])
            ]);
        } catch (error) {
            console.error(`Lỗi tải dữ liệu ${this.config.name} dashboard:`, error);
            this.showErrorMessage('Không thể tải dữ liệu dashboard. Vui lòng thử lại.');
        }
    }

    async loadFarmSelector() {
        const dropdown = document.getElementById('farms-filter');
        const button = document.getElementById('farms-filter-btn');
        if (!dropdown || !button) return;

        try {
            let farms = await this.components.safeFetchRaw('/api/farm/farms/', d => d.data);
            
            if (this.config.farmFilter) {
                const filter = this.config.farmFilter;

                if (filter.farm_type) {
                    farms = farms.filter(f => {
                        if (f.farm_type === 'mixed') {
                            return filter.farm_type === filter.farm_type;
                        }
                        return f.farm_type === filter.farm_type;
                    });
                }
            }

            dropdown.innerHTML = ''; // xóa nội dung cũ

            // Thêm "Tất cả trang trại"
            const allItem = document.createElement('li');
            allItem.innerHTML = `<a class="dropdown-item" href="#" data-id="">Tất cả trang trại</a>`;
            dropdown.appendChild(allItem);

            // Thêm các farm
            farms.forEach(farm => {
                const li = document.createElement('li');
                li.innerHTML = `<a class="dropdown-item" href="#" data-id="${farm.id}">${farm.name} - ${farm.location || 'Chưa có địa điểm'}</a>`;
                dropdown.appendChild(li);
            });

            // Cập nhật nút dropdown theo farm hiện tại
            const selectedFarm = farms.find(f => f.id === this.currentFarmId);
            button.textContent = selectedFarm ? selectedFarm.name : 'Tất cả trang trại';
        } catch (error) {
            console.error('Lỗi tải danh sách farm:', error);
            dropdown.innerHTML = `<li><a class="dropdown-item" href="#" data-id="retry">⟳ Thử lại</a></li>`;
            button.textContent = 'Lỗi tải trang trại';
        }
    }

    async loadOverviewStats() {
        const container = document.getElementById('overviewWidgets');
        if (!container) return;

        try {
            if (!this.currentFarmId) {
                container.innerHTML = this.components.LayoutTemplates.noFarmSelected(this.config);
                return;
            }

            const stats = await this.getOverviewStats();
            container.innerHTML = this.components.WidgetTemplates.overviewStatsGrid(stats);
        } catch (error) {
            console.error('Lỗi tải thống kê:', error);
            container.innerHTML = this.components.WidgetTemplates.statsError(this.currentFarmId);
        }
    }

    // Phương thức trừu tượng - cần implement trong class con
    async getOverviewStats() {
        throw new Error('Phương thức getOverviewStats cần được implement');
    }

    showLoadingState() {
        const sections = this.getLoadingSections();
        sections.forEach(({ id, text }) => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = this.components.LayoutTemplates.loadingSpinner(text);
            }
        });
    }

    getLoadingSections() {
        return [
            { id: 'overviewWidgets', text: 'Đang tải thống kê...' },
            ...(this.getCustomLoadingSections ? this.getCustomLoadingSections() : [])
        ];
    }

    async refreshDashboardData() {
        this.showLoadingState();

        try {
            const customLoaders = this.refreshCustomData ? this.refreshCustomData() : [];
            await Promise.all([
                this.loadOverviewStats(),
                ...(Array.isArray(customLoaders) ? customLoaders : [customLoaders])
            ]);
            this.showTempMessage('Dữ liệu đã được làm mới', 'success');
        } catch (error) {
            console.error('Lỗi làm mới dữ liệu:', error);
            this.showErrorMessage('Không thể làm mới dữ liệu');
        }
    }

    // Utility methods
    showErrorMessage(message) {
        this.utils.showErrorMessage(message, this.root);
    }

    showTempMessage(message, type = 'info') {
        this.components.showAlert(type, message);
    }

    showFatalError(message) {
        this.root.innerHTML = this.components.LayoutTemplates.fatalError(message);
    }

    cleanup() {
        this.eventListeners.forEach(({ element, event, handler }) => {
            if (element && element.removeEventListener) {
                element.removeEventListener(event, handler);
            }
        });
        this.eventListeners = [];
        this.currentFarmId = null;
        this.isInitialized = false;
    }

    createQueryString(url, extraParams = {}) {
        // Nếu không có page/page_size thì gán mặc định
        const params = {
            ...(this.currentFarmId ? { farm_id: this.currentFarmId } : {}),
            page: extraParams.page ?? 1,
            page_size: extraParams.page_size ?? 1000,
            ...extraParams // ⚠️ đặt sau để giữ ưu tiên cho các key khác (như search, sort,...)
        };

        // Tạo query string
        const queryString = new URLSearchParams(params).toString();
        return queryString ? `${url}?${queryString}` : url;
    }

    formatCurrency(amount) {
        return this.utils.formatCurrency(amount);
    }

    formatDate(dateString) {
        return this.utils.formatDate(dateString);
    }

    escapeHtml(unsafe) {
        return this.utils.escapeHtml(unsafe);
    }
}