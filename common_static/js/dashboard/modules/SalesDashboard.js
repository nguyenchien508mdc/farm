// static/js/dashboard/modules/SalesDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class SalesDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.products = [];
        this.orders = [];
        this.customers = [];
        this.categories = [];
        this.vouchers = [];
        this.salesData = {};
    }

    get apiModules() {
        return ['sales'];
    }

    async loadSalesApi() {
        const productApi = await this.api.sales.product;
        const orderApi = await this.api.sales.order;
        const categoryApi = await this.api.sales.productCategory;
        const voucherApi = await this.api.sales.voucher;
        const cartApi = await this.api.sales.cart;

        this.productApi = productApi;
        this.orderApi = orderApi;
        this.categoryApi = categoryApi;
        this.voucherApi = voucherApi;
        this.cartApi = cartApi;
    }

    // Override để không sử dụng farm filter
    renderLayout() {
        this.root.innerHTML = this.components.LayoutTemplates.mainLayout({
            config: this.config,
            showFarmFilter: false, // Ẩn farm filter
            customHeader: this.renderCustomHeader ? this.renderCustomHeader() : null,
            customSections: this.renderCustomSections ? this.renderCustomSections() : null
        });

        this.attachCommonEvents();
        if (this.attachCustomEvents) {
            this.attachCustomEvents();
        }
    }

    // Override để không gọi setupContext liên quan tới farm
    async setupContext() {
        const { getUserContext } = await import('/static/js/authHelper.js');
        const context = await getUserContext();
        this.userContext = context;
        // Không set currentFarmId vì sales độc lập với farm
    }

    // Override để không thêm farm_id vào query
    createQueryString(url, extraParams = {}) {
        const params = {
            page: extraParams.page ?? 1,
            page_size: extraParams.page_size ?? 1000,
            ...extraParams
        };

        const queryString = new URLSearchParams(params).toString();
        return queryString ? `${url}?${queryString}` : url;
    }

    renderCustomHeader() {
        return `
            <!-- Sales Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-danger d-flex align-items-center">
                        <i class="fas fa-shopping-cart me-2"></i>
                        <div>
                            <strong>Quản lý bán hàng:</strong> Hệ thống bán hàng độc lập - Quản lý sản phẩm, đơn hàng và khách hàng
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Sales Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-danger me-2"></i>
                            Tổng Quan Bán Hàng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Doanh Thu Theo Tháng</h6>
                                        <span class="badge bg-danger">6 tháng gần nhất</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="revenueTrendChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ doanh thu...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Sản Phẩm</h6>
                                        <span class="badge bg-info">Theo danh mục</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="productDistributionChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ sản phẩm...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Sales Metrics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tachometer-alt text-primary me-2"></i>
                            Chỉ Số Bán Hàng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Doanh Thu Hôm Nay',
            icon: 'fa-money-bill-wave',
            color: 'success',
            content: '<div id="todayRevenue" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Đơn Hàng Mới',
            icon: 'fa-shopping-bag',
            color: 'warning',
            content: '<div id="newOrders" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Sản Phẩm Bán Chạy',
            icon: 'fa-fire',
            color: 'danger',
            content: '<div id="topProducts" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Chuyển Đổi',
            icon: 'fa-percentage',
            color: 'info',
            content: '<div id="conversionRate" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Orders Management Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-clipboard-list text-secondary me-2"></i>
                            Quản Lý Đơn Hàng
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Đơn Hàng Gần Đây</h6>
                                        <button class="btn btn-secondary btn-sm" onclick="window.location.href='/sales/orders/'">
                                            <i class="fas fa-plus me-1"></i>Tạo đơn hàng
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentOrders" style="min-height: 350px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải đơn hàng...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thống Kê Đơn Hàng</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="orderStats" style="min-height: 350px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Products & Inventory Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-boxes text-warning me-2"></i>
                            Sản Phẩm & Tồn Kho
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Sản Phẩm',
            icon: 'fa-cubes',
            color: 'warning',
            content: '<div id="totalProducts" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Sản Phẩm Sắp Hết',
            icon: 'fa-exclamation-triangle',
            color: 'danger',
            content: '<div id="lowStockProducts" style="height: 200px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Sản Phẩm Bán Chạy</h6>
                                        <button class="btn btn-warning btn-sm" onclick="window.location.href='/sales/products/'">
                                            <i class="fas fa-plus me-1"></i>Thêm sản phẩm
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="topSellingProducts" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải sản phẩm bán chạy...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Customers & Marketing Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-users text-success me-2"></i>
                            Khách Hàng & Marketing
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Khách Hàng',
            icon: 'fa-user-friends',
            color: 'success',
            content: '<div id="totalCustomers" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Voucher Đang Hoạt Động',
            icon: 'fa-ticket-alt',
            color: 'info',
            content: '<div id="activeVouchers" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Đánh Giá Trung Bình',
            icon: 'fa-star',
            color: 'warning',
            content: '<div id="averageRating" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Performance Analytics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-line text-info me-2"></i>
                            Phân Tích Hiệu Suất
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Hiệu Suất Theo Danh Mục</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="categoryPerformance" style="height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải hiệu suất...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Phân Tích Giỏ Hàng</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="cartAnalysis" style="height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải phân tích...')}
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
            const [products, orders, categories, vouchers, carts, reviews] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/products/', d => d.data),
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data),
                this.components.safeFetchRaw('/api/sales/product-categories/', d => d.data),
                this.components.safeFetchRaw('/api/sales/vouchers/', d => d.data),
                this.components.safeFetchRaw('/api/sales/carts/', d => d.data),
                this.components.safeFetchRaw('/api/sales/product-reviews/', d => d.data)
            ]);

            this.products = products;
            this.orders = orders;
            this.categories = categories;
            this.vouchers = vouchers;
            this.carts = carts;

            // Calculate sales stats
            const totalRevenue = orders.reduce((sum, order) =>
                sum + (parseFloat(order.total) || 0), 0
            );

            const today = new Date().toDateString();
            const todayOrders = orders.filter(order =>
                new Date(order.created_at).toDateString() === today
            );
            const todayRevenue = todayOrders.reduce((sum, order) =>
                sum + (parseFloat(order.total) || 0), 0
            );

            const newOrdersCount = orders.filter(order =>
                order.status === 'pending' || order.status === 'processing'
            ).length;

            const availableProducts = products.filter(product =>
                product.is_available && (product.stock || 0) > 0
            ).length;

            const lowStockProducts = products.filter(product =>
                (product.stock || 0) <= 10 && (product.stock || 0) > 0
            ).length;

            const activeVouchers = vouchers.filter(voucher =>
                voucher.is_active && new Date(voucher.end_date) > new Date()
            ).length;

            const avgRating = reviews.length > 0 ?
                (reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length).toFixed(1) : 0;

            return [
                {
                    icon: 'fa-money-bill-wave',
                    label: 'Doanh Thu Tổng',
                    value: this.formatCurrency(totalRevenue),
                    color: 'success',
                    subtitle: `${orders.length} đơn hàng`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-shopping-bag',
                    label: 'Đơn Hàng Mới',
                    value: newOrdersCount,
                    color: 'warning',
                    subtitle: 'Cần xử lý',
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-cubes',
                    label: 'Sản Phẩm',
                    value: availableProducts,
                    color: 'warning',
                    subtitle: `${lowStockProducts} sắp hết`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-user-friends',
                    label: 'Khách Hàng',
                    value: this.calculateUniqueCustomers(orders),
                    color: 'success',
                    subtitle: 'Khách hàng mua hàng',
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-ticket-alt',
                    label: 'Voucher',
                    value: activeVouchers,
                    color: 'info',
                    subtitle: 'Đang hoạt động',
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-star',
                    label: 'Đánh Giá TB',
                    value: avgRating,
                    color: 'warning',
                    subtitle: `${reviews.length} đánh giá`,
                    bgColor: 'bg-warning bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê bán hàng:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'revenueTrendChart', text: 'Đang tải biểu đồ doanh thu...' },
            { id: 'productDistributionChart', text: 'Đang tải biểu đồ sản phẩm...' },
            { id: 'todayRevenue', text: 'Đang tải doanh thu hôm nay...' },
            { id: 'newOrders', text: 'Đang tải đơn hàng mới...' },
            { id: 'topProducts', text: 'Đang tải sản phẩm bán chạy...' },
            { id: 'conversionRate', text: 'Đang tải tỷ lệ chuyển đổi...' },
            { id: 'recentOrders', text: 'Đang tải đơn hàng gần đây...' },
            { id: 'orderStats', text: 'Đang tải thống kê đơn hàng...' },
            { id: 'totalProducts', text: 'Đang tải tổng sản phẩm...' },
            { id: 'lowStockProducts', text: 'Đang tải sản phẩm sắp hết...' },
            { id: 'topSellingProducts', text: 'Đang tải sản phẩm bán chạy...' },
            { id: 'totalCustomers', text: 'Đang tải tổng khách hàng...' },
            { id: 'activeVouchers', text: 'Đang tải voucher hoạt động...' },
            { id: 'averageRating', text: 'Đang tải đánh giá trung bình...' },
            { id: 'categoryPerformance', text: 'Đang tải hiệu suất danh mục...' },
            { id: 'cartAnalysis', text: 'Đang tải phân tích giỏ hàng...' }
        ];
    }

    async loadCustomData() {
        await this.loadSalesApi();
        return [
            this.loadSalesAnalytics(),
            this.loadSalesMetrics(),
            this.loadOrdersManagement(),
            this.loadProductsInventory(),
            this.loadCustomersMarketing(),
            this.loadPerformanceAnalytics()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadSalesAnalytics(),
            this.loadSalesMetrics(),
            this.loadOrdersManagement(),
            this.loadProductsInventory(),
            this.loadCustomersMarketing(),
            this.loadPerformanceAnalytics()
        ];
    }

    async loadSalesAnalytics() {
        try {
            const [orders, products] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data),
                this.components.safeFetchRaw('/api/sales/products/', d => d.data)
            ]);

            this.renderRevenueTrendChart(orders);
            this.renderProductDistributionChart(products);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích bán hàng:', error);
        }
    }

    async loadSalesMetrics() {
        try {
            const [orders, products, carts] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data),
                this.components.safeFetchRaw('/api/sales/products/', d => d.data),
                this.components.safeFetchRaw('/api/sales/carts/', d => d.data)
            ]);

            this.renderTodayRevenue(orders);
            this.renderNewOrders(orders);
            this.renderTopProducts(products, orders);
            this.renderConversionRate(orders, carts);
        } catch (error) {
            console.error('Lỗi tải chỉ số bán hàng:', error);
        }
    }

    async loadOrdersManagement() {
        try {
            const orders = await this.components.safeFetchRaw('/api/sales/orders/', d => d.data);
            this.renderRecentOrders(orders);
            this.renderOrderStats(orders);
        } catch (error) {
            console.error('Lỗi tải quản lý đơn hàng:', error);
        }
    }

    async loadProductsInventory() {
        try {
            const [products, orders] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/products/', d => d.data),
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data)
            ]);

            this.renderTotalProducts(products);
            this.renderLowStockProducts(products);
            this.renderTopSellingProducts(products, orders);
        } catch (error) {
            console.error('Lỗi tải sản phẩm và tồn kho:', error);
        }
    }

    async loadCustomersMarketing() {
        try {
            const [orders, vouchers, reviews] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data),
                this.components.safeFetchRaw('/api/sales/vouchers/', d => d.data),
                this.components.safeFetchRaw('/api/sales/product-reviews/', d => d.data)
            ]);

            this.renderTotalCustomers(orders);
            this.renderActiveVouchers(vouchers);
            this.renderAverageRating(reviews);
        } catch (error) {
            console.error('Lỗi tải khách hàng và marketing:', error);
        }
    }

    async loadPerformanceAnalytics() {
        try {
            const [products, orders, carts] = await Promise.all([
                this.components.safeFetchRaw('/api/sales/products/', d => d.data),
                this.components.safeFetchRaw('/api/sales/orders/', d => d.data),
                this.components.safeFetchRaw('/api/sales/carts/', d => d.data)
            ]);

            this.renderCategoryPerformance(products, orders);
            this.renderCartAnalysis(carts, orders);
        } catch (error) {
            console.error('Lỗi tải phân tích hiệu suất:', error);
        }
    }

    // Render Methods
    renderRevenueTrendChart(orders) {
        const container = document.getElementById('revenueTrendChart');
        if (!container) return;

        // Nhóm doanh thu theo tháng
        const monthlyRevenue = orders.reduce((acc, order) => {
            const date = new Date(order.created_at);
            const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
            acc[monthYear] = (acc[monthYear] || 0) + (parseFloat(order.total) || 0);
            return acc;
        }, {});

        const last6Months = Object.entries(monthlyRevenue)
            .sort((a, b) => {
                const [aMonth, aYear] = a[0].split('/').map(Number);
                const [bMonth, bYear] = b[0].split('/').map(Number);
                return aYear - bYear || aMonth - bMonth;
            })
            .slice(-6);

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="revenueTrendChartCanvas" height="300"></canvas>';

        this.components.renderLineChart('revenueTrendChartCanvas',
            last6Months.map(([month, revenue]) => ({
                x: `T${month}`,
                y: revenue
            }))
        );
    }

    renderProductDistributionChart(products) {
        const container = document.getElementById('productDistributionChart');
        if (!container) return;

        const categoryCount = products.reduce((acc, product) => {
            const categoryName = product.category?.name || 'Không phân loại';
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
        container.innerHTML = '<canvas id="productDistributionChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('productDistributionChartCanvas', chartData);
    }

    renderTodayRevenue(orders) {
        const container = document.getElementById('todayRevenue');
        if (!container) return;

        const today = new Date().toDateString();
        const todayRevenue = orders
            .filter(order => new Date(order.created_at).toDateString() === today)
            .reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-3 fw-bold text-success">${this.formatCurrency(todayRevenue)}</div>
                <div class="text-muted">Doanh thu hôm nay</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-shopping-cart me-1"></i>
                        ${orders.filter(order => new Date(order.created_at).toDateString() === today).length} đơn
                    </small>
                </div>
            </div>
        `;
    }

    renderNewOrders(orders) {
        const container = document.getElementById('newOrders');
        if (!container) return;

        const newOrders = orders.filter(order =>
            order.status === 'pending' || order.status === 'processing'
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${newOrders}</div>
                <div class="text-muted">Đơn hàng mới</div>
                ${newOrders > 0 ? `
                    <div class="mt-2">
                        <small class="text-warning">
                            <i class="fas fa-clock me-1"></i>
                            Cần xử lý
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Đã xử lý hết
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderTopProducts(products, orders) {
        const container = document.getElementById('topProducts');
        if (!container) return;

        // Tính số lượng bán của từng sản phẩm
        const productSales = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                productSales[item.product_id] = (productSales[item.product_id] || 0) + (item.quantity || 0);
            });
        });

        const topProduct = Object.entries(productSales)
            .sort(([, a], [, b]) => b - a)[0];

        const topProductName = topProduct ?
            products.find(p => p.id == topProduct[0])?.name || 'Không xác định' : 'Chưa có';

        const topProductSales = topProduct ? topProduct[1] : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${topProductSales}</div>
                <div class="text-muted">Số lượng bán</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-crown me-1"></i>
                        ${this.escapeHtml(topProductName.substring(0, 20))}...
                    </small>
                </div>
            </div>
        `;
    }

    renderConversionRate(orders, carts) {
        const container = document.getElementById('conversionRate');
        if (!container) return;

        const completedOrders = orders.filter(order =>
            order.status === 'completed' || order.status === 'delivered'
        ).length;

        const conversionRate = carts.length > 0 ?
            Math.round((completedOrders / carts.length) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${conversionRate}%</div>
                <div class="text-muted">Tỷ lệ chuyển đổi</div>
                <div class="progress mt-2" style="height: 8px;">
                    <div class="progress-bar bg-info" style="width: ${conversionRate}%"></div>
                </div>
                <small class="text-muted mt-2">${completedOrders}/${carts.length} giỏ hàng</small>
            </div>
        `;
    }

    renderRecentOrders(orders) {
        const container = document.getElementById('recentOrders');
        if (!container) return;

        const recentOrders = orders
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5);

        container.innerHTML = `
            <div class="orders-list">
                ${recentOrders.map(order => `
                    <div class="order-item d-flex align-items-center mb-3 p-3 border rounded">
                        <div class="order-icon bg-${this.getOrderStatusColor(order.status)} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" 
                            style="width: 50px; height: 50px;">
                            <i class="fas fa-shopping-bag text-${this.getOrderStatusColor(order.status)}"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">Đơn hàng #${order.id}</div>
                            <small class="text-muted">
                                ${this.formatDate(order.created_at)} • 
                                ${this.formatCurrency(order.total)}
                            </small>
                            <div class="mt-1">
                                <span class="badge bg-${this.getOrderStatusColor(order.status)}">
                                    ${this.getOrderStatusLabel(order.status)}
                                </span>
                            </div>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${order.customer?.first_name || 'Khách'} ${order.customer?.last_name || ''}</small>
                        </div>
                    </div>
                `).join('')}
                ${recentOrders.length === 0 ? `
                    <div class="text-center text-muted py-4">
                        <i class="fas fa-shopping-cart fs-1 mb-2"></i>
                        <p>Không có đơn hàng nào</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderOrderStats(orders) {
        const container = document.getElementById('orderStats');
        if (!container) return;

        const statusCount = orders.reduce((acc, order) => {
            acc[order.status] = (acc[order.status] || 0) + 1;
            return acc;
        }, {});

        const totalRevenue = orders.reduce((sum, order) =>
            sum + (parseFloat(order.total) || 0), 0
        );

        const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

        container.innerHTML = `
            <div class="text-center">
                <div class="mb-4">
                    <div class="fw-bold text-success fs-4">${this.formatCurrency(totalRevenue)}</div>
                    <small class="text-muted">Tổng doanh thu</small>
                </div>

                <div class="mb-4">
                    <div class="fw-bold text-primary fs-4">${this.formatCurrency(avgOrderValue)}</div>
                    <small class="text-muted">Giá trị đơn TB</small>
                </div>

                <div class="order-status-stats">
                    ${Object.entries(statusCount).map(([status, count]) => `
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="text-muted">${this.getOrderStatusLabel(status)}</span>
                            <span class="fw-bold text-${this.getOrderStatusColor(status)}">${count}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderTotalProducts(products) {
        const container = document.getElementById('totalProducts');
        if (!container) return;

        const availableProducts = products.filter(product =>
            product.is_available && (product.stock || 0) > 0
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${availableProducts}</div>
                <div class="text-muted">Sản phẩm có sẵn</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-cubes me-1"></i>
                        ${products.length} tổng số
                    </small>
                </div>
            </div>
        `;
    }

    renderLowStockProducts(products) {
        const container = document.getElementById('lowStockProducts');
        if (!container) return;

        const lowStockProducts = products.filter(product =>
            (product.stock || 0) <= 10 && (product.stock || 0) > 0
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${lowStockProducts}</div>
                <div class="text-muted">Sản phẩm sắp hết</div>
                ${lowStockProducts > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần nhập hàng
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

    renderTopSellingProducts(products, orders) {
        const container = document.getElementById('topSellingProducts');
        if (!container) return;

        // Tính số lượng bán của từng sản phẩm
        const productSales = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                productSales[item.product_id] = (productSales[item.product_id] || 0) + (item.quantity || 0);
            });
        });

        const topProducts = Object.entries(productSales)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([productId, sales]) => {
                const product = products.find(p => p.id == productId);
                return { product, sales };
            });

        container.innerHTML = `
            <div class="top-products-list">
                ${topProducts.map(({ product, sales }) => `
                    <div class="product-item d-flex align-items-center mb-3 p-2 border rounded">
                        ${product?.image_url ? `
                            <img src="${product.image_url}" alt="${product.name}" 
                                class="rounded me-3" style="width: 40px; height: 40px; object-fit: cover;">
                        ` : `
                            <div class="bg-warning bg-opacity-10 rounded d-flex align-items-center justify-content-center me-3" 
                                style="width: 40px; height: 40px;">
                                <i class="fas fa-cube text-warning"></i>
                            </div>
                        `}
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(product?.name || 'Không xác định')}</div>
                            <small class="text-muted">${this.formatCurrency(product?.price || 0)}</small>
                        </div>
                        <div class="text-end">
                            <div class="fw-bold text-success">${sales}</div>
                            <small class="text-muted">đã bán</small>
                        </div>
                    </div>
                `).join('')}
                ${topProducts.length === 0 ? `
                    <p class="text-muted text-center">Chưa có sản phẩm bán chạy</p>
                ` : ''}
            </div>
        `;
    }

    renderTotalCustomers(orders) {
        const container = document.getElementById('totalCustomers');
        if (!container) return;

        const uniqueCustomers = this.calculateUniqueCustomers(orders);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${uniqueCustomers}</div>
                <div class="text-muted">Khách hàng</div>
            </div>
        `;
    }

    renderActiveVouchers(vouchers) {
        const container = document.getElementById('activeVouchers');
        if (!container) return;

        const activeVouchers = vouchers.filter(voucher =>
            voucher.is_active && new Date(voucher.end_date) > new Date()
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${activeVouchers}</div>
                <div class="text-muted">Voucher hoạt động</div>
            </div>
        `;
    }

    renderAverageRating(reviews) {
        const container = document.getElementById('averageRating');
        if (!container) return;

        const avgRating = reviews.length > 0 ?
            (reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length).toFixed(1) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${avgRating}</div>
                <div class="text-muted">★ Đánh giá TB</div>
                <div class="mt-2">
                    <small class="text-info">
                        <i class="fas fa-comment me-1"></i>
                        ${reviews.length} đánh giá
                    </small>
                </div>
            </div>
        `;
    }

    renderCategoryPerformance(products, orders) {
        const container = document.getElementById('categoryPerformance');
        if (!container) return;

        // Tính doanh thu theo danh mục
        const categoryRevenue = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                const product = products.find(p => p.id == item.product_id);
                if (product?.category) {
                    const categoryName = product.category.name;
                    categoryRevenue[categoryName] = (categoryRevenue[categoryName] || 0) + (item.price * item.quantity);
                }
            });
        });

        const topCategories = Object.entries(categoryRevenue)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 4);

        container.innerHTML = `
            <div class="category-performance">
                ${topCategories.map(([category, revenue]) => `
                    <div class="category-item d-flex justify-content-between align-items-center mb-3 p-2 border rounded">
                        <span class="text-muted">${category}</span>
                        <span class="fw-bold text-success">${this.formatCurrency(revenue)}</span>
                    </div>
                `).join('')}
                ${topCategories.length === 0 ? `
                    <p class="text-muted text-center">Chưa có dữ liệu</p>
                ` : ''}
            </div>
        `;
    }

    renderCartAnalysis(carts, orders) {
        const container = document.getElementById('cartAnalysis');
        if (!container) return;

        const abandonedCarts = carts.filter(cart => {
            const cartDate = new Date(cart.updated_at || cart.created_at);
            const daysSinceUpdate = (new Date() - cartDate) / (1000 * 60 * 60 * 24);
            return daysSinceUpdate > 1 && !orders.some(order => order.cart_id === cart.id);
        }).length;

        const avgCartValue = carts.length > 0 ?
            carts.reduce((sum, cart) => {
                const cartTotal = cart.items?.reduce((itemSum, item) =>
                    itemSum + (item.price * item.quantity), 0) || 0;
                return sum + cartTotal;
            }, 0) / carts.length : 0;

        container.innerHTML = `
            <div class="text-center">
                <div class="mb-4">
                    <div class="fw-bold text-danger fs-4">${abandonedCarts}</div>
                    <small class="text-muted">Giỏ hàng bỏ qua</small>
                </div>

                <div class="mb-4">
                    <div class="fw-bold text-primary fs-4">${this.formatCurrency(avgCartValue)}</div>
                    <small class="text-muted">Giá trị giỏ TB</small>
                </div>

                <div class="mt-3">
                    <small class="text-muted">${carts.length} giỏ hàng tổng</small>
                </div>
            </div>
        `;
    }

    // Helper Methods
    calculateUniqueCustomers(orders) {
        const customerIds = new Set();
        orders.forEach(order => {
            if (order.customer_id) {
                customerIds.add(order.customer_id);
            }
        });
        return customerIds.size;
    }

    getOrderStatusLabel(status) {
        const statusMap = {
            'pending': 'Chờ xử lý',
            'processing': 'Đang xử lý',
            'completed': 'Hoàn thành',
            'cancelled': 'Đã hủy',
            'refunded': 'Đã hoàn tiền'
        };
        return statusMap[status] || status;
    }

    getOrderStatusColor(status) {
        const colorMap = {
            'pending': 'warning',
            'processing': 'info',
            'completed': 'success',
            'cancelled': 'danger',
            'refunded': 'secondary'
        };
        return colorMap[status] || 'secondary';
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
                href: '/sales/products/',
                icon: 'fa-plus',
                color: 'warning',
                title: 'Thêm sản phẩm',
                subtitle: 'Thêm sản phẩm mới'
            },
            {
                href: '/sales/orders/',
                icon: 'fa-shopping-bag',
                color: 'secondary',
                title: 'Tạo đơn hàng',
                subtitle: 'Đơn hàng mới'
            },
            {
                href: '/sales/vouchers/',
                icon: 'fa-ticket-alt',
                color: 'info',
                title: 'Quản lý voucher',
                subtitle: 'Khuyến mãi'
            },
            {
                href: '/sales/product-categories/',
                icon: 'fa-tags',
                color: 'primary',
                title: 'Danh mục',
                subtitle: 'Phân loại sản phẩm'
            },
            {
                href: '/sales/carts/',
                icon: 'fa-shopping-cart',
                color: 'success',
                title: 'Giỏ hàng',
                subtitle: 'Quản lý giỏ hàng'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }
}