// static/js/dashboard/modules/ApprovalDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class ApprovalDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.approvalRequests = [];
        this.pendingRequests = [];
        this.approvedRequests = [];
        this.rejectedRequests = [];
    }

    get apiModules() {
        return ['approval', 'farm', 'operations', 'inventory'];
    }

    async loadApprovalApi() {
        const approvalRequestApi = await this.api.approval.approvalRequest;
        this.approvalRequestApi = approvalRequestApi;
    }

    renderCustomHeader() {
        return `
            <!-- Approval Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-purple d-flex align-items-center">
                        <i class="fas fa-check-double me-2"></i>
                        <div>
                            <strong>Quản lý phê duyệt:</strong> Theo dõi và xử lý các yêu cầu phê duyệt từ tất cả phòng ban
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Approval Overview Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-pie text-purple me-2"></i>
                            Tổng Quan Phê Duyệt
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Phân Bố Theo Trạng Thái</h6>
                                        <span class="badge bg-purple">Thời gian thực</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="approvalStatusChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-xl-6">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Yêu Cầu Theo Loại</h6>
                                        <span class="badge bg-info">Phân loại</span>
                                    </div>
                                    <div class="card-body">
                                        <div id="approvalTypeChart" style="height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải biểu đồ loại...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Approval Metrics Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-tachometer-alt text-primary me-2"></i>
                            Chỉ Số Phê Duyệt
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Chờ Phê Duyệt',
            icon: 'fa-clock',
            color: 'warning',
            content: '<div id="pendingApprovals" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Đã Phê Duyệt',
            icon: 'fa-check-circle',
            color: 'success',
            content: '<div id="approvedCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Đã Từ Chối',
            icon: 'fa-times-circle',
            color: 'danger',
            content: '<div id="rejectedCount" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Phê Duyệt',
            icon: 'fa-percentage',
            color: 'info',
            content: '<div id="approvalRate" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Pending Approvals Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-hourglass-half text-warning me-2"></i>
                            Yêu Cầu Chờ Phê Duyệt
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Danh Sách Chờ Xử Lý</h6>
                                        <button class="btn btn-warning btn-sm" onclick="window.location.href='/approval/approvalrequests/'">
                                            <i class="fas fa-list me-1"></i>Xem tất cả
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="pendingRequestsList" style="min-height: 350px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải yêu cầu chờ phê duyệt...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Thống Kê Xử Lý</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="processingStats" style="min-height: 350px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thống kê...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Recent Activity Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-history text-info me-2"></i>
                            Hoạt Động Gần Đây
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Phê Duyệt Gần Đây</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentApprovals" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải phê duyệt gần đây...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Từ Chối Gần Đây</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="recentRejections" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải từ chối gần đây...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Approval Performance Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-line text-success me-2"></i>
                            Hiệu Suất Phê Duyệt
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Thời Gian Xử Lý TB',
            icon: 'fa-stopwatch',
            color: 'primary',
            content: '<div id="avgProcessingTime" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Yêu Cầu Quá Hạn',
            icon: 'fa-exclamation-triangle',
            color: 'danger',
            content: '<div id="overdueRequests" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tỷ Lệ Hoàn Thành',
            icon: 'fa-flag-checkered',
            color: 'success',
            content: '<div id="completionRate" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Approval Workflow Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-project-diagram text-secondary me-2"></i>
                            Quy Trình Phê Duyệt
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-body">
                                        <div id="approvalWorkflow" style="min-height: 200px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải quy trình phê duyệt...')}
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
            const [approvalRequests, farmMembers] = await Promise.all([
                this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data),
                this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data)
            ]);

            this.approvalRequests = approvalRequests;

            // Phân loại yêu cầu
            this.pendingRequests = approvalRequests.filter(req => req.status === 'pending');
            this.approvedRequests = approvalRequests.filter(req => req.status === 'approved');
            this.rejectedRequests = approvalRequests.filter(req => req.status === 'rejected');

            // Tính toán chỉ số
            const pendingCount = this.pendingRequests.length;
            const approvedCount = this.approvedRequests.length;
            const rejectedCount = this.rejectedRequests.length;
            const totalProcessed = approvedCount + rejectedCount;
            const approvalRate = totalProcessed > 0 ?
                Math.round((approvedCount / totalProcessed) * 100) : 0;

            const approvers = farmMembers.filter(member => member.can_approve).length;
            const urgentRequests = this.pendingRequests.filter(req =>
                this.isRequestUrgent(req)
            ).length;

            const avgProcessingTime = this.calculateAverageProcessingTime(approvalRequests);

            return [
                {
                    icon: 'fa-clock',
                    label: 'Chờ Phê Duyệt',
                    value: pendingCount,
                    color: 'warning',
                    subtitle: `${urgentRequests} yêu cầu khẩn`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-check-circle',
                    label: 'Đã Phê Duyệt',
                    value: approvedCount,
                    color: 'success',
                    subtitle: `${approvalRate}% tỷ lệ phê duyệt`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-times-circle',
                    label: 'Đã Từ Chối',
                    value: rejectedCount,
                    color: 'danger',
                    subtitle: `${rejectedCount} yêu cầu`,
                    bgColor: 'bg-danger bg-opacity-10'
                },
                {
                    icon: 'fa-users',
                    label: 'Người Phê Duyệt',
                    value: approvers,
                    color: 'primary',
                    subtitle: 'Có quyền phê duyệt',
                    bgColor: 'bg-primary bg-opacity-10'
                },
                {
                    icon: 'fa-stopwatch',
                    label: 'Thời Gian TB',
                    value: `${avgProcessingTime} ngày`,
                    color: 'info',
                    subtitle: 'Xử lý yêu cầu',
                    bgColor: 'bg-info bg-opacity-10'
                },
                {
                    icon: 'fa-chart-line',
                    label: 'Hiệu Suất',
                    value: `${this.calculateEfficiency(approvalRequests)}%`,
                    color: 'success',
                    subtitle: 'Hiệu suất xử lý',
                    bgColor: 'bg-success bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê phê duyệt:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'approvalStatusChart', text: 'Đang tải biểu đồ trạng thái...' },
            { id: 'approvalTypeChart', text: 'Đang tải biểu đồ loại...' },
            { id: 'pendingApprovals', text: 'Đang tải số lượng chờ phê duyệt...' },
            { id: 'approvedCount', text: 'Đang tải số lượng đã phê duyệt...' },
            { id: 'rejectedCount', text: 'Đang tải số lượng đã từ chối...' },
            { id: 'approvalRate', text: 'Đang tải tỷ lệ phê duyệt...' },
            { id: 'pendingRequestsList', text: 'Đang tải danh sách chờ xử lý...' },
            { id: 'processingStats', text: 'Đang tải thống kê xử lý...' },
            { id: 'recentApprovals', text: 'Đang tải phê duyệt gần đây...' },
            { id: 'recentRejections', text: 'Đang tải từ chối gần đây...' },
            { id: 'avgProcessingTime', text: 'Đang tải thời gian xử lý...' },
            { id: 'overdueRequests', text: 'Đang tải yêu cầu quá hạn...' },
            { id: 'completionRate', text: 'Đang tải tỷ lệ hoàn thành...' },
            { id: 'approvalWorkflow', text: 'Đang tải quy trình phê duyệt...' }
        ];
    }

    async loadCustomData() {
        await this.loadApprovalApi();
        return [
            this.loadApprovalAnalytics(),
            this.loadApprovalMetrics(),
            this.loadPendingRequests(),
            this.loadRecentActivity(),
            this.loadPerformanceMetrics(),
            this.loadWorkflowInfo()
        ];
    }

    async refreshCustomData() {
        return [
            this.loadApprovalAnalytics(),
            this.loadApprovalMetrics(),
            this.loadPendingRequests(),
            this.loadRecentActivity(),
            this.loadPerformanceMetrics(),
            this.loadWorkflowInfo()
        ];
    }

    async loadApprovalAnalytics() {
        try {
            const approvalRequests = await this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data);
            this.renderApprovalStatusChart(approvalRequests);
            this.renderApprovalTypeChart(approvalRequests);
        } catch (error) {
            console.error('Lỗi tải dữ liệu phân tích phê duyệt:', error);
        }
    }

    async loadApprovalMetrics() {
        try {
            const approvalRequests = await this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data);
            this.renderPendingApprovals(approvalRequests);
            this.renderApprovedCount(approvalRequests);
            this.renderRejectedCount(approvalRequests);
            this.renderApprovalRate(approvalRequests);
        } catch (error) {
            console.error('Lỗi tải chỉ số phê duyệt:', error);
        }
    }

    async loadPendingRequests() {
        try {
            const [approvalRequests, farmMembers] = await Promise.all([
                this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data),
                this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data)
            ]);

            this.renderPendingRequestsList(approvalRequests);
            this.renderProcessingStats(approvalRequests, farmMembers);
        } catch (error) {
            console.error('Lỗi tải yêu cầu chờ phê duyệt:', error);
        }
    }

    async loadRecentActivity() {
        try {
            const approvalRequests = await this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data);
            this.renderRecentApprovals(approvalRequests);
            this.renderRecentRejections(approvalRequests);
        } catch (error) {
            console.error('Lỗi tải hoạt động gần đây:', error);
        }
    }

    async loadPerformanceMetrics() {
        try {
            const approvalRequests = await this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data);
            this.renderAvgProcessingTime(approvalRequests);
            this.renderOverdueRequests(approvalRequests);
            this.renderCompletionRate(approvalRequests);
        } catch (error) {
            console.error('Lỗi tải chỉ số hiệu suất:', error);
        }
    }

    async loadWorkflowInfo() {
        try {
            const [approvalRequests, farmMembers] = await Promise.all([
                this.components.safeFetchWithFarm('/api/approval/approvalrequests/', d => d.data),
                this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data)
            ]);

            this.renderApprovalWorkflow(approvalRequests, farmMembers);
        } catch (error) {
            console.error('Lỗi tải thông tin quy trình:', error);
        }
    }

    // Render Methods
    renderApprovalStatusChart(approvalRequests) {
        const container = document.getElementById('approvalStatusChart');
        if (!container) return;

        const statusCount = approvalRequests.reduce((acc, request) => {
            acc[request.status] = (acc[request.status] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(statusCount).map(([status, count]) => ({
            label: this.getStatusLabel(status),
            value: count,
            color: this.getStatusColor(status)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="approvalStatusChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('approvalStatusChartCanvas', chartData, {
            cutout: '50%'
        });
    }

    renderApprovalTypeChart(approvalRequests) {
        const container = document.getElementById('approvalTypeChart');
        if (!container) return;

        // Phân loại yêu cầu dựa trên dữ liệu
        const typeCount = approvalRequests.reduce((acc, request) => {
            const requestType = this.determineRequestType(request);
            acc[requestType] = (acc[requestType] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(typeCount).map(([type, count]) => ({
            label: type,
            value: count,
            color: this.getRequestTypeColor(type)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="approvalTypeChartCanvas" height="300"></canvas>';

        this.components.renderDoughnutChart('approvalTypeChartCanvas', chartData);
    }

    renderPendingApprovals(approvalRequests) {
        const container = document.getElementById('pendingApprovals');
        if (!container) return;

        const pendingCount = approvalRequests.filter(req => req.status === 'pending').length;
        const urgentCount = approvalRequests.filter(req =>
            req.status === 'pending' && this.isRequestUrgent(req)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${pendingCount}</div>
                <div class="text-muted">Chờ phê duyệt</div>
                ${urgentCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            ${urgentCount} yêu cầu khẩn
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Không có yêu cầu khẩn
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderApprovedCount(approvalRequests) {
        const container = document.getElementById('approvedCount');
        if (!container) return;

        const approvedCount = approvalRequests.filter(req => req.status === 'approved').length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${approvedCount}</div>
                <div class="text-muted">Đã phê duyệt</div>
            </div>
        `;
    }

    renderRejectedCount(approvalRequests) {
        const container = document.getElementById('rejectedCount');
        if (!container) return;

        const rejectedCount = approvalRequests.filter(req => req.status === 'rejected').length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${rejectedCount}</div>
                <div class="text-muted">Đã từ chối</div>
            </div>
        `;
    }

    renderApprovalRate(approvalRequests) {
        const container = document.getElementById('approvalRate');
        if (!container) return;

        const approvedCount = approvalRequests.filter(req => req.status === 'approved').length;
        const rejectedCount = approvalRequests.filter(req => req.status === 'rejected').length;
        const totalProcessed = approvedCount + rejectedCount;
        const approvalRate = totalProcessed > 0 ?
            Math.round((approvedCount / totalProcessed) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-info">${approvalRate}%</div>
                <div class="text-muted">Tỷ lệ phê duyệt</div>
                <div class="progress mt-2" style="height: 10px;">
                    <div class="progress-bar bg-info" style="width: ${approvalRate}%"></div>
                </div>
                <small class="text-muted mt-2">${approvedCount}/${totalProcessed} yêu cầu</small>
            </div>
        `;
    }

    renderPendingRequestsList(approvalRequests) {
        const container = document.getElementById('pendingRequestsList');
        if (!container) return;

        const pendingRequests = approvalRequests
            .filter(req => req.status === 'pending')
            .sort((a, b) => new Date(a.request_date) - new Date(b.request_date))
            .slice(0, 5);

        container.innerHTML = `
            <div class="pending-requests-list">
                ${pendingRequests.map(request => `
                    <div class="request-item d-flex align-items-center mb-3 p-3 border rounded ${this.isRequestUrgent(request) ? 'border-danger' : ''}">
                        <div class="request-icon bg-${this.getRequestTypeColor(this.determineRequestType(request))} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" 
                            style="width: 50px; height: 50px;">
                            <i class="fas ${this.getRequestTypeIcon(this.determineRequestType(request))} text-${this.getRequestTypeColor(this.determineRequestType(request))}"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(request.notes || 'Yêu cầu phê duyệt')}</div>
                            <small class="text-muted">
                                ${this.formatDate(request.request_date)} • 
                                ${request.farm?.name || 'Không xác định'}
                            </small>
                            ${this.isRequestUrgent(request) ? `
                                <div class="mt-1">
                                    <span class="badge bg-danger">
                                        <i class="fas fa-exclamation-triangle me-1"></i>Khẩn
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                        <div class="text-end">
                            <button class="btn btn-success btn-sm me-1" onclick="approvalDashboard.approveRequest(${request.id})">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="approvalDashboard.rejectRequest(${request.id})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
                ${pendingRequests.length === 0 ? `
                    <div class="text-center text-muted py-4">
                        <i class="fas fa-check-circle fs-1 mb-2"></i>
                        <p>Không có yêu cầu chờ phê duyệt</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderProcessingStats(approvalRequests, farmMembers) {
        const container = document.getElementById('processingStats');
        if (!container) return;

        const approvers = farmMembers.filter(member => member.can_approve).length;
        const pendingCount = approvalRequests.filter(req => req.status === 'pending').length;
        const avgProcessingTime = this.calculateAverageProcessingTime(approvalRequests);
        const overdueCount = approvalRequests.filter(req =>
            req.status === 'pending' && this.isRequestOverdue(req)
        ).length;

        container.innerHTML = `
            <div class="text-center">
                <div class="row mb-4">
                    <div class="col-6">
                        <div class="fw-bold text-primary fs-4">${approvers}</div>
                        <small class="text-muted">Người phê duyệt</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-warning fs-4">${pendingCount}</div>
                        <small class="text-muted">Đang chờ</small>
                    </div>
                </div>

                <div class="row mb-4">
                    <div class="col-6">
                        <div class="fw-bold text-info fs-5">${avgProcessingTime} ngày</div>
                        <small class="text-muted">Thời gian TB</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-danger fs-5">${overdueCount}</div>
                        <small class="text-muted">Quá hạn</small>
                    </div>
                </div>

                <div class="mt-4">
                    <div class="small text-muted">Hiệu suất hệ thống</div>
                    <div class="progress" style="height: 8px;">
                        <div class="progress-bar bg-success" style="width: ${this.calculateEfficiency(approvalRequests)}%"></div>
                    </div>
                </div>
            </div>
        `;
    }

    renderRecentApprovals(approvalRequests) {
        const container = document.getElementById('recentApprovals');
        if (!container) return;

        const recentApprovals = approvalRequests
            .filter(req => req.status === 'approved')
            .sort((a, b) => new Date(b.approval_date || b.updated_at) - new Date(a.approval_date || a.updated_at))
            .slice(0, 3);

        container.innerHTML = `
            <div class="recent-approvals-list">
                ${recentApprovals.map(request => `
                    <div class="approval-item d-flex align-items-center mb-3 p-2 border border-success rounded">
                        <i class="fas fa-check-circle text-success me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(request.notes?.substring(0, 50) || 'Yêu cầu phê duyệt')}...</div>
                            <small class="text-muted">
                                ${this.formatDate(request.approval_date)} • 
                                ${request.approver?.username || 'Hệ thống'}
                            </small>
                        </div>
                    </div>
                `).join('')}
                ${recentApprovals.length === 0 ? `
                    <p class="text-muted text-center">Không có phê duyệt gần đây</p>
                ` : ''}
            </div>
        `;
    }

    renderRecentRejections(approvalRequests) {
        const container = document.getElementById('recentRejections');
        if (!container) return;

        const recentRejections = approvalRequests
            .filter(req => req.status === 'rejected')
            .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
            .slice(0, 3);

        container.innerHTML = `
            <div class="recent-rejections-list">
                ${recentRejections.map(request => `
                    <div class="rejection-item d-flex align-items-center mb-3 p-2 border border-danger rounded">
                        <i class="fas fa-times-circle text-danger me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(request.notes?.substring(0, 50) || 'Yêu cầu phê duyệt')}...</div>
                            <small class="text-muted">
                                ${this.formatDate(request.updated_at)} • 
                                ${request.response_notes ? 'Có lý do' : 'Không có lý do'}
                            </small>
                        </div>
                    </div>
                `).join('')}
                ${recentRejections.length === 0 ? `
                    <p class="text-muted text-center">Không có từ chối gần đây</p>
                ` : ''}
            </div>
        `;
    }

    renderAvgProcessingTime(approvalRequests) {
        const container = document.getElementById('avgProcessingTime');
        if (!container) return;

        const avgTime = this.calculateAverageProcessingTime(approvalRequests);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-primary">${avgTime}</div>
                <div class="text-muted">Ngày xử lý TB</div>
                ${avgTime <= 2 ? `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-bolt me-1"></i>
                            Xử lý nhanh
                        </small>
                    </div>
                ` : avgTime <= 5 ? `
                    <div class="mt-2">
                        <small class="text-warning">
                            <i class="fas fa-clock me-1"></i>
                            Trung bình
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-turtle me-1"></i>
                            Cần cải thiện
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderOverdueRequests(approvalRequests) {
        const container = document.getElementById('overdueRequests');
        if (!container) return;

        const overdueCount = approvalRequests.filter(req =>
            req.status === 'pending' && this.isRequestOverdue(req)
        ).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${overdueCount}</div>
                <div class="text-muted">Yêu cầu quá hạn</div>
                ${overdueCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần xử lý ngay
                        </small>
                    </div>
                ` : `
                    <div class="mt-2">
                        <small class="text-success">
                            <i class="fas fa-check me-1"></i>
                            Đúng hạn
                        </small>
                    </div>
                `}
            </div>
        `;
    }

    renderCompletionRate(approvalRequests) {
        const container = document.getElementById('completionRate');
        if (!container) return;

        const completionRate = this.calculateEfficiency(approvalRequests);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-success">${completionRate}%</div>
                <div class="text-muted">Tỷ lệ hoàn thành</div>
                <div class="progress mt-2" style="height: 10px;">
                    <div class="progress-bar bg-success" style="width: ${completionRate}%"></div>
                </div>
            </div>
        `;
    }

    renderApprovalWorkflow(approvalRequests, farmMembers) {
        const container = document.getElementById('approvalWorkflow');
        if (!container) return;

        const approvers = farmMembers.filter(member => member.can_approve);
        const workflowSteps = [
            { step: 1, name: 'Gửi yêu cầu', status: 'completed' },
            { step: 2, name: 'Xem xét', status: 'active' },
            { step: 3, name: 'Phê duyệt', status: 'pending' },
            { step: 4, name: 'Hoàn tất', status: 'pending' }
        ];

        container.innerHTML = `
            <div class="workflow-container">
                <div class="workflow-steps">
                    ${workflowSteps.map(step => `
                        <div class="workflow-step ${step.status}">
                            <div class="step-number">${step.step}</div>
                            <div class="step-name">${step.name}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="mt-4">
                    <h6 class="text-center mb-3">Người có quyền phê duyệt</h6>
                    <div class="approvers-list">
                        ${approvers.slice(0, 3).map(approver => `
                            <div class="approver-item d-flex align-items-center mb-2 p-2 border rounded">
                                <i class="fas fa-user-check text-success me-2"></i>
                                <span class="fw-semibold">${approver.user?.username || 'Không xác định'}</span>
                                <small class="text-muted ms-2">${this.getRoleLabel(approver.role)}</small>
                            </div>
                        `).join('')}
                        ${approvers.length === 0 ? `
                            <p class="text-muted text-center">Chưa có người phê duyệt</p>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // Helper Methods
    getStatusLabel(status) {
        const statusMap = {
            'pending': 'Chờ phê duyệt',
            'approved': 'Đã phê duyệt',
            'rejected': 'Đã từ chối',
            'cancelled': 'Đã hủy'
        };
        return statusMap[status] || status;
    }

    getStatusColor(status) {
        const colorMap = {
            'pending': '#ffc107',
            'approved': '#28a745',
            'rejected': '#dc3545',
            'cancelled': '#6c757d'
        };
        return colorMap[status] || '#6c757d';
    }

    determineRequestType(request) {
        // Phân loại yêu cầu dựa trên dữ liệu
        if (request.notes?.toLowerCase().includes('vật tư') || request.notes?.toLowerCase().includes('kho')) {
            return 'Vật tư';
        } else if (request.notes?.toLowerCase().includes('cây') || request.notes?.toLowerCase().includes('trồng')) {
            return 'Cây trồng';
        } else if (request.notes?.toLowerCase().includes('vật nuôi') || request.notes?.toLowerCase().includes('con')) {
            return 'Vật nuôi';
        } else if (request.notes?.toLowerCase().includes('tài chính') || request.notes?.toLowerCase().includes('tiền')) {
            return 'Tài chính';
        } else {
            return 'Khác';
        }
    }

    getRequestTypeColor(type) {
        const colorMap = {
            'Vật tư': 'info',
            'Cây trồng': 'success',
            'Vật nuôi': 'warning',
            'Tài chính': 'danger',
            'Khác': 'secondary'
        };
        return colorMap[type] || 'secondary';
    }

    getRequestTypeIcon(type) {
        const iconMap = {
            'Vật tư': 'fa-box',
            'Cây trồng': 'fa-seedling',
            'Vật nuôi': 'fa-cow',
            'Tài chính': 'fa-dollar-sign',
            'Khác': 'fa-file'
        };
        return iconMap[type] || 'fa-file';
    }

    getRoleLabel(role) {
        const roleMap = {
            'manager': 'Quản lý',
            'farmer': 'Nông dân',
            'sales': 'Nhân viên bán hàng',
            'field_supervisor': 'Giám sát đồng ruộng',
            'assistant_manager': 'Phó quản lý'
        };
        return roleMap[role] || role;
    }

    isRequestUrgent(request) {
        // Yêu cầu khẩn nếu đã quá 3 ngày
        const requestDate = new Date(request.request_date);
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        return requestDate < threeDaysAgo;
    }

    isRequestOverdue(request) {
        // Yêu cầu quá hạn nếu đã quá 7 ngày
        const requestDate = new Date(request.request_date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return requestDate < weekAgo;
    }

    calculateAverageProcessingTime(approvalRequests) {
        const processedRequests = approvalRequests.filter(req =>
            req.status === 'approved' || req.status === 'rejected'
        );

        if (processedRequests.length === 0) return 0;

        const totalDays = processedRequests.reduce((sum, req) => {
            const requestDate = new Date(req.request_date);
            const processDate = new Date(req.approval_date || req.updated_at);
            const diffTime = Math.abs(processDate - requestDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return sum + diffDays;
        }, 0);

        return Math.round(totalDays / processedRequests.length);
    }

    calculateEfficiency(approvalRequests) {
        const totalRequests = approvalRequests.length;
        const processedRequests = approvalRequests.filter(req =>
            req.status === 'approved' || req.status === 'rejected'
        ).length;

        return totalRequests > 0 ? Math.round((processedRequests / totalRequests) * 100) : 100;
    }

    // Action Methods
    async approveRequest(requestId) {
        try {
            const response = await this.approvalRequestApi.update(requestId, {
                status: 'approved',
                approval_date: new Date().toISOString().split('T')[0]
            });

            if (response && response.id) {
                this.components.showAlert('success', 'Đã phê duyệt yêu cầu thành công!');
                this.refreshDashboardData();
            }
        } catch (error) {
            console.error('Lỗi phê duyệt yêu cầu:', error);
            this.components.showAlert('error', 'Có lỗi xảy ra khi phê duyệt yêu cầu');
        }
    }

    async rejectRequest(requestId) {
        const reason = prompt('Vui lòng nhập lý do từ chối:');
        if (reason === null) return;

        try {
            const response = await this.approvalRequestApi.update(requestId, {
                status: 'rejected',
                response_notes: reason
            });

            if (response && response.id) {
                this.components.showAlert('info', 'Đã từ chối yêu cầu!');
                this.refreshDashboardData();
            }
        } catch (error) {
            console.error('Lỗi từ chối yêu cầu:', error);
            this.components.showAlert('error', 'Có lỗi xảy ra khi từ chối yêu cầu');
        }
    }

    attachCustomEvents() {
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }

        // Make instance available globally for button actions
        window.approvalDashboard = this;
    }

    getQuickActions() {
        const quickActions = [
            {
                href: '/approval/approvalrequests/',
                icon: 'fa-plus',
                color: 'purple',
                title: 'Tạo yêu cầu',
                subtitle: 'Yêu cầu phê duyệt mới'
            },
            {
                href: '/approval/approvalrequests/?status=pending',
                icon: 'fa-clock',
                color: 'warning',
                title: 'Xem chờ duyệt',
                subtitle: 'Yêu cầu đang chờ'
            },
            {
                href: '/approval/approvalrequests/?status=approved',
                icon: 'fa-check-circle',
                color: 'success',
                title: 'Đã phê duyệt',
                subtitle: 'Yêu cầu đã duyệt'
            },
            {
                href: '/farm/members/',
                icon: 'fa-user-check',
                color: 'primary',
                title: 'Quản lý người duyệt',
                subtitle: 'Phân quyền phê duyệt'
            },
            {
                href: '/approval/approvalrequests/?status=rejected',
                icon: 'fa-times-circle',
                color: 'danger',
                title: 'Đã từ chối',
                subtitle: 'Yêu cầu bị từ chối'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }
}

// Thêm CSS cho màu purple
const purpleStyle = document.createElement('style');
purpleStyle.textContent = `
    .bg-purple { background-color: #6f42c1 !important; }
    .text-purple { color: #6f42c1 !important; }
    .alert-purple { 
        background-color: rgba(111, 66, 193, 0.1); 
        border-color: rgba(111, 66, 193, 0.2); 
        color: #6f42c1; 
    }
    .workflow-steps {
        display: flex;
        justify-content: space-between;
        position: relative;
    }
    .workflow-steps::before {
        content: '';
        position: absolute;
        top: 20px;
        left: 0;
        right: 0;
        height: 2px;
        background-color: #e9ecef;
        z-index: 1;
    }
    .workflow-step {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        z-index: 2;
    }
    .step-number {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        margin-bottom: 8px;
    }
    .workflow-step.completed .step-number {
        background-color: #28a745;
        color: white;
    }
    .workflow-step.active .step-number {
        background-color: #007bff;
        color: white;
    }
    .workflow-step.pending .step-number {
        background-color: #6c757d;
        color: white;
    }
    .step-name {
        font-size: 0.875rem;
        text-align: center;
    }
`;
document.head.appendChild(purpleStyle);