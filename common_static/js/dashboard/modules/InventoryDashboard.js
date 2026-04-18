// static/js/dashboard/modules/InventoryDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class InventoryDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.inventoryItems = [];
        this.categories = [];
        this.suppliers = [];
        this.transactions = [];
        this.storages = [];
    }

    get apiModules() {
        return ['inventory'];
    }

    async loadInventoryApi() {
        const itemApi = await this.api.inventory.item;
        const categoryApi = await this.api.inventory.category;
        const supplierApi = await this.api.inventory.supplier;
        const transactionApi = await this.api.inventory.transaction;
        const storageApi = await this.api.inventory.storage;

        this.itemApi = itemApi;
        this.categoryApi = categoryApi;
        this.supplierApi = supplierApi;
        this.transactionApi = transactionApi;
        this.storageApi = storageApi;
    }

    renderCustomHeader() {
        return `
            <!-- Inventory Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-secondary d-flex align-items-center">
                        <i class="fas fa-warehouse me-2"></i>
                        <div>
                            <strong>Quản lý kho hàng:</strong> Theo dõi và quản lý toàn diện vật tư, tồn kho và nhà cung cấp
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Inventory Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-secondary me-2"></i>
                            Tổng Quan Kho Hàng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Loại</h6>
                                        <span class="badge bg-secondary">Theo danh mục</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="inventoryCategoryChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ danh mục...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Tình Trạng Tồn Kho</h6>
                                        <span class="badge bg-warning">Cảnh báo</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="inventoryStatusChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Stock Status Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-boxes-stacked text-primary me-2"></i>
                            Tình Trạng Tồn Kho
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Sắp Hết Hàng',
            icon: 'fa-exclamation-triangle',
            color: 'danger',
            content: '<div id="lowStockCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Hết Hàng',
            icon: 'fa-times-circle',
            color: 'danger',
            content: '<div id="outOfStockCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tồn Kho Cao',
            icon: 'fa-arrow-up',
            color: 'success',
            content: '<div id="overStockCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Giá Trị',
            icon: 'fa-dollar-sign',
            color: 'warning',
            content: '<div id="totalValue" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Recent Transactions Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-exchange-alt text-info me-2"></i>
                            Giao Dịch Gần Đây
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Lịch Sử Giao Dịch</h6>
                                        <button class="btn btn-info btn-sm" onclick="window.location.href='/inventory/transactions/'">
                                            <i class="fas fa-list me-1"></i>Xem tất cả
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentTransactions" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải giao dịch...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thống Kê Giao Dịch</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="transactionStats" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Suppliers & Categories Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-truck text-success me-2"></i>
                            Nhà Cung Cấp & Danh Mục
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Nhà Cung Cấp</h6>
                                        <button class="btn btn-success btn-sm" onclick="window.location.href='/inventory/suppliers/'">
                                            <i class="fas fa-plus me-1"></i>Thêm NCC
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="suppliersList" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải nhà cung cấp...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Danh Mục Vật Tư</h6>
                                        <button class="btn btn-primary btn-sm" onclick="window.location.href='/inventory/categories/'">
                                            <i class="fas fa-plus me-1"></i>Thêm DM
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="categoriesList" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải danh mục...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Storage Management Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-warehouse text-warning me-2"></i>
                            Quản Lý Kho Chứa
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Số Kho',
            icon: 'fa-warehouse',
            color: 'warning',
            content: '<div id="storageCount" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Sử Dụng',
            icon: 'fa-chart-pie',
            color: 'info',
            content: '<div id="storageUsage" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Kho Gần Đầy',
            icon: 'fa-exclamation-circle',
            color: 'danger',
            content: '<div id="fullStorageCount" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thông Tin Kho Chứa</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="storageDetails" style="min-height: 200px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thông tin kho...')}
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
            const [items, categories, suppliers, transactions, storages] = await Promise.all([
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/categories/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/suppliers/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/transactions/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/storages/', d => d.data)
            ]);

            this.inventoryItems = items;
            this.categories = categories;
            this.suppliers = suppliers;
            this.transactions = transactions;
            this.storages = storages;

            // Calculate stats
            const lowStockItems = items.filter(item =>
                (item.current_stock || 0) <= (item.min_stock_level || 0) && (item.current_stock || 0) > 0
            ).length;

            const outOfStockItems = items.filter(item =>
                (item.current_stock || 0) === 0
            ).length;

            const overStockItems = items.filter(item =>
                (item.current_stock || 0) > (item.max_stock_level || (item.min_stock_level || 0) * 3)
            ).length;

            const totalValue = items.reduce((sum, item) => {
                const unitPrice = item.unit_price || 0;
                const stock = item.current_stock || 0;
                return sum + (unitPrice * stock);
            }, 0);

            const recentTransactions = transactions.filter(trans => {
                const transDate = new Date(trans.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return transDate >= weekAgo;
            }).length;

            const activeSuppliers = suppliers.filter(supplier => supplier.is_active).length;

            return [
                {
                    icon: 'fa-boxes-stacked',
                    label: 'Tổng Vật Tư',
                    value: items.length,
                    color: 'secondary',
                    subtitle: `${categories.length} danh mục`,
                    bgColor: 'bg-secondary bg-opacity-10'
                },
                {
                    icon: 'fa-exclamation-triangle',
                    label: 'Sắp Hết',
                    value: lowStockItems,
                    color: 'danger',
                    subtitle: 'Cần nhập hàng',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-times-circle',
                    label: 'Hết Hàng',
                    value: outOfStockItems,
                    color: 'danger',
                    subtitle: 'Cần bổ sung gấp',
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-dollar-sign',
                    label: 'Tổng Giá Trị',
                    value: this.formatCurrency(totalValue),
                    color: 'warning',
                    subtitle: 'Giá trị tồn kho',
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-exchange-alt',
                    label: 'Giao Dịch',
                    value: recentTransactions,
                    color: 'info',
                    subtitle: '7 ngày gần đây',
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-truck',
                    label: 'Nhà Cung Cấp',
                    value: activeSuppliers,
                    color: 'success',
                    subtitle: `${suppliers.length} tổng số`,
                    bgColor: 'bg-success bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê kho hàng:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'inventoryCategoryChart', text: 'Đang tải biểu đồ danh mục...' },
            { id: 'inventoryStatusChart', text: 'Đang tải biểu đồ trạng thái...' },
            { id: 'lowStockCount', text: 'Đang tải số lượng sắp hết...' },
            { id: 'outOfStockCount', text: 'Đang tải số lượng hết hàng...' },
            { id: 'overStockCount', text: 'Đang tải số lượng tồn kho cao...' },
            { id: 'totalValue', text: 'Đang tải tổng giá trị...' },
            { id: 'recentTransactions', text: 'Đang tải giao dịch gần đây...' },
            { id: 'transactionStats', text: 'Đang tải thống kê giao dịch...' },
            { id: 'suppliersList', text: 'Đang tải nhà cung cấp...' },
            { id: 'categoriesList', text: 'Đang tải danh mục...' },
            { id: 'storageCount', text: 'Đang tải số lượng kho...' },
            { id: 'storageUsage', text: 'Đang tải tỷ lệ sử dụng...' },
            { id: 'fullStorageCount', text: 'Đang tải kho gần đầy...' },
            { id: 'storageDetails', text: 'Đang tải thông tin kho...' }
        ];
    }

    async loadCustomData() {
        await this.loadInventoryApi();
        return [
            this.loadInventoryAnalytics(),
            this.loadStockStatus(),
            this.loadTransactions(),
            this.loadSuppliersAndCategories(),
            this.loadStorageInfo()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadInventoryAnalytics(),
            this.loadStockStatus(),
            this.loadTransactions(),
            this.loadSuppliersAndCategories(),
            this.loadStorageInfo()
        ];
    }

    async loadInventoryAnalytics() {
        try {
            const [items, categories] = await Promise.all([
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/categories/', d => d.data)
            ]);

            this.renderInventoryCategoryChart(items, categories);
            this.renderInventoryStatusChart(items);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích kho hàng:', error);
        }
    }

    async loadStockStatus() {
        try {
            const items = await this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data);
            this.renderLowStockCount(items);
            this.renderOutOfStockCount(items);
            this.renderOverStockCount(items);
            this.renderTotalValue(items);
        } catch (error) {
            console.error('Lỗi tải dữ liệu trạng thái tồn kho:', error);
        }
    }

    async loadTransactions() {
        try {
            const transactions = await this.components.safeFetchWithFarm('/api/inventory/transactions/', d => d.data);
            this.renderRecentTransactions(transactions);
            this.renderTransactionStats(transactions);
        } catch (error) {
            console.error('Lỗi tải dữ liệu giao dịch:', error);
        }
    }

    async loadSuppliersAndCategories() {
        try {
            const [suppliers, categories] = await Promise.all([
                this.components.safeFetchWithFarm('/api/inventory/suppliers/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/categories/', d => d.data)
            ]);

            this.renderSuppliersList(suppliers);
            this.renderCategoriesList(categories);
        } catch (error) {
            console.error('Lỗi tải dữ liệu nhà cung cấp và danh mục:', error);
        }
    }

    async loadStorageInfo() {
        try {
            const [storages, items] = await Promise.all([
                this.components.safeFetchWithFarm('/api/inventory/storages/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data)
            ]);

            this.renderStorageCount(storages);
            this.renderStorageUsage(storages, items);
            this.renderFullStorageCount(storages);
            this.renderStorageDetails(storages);
        } catch (error) {
            console.error('Lỗi tải dữ liệu kho chứa:', error);
        }
    }

    // Render Methods
    renderInventoryCategoryChart(items, categories) {
        const container = document.getElementById('inventoryCategoryChart');
        if (!container) return;

        const categoryCount = items.reduce((acc, item) => {
            const categoryName = item.category?.name || 'Không phân loại';
            acc[categoryName] = (acc[categoryName] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(categoryCount).map(([category, count]) => ({
            label: category,
            value: count
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="inventoryCategoryChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('inventoryCategoryChartCanvas', chartData);
    }

    renderInventoryStatusChart(items) {
        const container = document.getElementById('inventoryStatusChart');
        if (!container) return;

        const lowStock = items.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0) && (item.current_stock || 0) > 0
        ).length;

        const outOfStock = items.filter(item =>
            (item.current_stock || 0) === 0
        ).length;

        const normalStock = items.filter(item =>
            (item.current_stock || 0) > (item.min_stock_level || 0) &&
            (item.current_stock || 0) <= (item.max_stock_level || (item.min_stock_level || 0) * 3)
        ).length;

        const overStock = items.filter(item =>
            (item.current_stock || 0) > (item.max_stock_level || (item.min_stock_level || 0) * 3)
        ).length;

        const chartData = [
            { label: 'Sắp hết', value: lowStock, color: '#fd7e14' },
            { label: 'Hết hàng', value: outOfStock, color: '#dc3545' },
            { label: 'Bình thường', value: normalStock, color: '#28a745' },
            { label: 'Tồn kho cao', value: overStock, color: '#ffc107' }
        ];

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="inventoryStatusChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('inventoryStatusChartCanvas', chartData);
    }

    renderLowStockCount(items) {
        const container = document.getElementById('lowStockCount');
        if (!container) return;

        const lowStockCount = items.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0) && (item.current_stock || 0) > 0
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${lowStockCount}</div>
                <div class="text-muted">Sắp hết hàng</div>
                ${lowStockCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần đặt hàng
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Đủ hàng
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderOutOfStockCount(items) {
        const container = document.getElementById('outOfStockCount');
        if (!container) return;

        const outOfStockCount = items.filter(item =>
            (item.current_stock || 0) === 0
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${outOfStockCount}</div>
                <div class="text-muted">Hết hàng</div>
                ${outOfStockCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-times-circle me-1"></i>
                            Cần bổ sung gấp
                        </small>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderOverStockCount(items) {
        const container = document.getElementById('overStockCount');
        if (!container) return;

        const overStockCount = items.filter(item =>
            (item.current_stock || 0) > (item.max_stock_level || (item.min_stock_level || 0) * 3)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${overStockCount}</div>
                <div class="text-muted">Tồn kho cao</div>
                ${overStockCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-warning">
                            <i class="fas fa-info-circle me-1"></i>
                            Cần xem xét
                        </small>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderTotalValue(items) {
        const container = document.getElementById('totalValue');
        if (!container) return;

        const totalValue = items.reduce((sum, item) => {
            const unitPrice = item.unit_price || 0;
            const stock = item.current_stock || 0;
            return sum + (unitPrice * stock);
        }, 0);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-warning">${this.formatCurrency(totalValue)}</div>
                <div class="text-muted">Tổng giá trị</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-boxes me-1"></i>
                        ${items.length} mặt hàng
                    </small>
                </div>
            </div>
        `;
    }

    renderRecentTransactions(transactions) {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        const recentTransactions = transactions
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        container.innerHTML = `
            <div class="transactions-list">
                ${recentTransactions.map(transaction => `
                    <div class="transaction-item d-flex align-items-center mb-3 p-2 border rounded">
                        <div class="transaction-icon bg-${transaction.transaction_type === 'in' ? 'success' : 'danger'} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" 
                            style="width: 40px; height: 40px;">
                            <i class="fas fa-${transaction.transaction_type === 'in' ? 'arrow-down' : 'arrow-up'} text-${transaction.transaction_type === 'in' ? 'success' : 'danger'}"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(transaction.item?.name || 'Không xác định')}</div>
                            <small class="text-muted">${this.formatDate(transaction.date)}</small>
                        </div>
                        <div class="text-end">
                            <div class="fw-bold text-${transaction.transaction_type === 'in' ? 'success' : 'danger'}">
                                ${transaction.quantity}
                            </div>
                            <small class="text-muted">${transaction.unit || 'cái'}</small>
                        </div>
                    </div>
                `).join('')}
                ${recentTransactions.length === 0 ? `
                    <p class="text-muted text-center">Không có giao dịch nào</p>
                ` : ''}
            </div>
        `;
    }

    renderTransactionStats(transactions) {
        const container = document.getElementById('transactionStats');
        if (!container) return;

        const today = new Date();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const recentTransactions = transactions.filter(trans => {
            const transDate = new Date(trans.date);
            return transDate >= weekAgo;
        });

        const inTransactions = recentTransactions.filter(trans => trans.transaction_type === 'in').length;
        const outTransactions = recentTransactions.filter(trans => trans.transaction_type === 'out').length;

        const totalQuantityIn = recentTransactions
            .filter(trans => trans.transaction_type === 'in')
            .reduce((sum, trans) => sum + (parseFloat(trans.quantity) || 0), 0);

        const totalQuantityOut = recentTransactions
            .filter(trans => trans.transaction_type === 'out')
            .reduce((sum, trans) => sum + (parseFloat(trans.quantity) || 0), 0);

        container.innerHTML = `
            <div class="text-center">
                <div class="row mb-4">
                    <div class="col-6">
                        <div class="fw-bold text-success fs-4">${inTransactions}</div>
                        <small class="text-muted">Nhập kho</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-danger fs-4">${outTransactions}</div>
                        <small class="text-muted">Xuất kho</small>
                    </div>
                </div>

                <div class="row mb-4">
                    <div class="col-6">
                        <div class="fw-bold text-success fs-5">+${totalQuantityIn}</div>
                        <small class="text-muted">SL nhập</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-danger fs-5">-${totalQuantityOut}</div>
                        <small class="text-muted">SL xuất</small>
                    </div>
                </div>

                <div class="mt-3">
                    <small class="text-muted">7 ngày gần đây</small>
                </div>
            </div>
        `;
    }

    renderSuppliersList(suppliers) {
        const container = document.getElementById('suppliersList');
        if (!container) return;

        const activeSuppliers = suppliers.filter(s => s.is_active).slice(0, 4);

        container.innerHTML = `
            <div class="suppliers-list">
                ${activeSuppliers.map(supplier => `
                    <div class="supplier-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-truck text-success me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(supplier.name || 'Không có tên')}</div>
                            <small class="text-muted">${supplier.contact_person || 'Chưa có người LH'}</small>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${supplier.phone || 'No phone'}</small>
                        </div>
                    </div>
                `).join('')}
                ${activeSuppliers.length === 0 ? `
                    <p class="text-muted text-center">Không có nhà cung cấp</p>
                ` : ''}
            </div>
        `;
    }

    renderCategoriesList(categories) {
        const container = document.getElementById('categoriesList');
        if (!container) return;

        const topCategories = categories.slice(0, 4);

        container.innerHTML = `
            <div class="categories-list">
                ${topCategories.map(category => `
                    <div class="category-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-folder text-primary me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(category.name || 'Không có tên')}</div>
                            <small class="text-muted">${category.description || 'Không có mô tả'}</small>
                        </div>
                    </div>
                `).join('')}
                ${topCategories.length === 0 ? `
                    <p class="text-muted text-center">Không có danh mục</p>
                ` : ''}
            </div>
        `;
    }

    renderStorageCount(storages) {
        const container = document.getElementById('storageCount');
        if (!container) return;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${storages.length}</div>
                <div class="text-muted">Tổng số kho</div>
            </div>
        `;
    }

    renderStorageUsage(storages, items) {
        const container = document.getElementById('storageUsage');
        if (!container) return;

        if (storages.length === 0) {
            container.innerHTML = `
                <div class="text-center p-3">
                    <div class="text-muted">Chưa có kho</div>
                </div>
            `;
            return;
        }

        // Tính tổng capacity và current usage
        const totalCapacity = storages.reduce((sum, storage) => sum + (parseFloat(storage.capacity) || 0), 0);
        const totalUsage = items.reduce((sum, item) => sum + (parseFloat(item.current_stock) || 0), 0);

        const usagePercentage = totalCapacity > 0 ? Math.round((totalUsage / totalCapacity) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${usagePercentage}%</div>
                <div class="text-muted">Tỷ lệ sử dụng</div>
                <div class="progress mt-2" style="height: 8px;">
                    <div class="progress-bar bg-info" style="width: ${usagePercentage}%"></div>
                </div>
                <small class="text-muted mt-2">${totalUsage}/${totalCapacity}</small>
            </div>
        `;
    }

    renderFullStorageCount(storages) {
        const container = document.getElementById('fullStorageCount');
        if (!container) return;

        // Giả định kho đầy là khi current_usage >= 90% capacity
        const fullStorages = storages.filter(storage => {
            const capacity = parseFloat(storage.capacity) || 0;
            const currentUsage = parseFloat(storage.current_usage) || 0;
            return capacity > 0 && (currentUsage / capacity) >= 0.9;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${fullStorages}</div>
                <div class="text-muted">Kho gần đầy</div>
                ${fullStorages > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-circle me-1"></i>
                            Cần mở rộng
                        </small>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderStorageDetails(storages) {
        const container = document.getElementById('storageDetails');
        if (!container) return;

        if (storages.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Chưa có thông tin kho chứa</p>';
            return;
        }

        const topStorages = storages.slice(0, 3);

        container.innerHTML = `
            <div class="storage-details">
                ${topStorages.map(storage => {
            const capacity = parseFloat(storage.capacity) || 0;
            const currentUsage = parseFloat(storage.current_usage) || 0;
            const usagePercentage = capacity > 0 ? Math.round((currentUsage / capacity) * 100) : 0;

            return `
                        <div class="storage-item mb-3 p-3 border rounded">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <div class="fw-semibold">${this.escapeHtml(storage.name || 'Không tên')}</div>
                                <span class="badge bg-${usagePercentage >= 90 ? 'danger' : usagePercentage >= 70 ? 'warning' : 'success'}">
                                    ${usagePercentage}%
                                </span>
                            </div>
                            <div class="text-muted small mb-2">${storage.location || 'Chưa có vị trí'}</div>
                            <div class="progress" style="height: 6px;">
                                <div class="progress-bar bg-${usagePercentage >= 90 ? 'danger' : usagePercentage >= 70 ? 'warning' : 'success'}" 
                                    style="width: ${usagePercentage}%"></div>
                            </div>
                            <div class="small text-muted mt-1">${currentUsage}/${capacity} ${storage.unit || 'đơn vị'}</div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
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
                href: '/inventory/items/',
                icon: 'fa-plus',
                color: 'secondary',
                title: 'Thêm vật tư',
                subtitle: 'Thêm vật tư mới'
            },
            {
                href: '/inventory/transactions/',
                icon: 'fa-exchange-alt',
                color: 'info',
                title: 'Giao dịch',
                subtitle: 'Nhập/xuất kho'
            },
            {
                href: '/inventory/suppliers/',
                icon: 'fa-truck',
                color: 'success',
                title: 'Nhà cung cấp',
                subtitle: 'Quản lý NCC'
            },
            {
                href: '/inventory/categories/',
                icon: 'fa-folder',
                color: 'primary',
                title: 'Danh mục',
                subtitle: 'Phân loại vật tư'
            },
            {
                href: '/inventory/storages/',
                icon: 'fa-warehouse',
                color: 'warning',
                title: 'Kho chứa',
                subtitle: 'Quản lý kho'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }
}