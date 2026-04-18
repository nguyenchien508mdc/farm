// static/js/dashboard/modules/FarmDashboard.js
import { importModules } from '/static/js/utils/importModules.js';
let BaseDashboard = null;
await importModules([
    {
        path: '/static/js/dashboard/core/BaseDashboard.js',
        assign: m => (BaseDashboard = m.BaseDashboard)
    }
]);
export class FarmDashboard extends BaseDashboard {
    constructor(config) {
        super(config);
        this.farmMembers = [];
        this.farmDocuments = [];
        this.currentFarm = null;
    }

    get apiModules() {
        return ['farm',];
    }

    async loadFarmApi() {
        const farmApi = await this.api.farm.farm;
        const documentApi = await this.api.farm.document;
        const membershipApi = await this.api.farm.membership;
        this.farmApi = farmApi;
        this.documentApi = documentApi;
        this.membershipApi = membershipApi;
    }

    renderCustomHeader() {
        return `
            <!-- Farm Management Header -->
            <div class="row mb-3">
                <div class="col-12">
                    <div class="alert alert-primary d-flex align-items-center">
                        <i class="fas fa-tractor me-2"></i>
                        <div>
                            <strong>Quản lý trang trại:</strong> Theo dõi và quản lý toàn diện thông tin trang trại và thành viên
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCustomSections() {
        return `
            <!-- Farm Information Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-info-circle text-primary me-2"></i>
                            Thông Tin Trang Trại
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Chi Tiết Trang Trại</h6>
                                        <button class="btn btn-primary btn-sm" id="editFarmBtn">
                                            <i class="fas fa-edit me-1"></i>Chỉnh sửa
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="farmDetails" style="min-height: 200px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải thông tin trang trại...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="card-title mb-0">Tình Trạng Hoạt Động</h6>
                                    </div>
                                    <div class="card-body">
                                        <div id="farmStatus" style="min-height: 200px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải trạng thái...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Team Members Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-users text-success me-2"></i>
                            Thành Viên Trang Trại
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-xl-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Phân Bố Vai Trò',
            icon: 'fa-user-tag',
            color: 'success',
            content: '<div id="roleDistributionChart" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-xl-6">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Thành Viên Mới',
            icon: 'fa-user-plus',
            color: 'info',
            content: '<div id="recentMembers" style="height: 250px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Danh Sách Thành Viên</h6>
                                        <button class="btn btn-success btn-sm" onclick="window.location.href='/farm/members/'">
                                            <i class="fas fa-plus me-1"></i>Thêm thành viên
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="membersList" style="min-height: 300px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải danh sách thành viên...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Documents Section -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-file-alt text-warning me-2"></i>
                            Tài Liệu & Giấy Tờ
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tổng Số Tài Liệu',
            icon: 'fa-folder',
            color: 'warning',
            content: '<div id="documentsCount" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Sắp Hết Hạn',
            icon: 'fa-clock',
            color: 'danger',
            content: '<div id="expiringDocuments" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-4">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Loại Tài Liệu',
            icon: 'fa-tags',
            color: 'info',
            content: '<div id="documentTypes" style="height: 150px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                        <div class="row mt-4">
                            <div class="col-12">
                                <div class="card">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="card-title mb-0">Tài Liệu Quan Trọng</h6>
                                        <button class="btn btn-warning btn-sm" onclick="window.location.href='/farm/documents/'">
                                            <i class="fas fa-upload me-1"></i>Tải lên tài liệu
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="importantDocuments" style="min-height: 250px;">
                                            ${this.components.LayoutTemplates.loadingSpinner('Đang tải tài liệu...')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Farm Activities Summary -->
            <section class="dashboard-section mb-4">
                <div class="card shadow-sm border-0">
                    <div class="card-header bg-white py-3 border-bottom">
                        <h5 class="card-title mb-0 fw-bold">
                            <i class="fas fa-chart-bar text-info me-2"></i>
                            Tổng Quan Hoạt Động
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Cây Trồng',
            icon: 'fa-seedling',
            color: 'success',
            content: '<div id="cropsSummary" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Vật Nuôi',
            icon: 'fa-cow',
            color: 'warning',
            content: '<div id="animalsSummary" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Công Việc',
            icon: 'fa-tasks',
            color: 'primary',
            content: '<div id="tasksSummary" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                            <div class="col-md-3">
                                ${this.components.WidgetTemplates.dataCard({
            title: 'Tồn Kho',
            icon: 'fa-warehouse',
            color: 'secondary',
            content: '<div id="inventorySummary" style="height: 120px;">Đang tải...</div>'
        })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    renderEditFarmModal() {
        return `
            <div class="modal fade" id="editFarmModal" tabindex="-1" aria-labelledby="editFarmModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="editFarmModalLabel">
                                <i class="fas fa-edit me-2"></i>Chỉnh sửa Thông Tin Trang Trại
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="editFarmForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label for="farmName" class="form-label">Tên trang trại <span class="text-danger">*</span></label>
                                            <input type="text" class="form-control" id="farmName" name="name" required>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label for="farmType" class="form-label">Loại hình trang trại</label>
                                            <select class="form-select" id="farmType" name="farm_type">
                                                <option value="plant">Trồng trọt</option>
                                                <option value="livestock">Chăn nuôi</option>
                                                <option value="mixed">Hỗn hợp</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label for="farmLocation" class="form-label">Địa điểm</label>
                                            <input type="text" class="form-control" id="farmLocation" name="location">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label for="farmArea" class="form-label">Diện tích (ha)</label>
                                            <input type="number" class="form-control" id="farmArea" name="area" step="0.01" min="0">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label for="establishedDate" class="form-label">Ngày thành lập</label>
                                            <input type="date" class="form-control" id="establishedDate" name="established_date">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">Trạng thái</label>
                                            <div class="form-check form-switch mt-2">
                                                <input class="form-check-input" type="checkbox" id="farmActive" name="is_active" checked>
                                                <label class="form-check-label" for="farmActive">Đang hoạt động</label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label for="farmDescription" class="form-label">Mô tả</label>
                                    <textarea class="form-control" id="farmDescription" name="description" rows="4" placeholder="Mô tả về trang trại..."></textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                            <button type="button" class="btn btn-primary" id="saveFarmChanges">
                                <i class="fas fa-save me-1"></i>Lưu thay đổi
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async getOverviewStats() {
        try {
            const [
                farmMembers, farmDocuments, crops, animals,
                tasks, inventory, farmDetails
            ] = await Promise.all([
                this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data),
                this.components.safeFetchWithFarm('/api/farm/farm-documents/', d => d.data),
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data),
                this.components.safeFetchRaw('/api/farm/farms/', d => d.data?.[0] || {})
            ]);

            this.farmMembers = farmMembers;
            this.farmDocuments = farmDocuments;

            // Calculate stats
            const activeMembers = farmMembers.filter(member => member.is_active).length;
            const expiringDocuments = farmDocuments.filter(doc => {
                if (!doc.expiry_date) return false;
                const expiryDate = new Date(doc.expiry_date);
                const nextMonth = new Date();
                nextMonth.setMonth(nextMonth.getMonth() + 1);
                return expiryDate <= nextMonth;
            }).length;

            const completedTasks = tasks.filter(task =>
                task.status === 'completed' || task.status === 'done'
            ).length;

            const lowStockItems = inventory.filter(item =>
                (item.current_stock || 0) <= (item.min_stock_level || 0)
            ).length;

            return [
                {
                    icon: 'fa-users',
                    label: 'Thành viên',
                    value: activeMembers,
                    color: 'success',
                    subtitle: `${farmMembers.length} tổng thành viên`,
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-file-contract',
                    label: 'Tài liệu',
                    value: farmDocuments.length,
                    color: 'warning',
                    subtitle: `${expiringDocuments} sắp hết hạn`,
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-seedling',
                    label: 'Cây trồng',
                    value: crops.length,
                    color: 'success',
                    subtitle: 'Tổng số cây trồng',
                    bgColor: 'bg-success bg-opacity-10'
                },
                {
                    icon: 'fa-cow',
                    label: 'Vật nuôi',
                    value: animals.length,
                    color: 'warning',
                    subtitle: 'Tổng số vật nuôi',
                    bgColor: 'bg-warning bg-opacity-10'
                },
                {
                    icon: 'fa-tasks',
                    label: 'Công việc',
                    value: tasks.length,
                    color: 'primary',
                    subtitle: `${completedTasks} đã hoàn thành`,
                    bgColor: 'bg-primary bg-opacity-10'
                },
                {
                    icon: 'fa-boxes-stacked',
                    label: 'Vật tư',
                    value: inventory.length,
                    color: 'secondary',
                    subtitle: `${lowStockItems} sắp hết`,
                    bgColor: 'bg-secondary bg-opacity-10'
                }
            ];
        } catch (error) {
            console.error('Lỗi tải thống kê trang trại:', error);
            throw error;
        }
    }

    getCustomLoadingSections() {
        return [
            { id: 'farmDetails', text: 'Đang tải thông tin trang trại...' },
            { id: 'farmStatus', text: 'Đang tải trạng thái...' },
            { id: 'roleDistributionChart', text: 'Đang tải phân bố vai trò...' },
            { id: 'recentMembers', text: 'Đang tải thành viên...' },
            { id: 'membersList', text: 'Đang tải danh sách thành viên...' },
            { id: 'documentsCount', text: 'Đang tải số lượng tài liệu...' },
            { id: 'expiringDocuments', text: 'Đang tải tài liệu sắp hết hạn...' },
            { id: 'documentTypes', text: 'Đang tải loại tài liệu...' },
            { id: 'importantDocuments', text: 'Đang tải tài liệu quan trọng...' },
            { id: 'cropsSummary', text: 'Đang tải thống kê cây trồng...' },
            { id: 'animalsSummary', text: 'Đang tải thống kê vật nuôi...' },
            { id: 'tasksSummary', text: 'Đang tải thống kê công việc...' },
            { id: 'inventorySummary', text: 'Đang tải thống kê tồn kho...' }
        ];
    }

    async loadCustomData() {
        await this.loadFarmApi();
        document.body.insertAdjacentHTML('beforeend', this.renderEditFarmModal());
        document.getElementById('saveFarmChanges')?.addEventListener('click', () => this.saveFarmChanges());
        return [
            this.loadFarmDetails(),
            this.loadTeamMembers(),
            this.loadDocuments(),
            this.loadActivitiesSummary()
        ];
    }

    attachCustomEvents() {
        // Gắn sự kiện cho nút chỉnh sửa
        const editFarmBtn = document.getElementById('editFarmBtn');
        if (editFarmBtn) {
            editFarmBtn.addEventListener('click', () => this.openEditFarmModal());
        }

        // Quick actions
        const quickActionsContainer = document.getElementById('quickActions');
        if (quickActionsContainer) {
            quickActionsContainer.innerHTML = this.getQuickActions();
        }
    }

    async openEditFarmModal() {
        if (!this.currentFarmId) {
            this.components.showAlert('error', 'Không thể tải thông tin trang trại');
            return;
        }

        const currentFarm = await this.farmApi.getById(this.currentFarmId);

        // Điền dữ liệu vào form
        document.getElementById('farmName').value = currentFarm.name || '';
        document.getElementById('farmType').value = currentFarm.farm_type || 'plant';
        document.getElementById('farmLocation').value = currentFarm.location || '';
        document.getElementById('farmArea').value = currentFarm.area || '';
        document.getElementById('establishedDate').value = currentFarm.established_date
            ? new Date(currentFarm.established_date).toISOString().split('T')[0]
            : '';
        document.getElementById('farmDescription').value = currentFarm.description || '';
        document.getElementById('farmActive').checked = currentFarm.is_active !== false;

        // Hiển thị modal
        const modal = new bootstrap.Modal(document.getElementById('editFarmModal'));
        modal.show();
    }

    async saveFarmChanges() {
        const form = document.getElementById('editFarmForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);
        const farmData = {
            name: formData.get('name'),
            farm_type: formData.get('farm_type'),
            location: formData.get('location'),
            area: formData.get('area') ? parseFloat(formData.get('area')) : null,
            established_date: formData.get('established_date') || null,
            description: formData.get('description') || '',
            is_active: document.getElementById('farmActive').checked
        };

        try {
            const saveButton = document.getElementById('saveFarmChanges');
            const originalText = saveButton.innerHTML;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Đang lưu...';
            saveButton.disabled = true;

            // Gửi request cập nhật
            const response = await this.farmApi.update(this.currentFarmId, farmData);

            if (response && response.id) {
                // Cập nhật dữ liệu local
                this.currentFarm = { ...this.currentFarm, ...farmData };

                // Cập nhật giao diện
                this.renderFarmDetails(this.currentFarm);

                // Đóng modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('editFarmModal'));
                modal.hide();

                this.components.showAlert('success', 'Cập nhật thông tin trang trại thành công!');
            } else {
                throw new Error('Cập nhật thất bại');
            }

        } catch (error) {
            console.error('Lỗi cập nhật trang trại:', error);
            this.components.showAlert('error', 'Có lỗi xảy ra khi cập nhật thông tin trang trại');
        } finally {
            const saveButton = document.getElementById('saveFarmChanges');
            saveButton.innerHTML = '<i class="fas fa-save me-1"></i>Lưu thay đổi';
            saveButton.disabled = false;
        }
    }

    async loadFarmDetails() {
        try {
            const farmMembers = await this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data);

            this.currentFarm = await this.farmApi.getById(this.currentFarmId);
            this.renderFarmDetails(this.currentFarm);
            this.renderFarmStatus(this.currentFarm, farmMembers);
        } catch (error) {
            console.error('Lỗi tải chi tiết trang trại:', error);
        }
    }

    async loadTeamMembers() {
        try {
            const farmMembers = await this.components.safeFetchWithFarm('/api/farm/farm-memberships/', d => d.data);
            this.renderRoleDistributionChart(farmMembers);
            this.renderRecentMembers(farmMembers);
            this.renderMembersList(farmMembers);
        } catch (error) {
            console.error('Lỗi tải dữ liệu thành viên:', error);
        }
    }

    async loadDocuments() {
        try {
            const farmDocuments = await this.components.safeFetchWithFarm('/api/farm/farm-documents/', d => d.data);
            this.renderDocumentsCount(farmDocuments);
            this.renderExpiringDocuments(farmDocuments);
            this.renderDocumentTypes(farmDocuments);
            this.renderImportantDocuments(farmDocuments);
        } catch (error) {
            console.error('Lỗi tải dữ liệu tài liệu:', error);
        }
    }

    async loadActivitiesSummary() {
        try {
            const [crops, animals, tasks, inventory] = await Promise.all([
                this.components.safeFetchWithFarm('/api/crop/crops/', d => d.data),
                this.components.safeFetchWithFarm('/api/livestock/animals/', d => d.data),
                this.components.safeFetchWithFarm('/api/operations/tasks/', d => d.data),
                this.components.safeFetchWithFarm('/api/inventory/items/', d => d.data)
            ]);

            this.renderCropsSummary(crops);
            this.renderAnimalsSummary(animals);
            this.renderTasksSummary(tasks);
            this.renderInventorySummary(inventory);
        } catch (error) {
            console.error('Lỗi tải tổng quan hoạt động:', error);
        }
    }

    // Render Methods
    renderFarmDetails(farm) {
        const container = document.getElementById('farmDetails');
        if (!container) return;

        container.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Tên trang trại:</label>
                        <div class="fs-6">${this.escapeHtml(farm.name || 'Chưa có tên')}</div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Địa điểm:</label>
                        <div class="fs-6">${this.escapeHtml(farm.location || 'Chưa có địa điểm')}</div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Loại hình:</label>
                        <div class="fs-6">${this.getFarmTypeLabel(farm.farm_type)}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Diện tích:</label>
                        <div class="fs-6">${farm.area ? `${farm.area} ha` : 'Chưa có thông tin'}</div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Ngày thành lập:</label>
                        <div class="fs-6">${this.formatDate(farm.established_date) || 'Chưa có thông tin'}</div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Trạng thái:</label>
                        <div class="fs-6">
                            <span class="badge bg-${farm.is_active ? 'success' : 'secondary'}">
                                ${farm.is_active ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            ${farm.description ? `
                <div class="row mt-3">
                    <div class="col-12">
                        <label class="form-label fw-semibold">Mô tả:</label>
                        <div class="fs-6 text-muted">${this.escapeHtml(farm.description)}</div>
                    </div>
                </div>
            ` : ''}
        `;
    }

    renderFarmStatus(farm, members) {
        const container = document.getElementById('farmStatus');
        if (!container) return;

        const activeMembers = members.filter(m => m.is_active).length;
        const canApproveMembers = members.filter(m => m.can_approve).length;

        container.innerHTML = `
            <div class="text-center">
                <div class="mb-4">
                    <div class="fs-2 fw-bold text-${farm.is_active ? 'success' : 'secondary'}">
                        <i class="fas fa-${farm.is_active ? 'check-circle' : 'pause-circle'}"></i>
                    </div>
                    <div class="text-muted">${farm.is_active ? 'Đang hoạt động' : 'Ngừng hoạt động'}</div>
                </div>
                
                <div class="row text-center">
                    <div class="col-6">
                        <div class="fw-bold text-success">${activeMembers}</div>
                        <small class="text-muted">Thành viên</small>
                    </div>
                    <div class="col-6">
                        <div class="fw-bold text-primary">${canApproveMembers}</div>
                        <small class="text-muted">Có quyền phê duyệt</small>
                    </div>
                </div>
            </div>
        `;
    }

    renderRoleDistributionChart(members) {
        const container = document.getElementById('roleDistributionChart');
        if (!container) return;

        const roleCount = members.reduce((acc, member) => {
            acc[member.role] = (acc[member.role] || 0) + 1;
            return acc;
        }, {});

        const chartData = Object.entries(roleCount).map(([role, count]) => ({
            label: this.getRoleLabel(role),
            value: count,
            color: this.getRoleColor(role)
        }));

        if (container.querySelector('canvas')) {
            container.innerHTML = '';
        }
        container.innerHTML = '<canvas id="roleDistributionChartCanvas" height="250"></canvas>';

        this.components.renderDoughnutChart('roleDistributionChartCanvas', chartData);
    }

    renderRecentMembers(members) {
        const container = document.getElementById('recentMembers');
        if (!container) return;

        const recentMembers = members
            .sort((a, b) => new Date(b.joined_date) - new Date(a.joined_date))
            .slice(0, 3);

        container.innerHTML = `
            <div class="recent-members-list" style="max-height: 100%; overflow-y: auto;">
                ${recentMembers.map(member => {
            const avatarUrl = member.user?.profile_picture_url || '/static/images/default/avata.jpg' || null;
            const fullName = this.escapeHtml(
                [member.user?.first_name, member.user?.last_name]
                    .filter(Boolean)
                    .join(' ') ||
                member.user?.username ||
                'Không xác định'
            );
            const roleLabel = this.getRoleLabel(member.role);
            const joinedDate = this.formatDate(member.joined_date);

            return `
                <div class="member-item d-flex align-items-center mb-3 p-2 border rounded">
                    <div class="member-avatar rounded-circle overflow-hidden d-flex align-items-center justify-content-center me-3" 
                        style="position: relative; width: 40px; height: 40px;">
                        
                        ${avatarUrl
                    ? `<img src="${avatarUrl}" alt="${fullName}" class="w-100 h-100 object-fit-cover">`
                    : `<div class="bg-primary bg-opacity-10 w-100 h-100 d-flex align-items-center justify-content-center">
                                    <i class="fas fa-user text-primary"></i>
                            </div>`
                }

                        <!-- Chấm trạng thái góc dưới trái -->
                        <span style="
                            position: absolute;
                            bottom: 3px;
                            right: 3px;
                            width: 10px;
                            height: 10px;
                            background: ${member.user.is_online ? '#28a745' : '#dddddd'};
                            border: 2px solid white;
                            border-radius: 50%;
                        "></span>
                    </div>

                    <div class="flex-grow-1">
                        <div class="fw-semibold">${fullName}</div>
                        <small class="text-muted">${roleLabel}</small>
                    </div>
                    <small class="text-muted">${joinedDate}</small>
                </div>
                `;
        }).join('')}
                ${recentMembers.length === 0
                ? '<p class="text-muted text-center">Không có thành viên</p>'
                : ''}
            </div>
        `;
    }

    renderMembersList(members) {
        const container = document.getElementById('membersList');
        if (!container) return;

        const activeMembers = members.filter(m => m.is_active);

        container.innerHTML = `
            <div class="table-responsive" style="max-height: 300px; overflow-y: auto;">
                <table class="table table-hover align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Thành viên</th>
                            <th>Vai trò</th>
                            <th>Ngày tham gia</th>
                            <th>Trạng thái</th>
                            <th>Quyền phê duyệt</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${activeMembers.map(member => {
            const avatarUrl = member.user?.profile_picture_url || '/static/images/default/avata.jpg' || null;
            const fullName = this.escapeHtml(
                [member.user?.first_name, member.user?.last_name]
                    .filter(Boolean)
                    .join(' ') ||
                member.user?.username ||
                'Không xác định'
            );
            const email = this.escapeHtml(member.user?.email || '');
            const roleLabel = this.getRoleLabel(member.role);
            const roleColor = this.getRoleColor(member.role);
            const joinedDate = this.formatDate(member.joined_date);
            const isActive = member.is_active;
            const canApprove = member.can_approve;

            return `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="member-avatar rounded-circle overflow-hidden d-flex align-items-center justify-content-center me-2"
                                style="position: relative; width: 36px; height: 36px;">
                                
                                ${avatarUrl
                    ? `<img src="${avatarUrl}" alt="${fullName}" class="w-100 h-100 object-fit-cover">`
                    : `<div class="bg-primary bg-opacity-10 w-100 h-100 d-flex align-items-center justify-content-center">
                                            <i class="fas fa-user text-primary"></i>
                                    </div>`
                }

                                <!-- Chấm trạng thái góc dưới trái -->
                                <span style="
                                    position: absolute;
                                    bottom: 3px;
                                    right: 3px;
                                    width: 8px;
                                    height: 8px;
                                    background: ${member.user.is_online ? '#28a745' : '#dddddd'};
                                    border: 2px solid white;
                                    border-radius: 50%;
                                "></span>
                            </div>

                            <div>
                                <div class="fw-semibold">${fullName}</div>
                                <small class="text-muted">${email}</small>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="badge" style="background-color:${roleColor}">
                            ${roleLabel}
                        </span>
                    </td>
                    <td>${joinedDate}</td>
                    <td>
                        <span class="badge bg-${isActive ? 'success' : 'secondary'}">
                            ${isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                        </span>
                    </td>
                    <td>
                        <span class="badge bg-${canApprove ? 'warning' : 'secondary'}">
                            ${canApprove ? 'Có' : 'Không'}
                        </span>
                    </td>
                </tr>
                `;
        }).join('')}
                        ${activeMembers.length === 0 ? `
                            <tr>
                                <td colspan="5" class="text-center text-muted py-4">
                                    <i class="fas fa-users fs-1 mb-2"></i>
                                    <p>Chưa có thành viên nào</p>
                                </td>
                            </tr>
                        ` : ''}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderDocumentsCount(documents) {
        const container = document.getElementById('documentsCount');
        if (!container) return;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-warning">${documents.length}</div>
                <div class="text-muted">Tổng số tài liệu</div>
            </div>
        `;
    }

    renderExpiringDocuments(documents) {
        const container = document.getElementById('expiringDocuments');
        if (!container) return;

        const expiringCount = documents.filter(doc => {
            if (!doc.expiry_date) return false;
            const expiryDate = new Date(doc.expiry_date);
            const nextMonth = new Date();
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            return expiryDate <= nextMonth;
        }).length;

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-2 fw-bold text-danger">${expiringCount}</div>
                <div class="text-muted">Sắp hết hạn</div>
                ${expiringCount > 0 ? `
                    <div class="mt-2">
                        <small class="text-danger">
                            <i class="fas fa-exclamation-triangle me-1"></i>
                            Cần chú ý
                        </small>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderDocumentTypes(documents) {
        const container = document.getElementById('documentTypes');
        if (!container) return;

        const typeCount = documents.reduce((acc, doc) => {
            acc[doc.document_type] = (acc[doc.document_type] || 0) + 1;
            return acc;
        }, {});

        const typesList = Object.entries(typeCount).slice(0, 3);

        container.innerHTML = `
            <div class="text-center p-3">
                <div class="fs-4 fw-bold text-info">${Object.keys(typeCount).length}</div>
                <div class="text-muted mb-2">Loại tài liệu</div>
                ${typesList.map(([type, count]) => `
                    <div class="small text-truncate">${this.getDocumentTypeLabel(type)}: ${count}</div>
                `).join('')}
            </div>
        `;
    }

    renderImportantDocuments(documents) {

        const container = document.getElementById('importantDocuments');
        if (!container) return;

        const importantDocs = documents;
        // .filter(doc => ['license', 'certificate', 'contract'].includes(doc.document_type))
        // .slice(0, 5);

        container.innerHTML = `
            <div class="documents-list" style="max-height: 300px; overflow-y: auto;">
                ${importantDocs.map(doc => `
                    <div class="document-item d-flex align-items-center mb-3 p-2 border rounded">
                        <i class="fas fa-file-pdf text-danger me-3 fs-4"></i>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${this.escapeHtml(doc.title || 'Không có tiêu đề')}</div>
                            <small class="text-muted">${this.getDocumentTypeLabel(doc.document_type)}</small>
                        </div>
                        ${doc.expiry_date ? `
                                <div class="small mt-1 p-2">
                                    <span class="badge bg-${this.isDocumentExpiring(doc.expiry_date) ? 'danger' : 'success'}">
                                        Hết hạn: ${this.formatDate(doc.expiry_date)}
                                    </span>
                                </div>
                            ` : ''}
                        ${doc.file_url ? `
                            <a href="${doc.file_url}" target="_blank" class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-eye me-1"></i>
                            </a>
                        ` : ''}
                    </div>
                `).join('')}
                ${importantDocs.length === 0 ? '<p class="text-muted text-center">Không có tài liệu quan trọng</p>' : ''}
            </div>
        `;
    }

    renderCropsSummary(crops) {
        const container = document.getElementById('cropsSummary');
        if (!container) return;

        const healthyCrops = crops.filter(crop =>
            !['diseased', 'pest', 'failed'].includes(crop.status)
        ).length;

        container.innerHTML = `
            <div class="text-center p-2">
                <div class="fs-4 fw-bold text-success">${crops.length}</div>
                <div class="text-muted">Tổng số</div>
                <div class="small text-success">${healthyCrops} khỏe mạnh</div>
            </div>
        `;
    }

    renderAnimalsSummary(animals) {
        const container = document.getElementById('animalsSummary');
        if (!container) return;

        const healthyAnimals = animals.filter(animal =>
            !['sick', 'deceased'].includes(animal.status)
        ).length;

        container.innerHTML = `
            <div class="text-center p-2">
                <div class="fs-4 fw-bold text-warning">${animals.length}</div>
                <div class="text-muted">Tổng số</div>
                <div class="small text-success">${healthyAnimals} khỏe mạnh</div>
            </div>
        `;
    }

    renderTasksSummary(tasks) {
        const container = document.getElementById('tasksSummary');
        if (!container) return;

        const completedTasks = tasks.filter(task =>
            task.status === 'completed' || task.status === 'done'
        ).length;

        const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

        container.innerHTML = `
            <div class="text-center p-2">
                <div class="fs-4 fw-bold text-primary">${tasks.length}</div>
                <div class="text-muted">Tổng số</div>
                <div class="small text-success">${completionRate}% hoàn thành</div>
            </div>
        `;
    }

    renderInventorySummary(inventory) {
        const container = document.getElementById('inventorySummary');
        if (!container) return;

        const lowStockItems = inventory.filter(item =>
            (item.current_stock || 0) <= (item.min_stock_level || 0)
        ).length;

        container.innerHTML = `
            <div class="text-center p-2">
                <div class="fs-4 fw-bold text-secondary">${inventory.length}</div>
                <div class="text-muted">Tổng số</div>
                ${lowStockItems > 0 ? `
                    <div class="small text-danger">${lowStockItems} sắp hết</div>
                ` : `
                    <div class="small text-success">Đủ vật tư</div>
                `}
            </div>
        `;
    }

    // Helper Methods
    getFarmTypeLabel(farmType) {
        const typeMap = {
            'plant': 'Trồng trọt',
            'livestock': 'Chăn nuôi',
            'mixed': 'Hỗn hợp',
        };
        return typeMap[farmType] || farmType || 'Không xác định';
    }

    getRoleLabel(role) {
        const roleMap = {
            'farmer': 'Nông dân',
            'manager': 'Quản lý',
            'sales': 'Nhân viên bán hàng',
            'field_supervisor': 'Giám sát đồng ruộng',
            'assistant_manager': 'Phó quản lý'
        };
        return roleMap[role] || role;
    }

    getRoleColor(role) {
        const colorMap = {
            'farmer': '#dc3545',           // danger
            'manager': '#ffc107',          // warning
            'sales': '#0dcaf0',            // info
            'field_supervisor': '#198754', // success
            'assistant_manager': '#6c757d' // secondary
        };
        return colorMap[role] || '#6c757d';
    }

    getDocumentTypeLabel(docType) {
        const typeMap = {
            'license': 'Giấy phép',
            'certificate': 'Chứng nhận',
            'contract': 'Hợp đồng',
            'report': 'Báo cáo',
            'plan': 'Kế hoạch',
            'other': 'Khác'
        };
        return typeMap[docType] || docType;
    }

    isDocumentExpiring(expiryDate) {
        if (!expiryDate) return false;
        const expiry = new Date(expiryDate);
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        return expiry <= nextMonth;
    }

    getQuickActions() {
        const quickActions = [
            {
                href: '/farm/members/',
                icon: 'fa-user-plus',
                color: 'success',
                title: 'Thêm thành viên',
                subtitle: 'Mời thành viên mới'
            },
            {
                href: '/farm/documents/',
                icon: 'fa-file-upload',
                color: 'warning',
                title: 'Tải lên TL',
                subtitle: 'Thêm tài liệu mới'
            },
            {
                href: '/crop/',
                icon: 'fa-seedling',
                color: 'success',
                title: 'Thêm cây trồng',
                subtitle: 'Ghi nhận cây mới'
            },
            {
                href: '/livestock/animal/',
                icon: 'fa-cow',
                color: 'warning',
                title: 'Thêm vật nuôi',
                subtitle: 'Ghi nhận vật nuôi'
            },
            {
                href: '/operations/task/',
                icon: 'fa-tasks',
                color: 'info',
                title: 'Tạo công việc',
                subtitle: 'Phân công mới'
            }
        ];

        return quickActions.map(action =>
            this.components.WidgetTemplates.quickActionCard(action)
        ).join('');
    }

    async refreshCustomData() {
        return [
            this.loadFarmDetails(),
            this.loadTeamMembers(),
            this.loadDocuments(),
            this.loadActivitiesSummary()
        ];
    }
}