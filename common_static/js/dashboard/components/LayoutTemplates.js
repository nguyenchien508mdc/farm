// static/js/dashboard/components/LayoutTemplates.js
export const LayoutTemplates = {
    mainLayout({ config, showFarmFilter, customHeader, customSections }) {
        return `
            <div class="container-fluid py-4">
                ${this.headerTemplate({ config, showFarmFilter })}
                ${customHeader || ''}
                
                <!-- Overview Stats Section -->
                <div class="row mb-4">
                    <div class="col-12">
                        <div class="card shadow-sm border-0">
                            <div class="card-header bg-white py-3 border-bottom">
                                <h5 class="card-title mb-0 fw-bold">
                                    <i class="fas fa-chart-pie text-${config.color} me-2"></i>
                                    Tổng Quan ${config.title}
                                </h5>
                            </div>
                            <div class="card-body p-4">
                                <div class="row g-4" id="overviewWidgets" style="max-height: 600px; overflow-y: auto;">
                                    ${this.loadingSpinner('Đang tải thống kê...')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                ${customSections || ''}

                ${this.quickActionsTemplate(config)}
            </div>
        `;
    },

    headerTemplate({ config, showFarmFilter }) {
        return `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card shadow-sm border-0">
                        <div class="card-body p-4">
                            <div class="row align-items-center">

                                <!-- Left: Icon & Title -->
                                <div class="col-md-6">
                                    <div class="d-flex align-items-center">
                                        <div class="bg-${config.color} bg-gradient rounded-circle p-3 me-3">
                                            <i class="fas ${config.icon} text-white fa-2x"></i>
                                        </div>
                                        <div>
                                            <h1 class="h3 mb-1 fw-bold text-dark">${config.title}</h1>
                                            <p class="text-muted mb-0">${config.subtitle}</p>
                                        </div>
                                    </div>
                                </div>

                                <!-- Right: Farm Filter -->
                                <div class="col-md-6">
                                    <div class="row g-3 justify-content-end">
                                        ${showFarmFilter ? this.farmFilterTemplate() : ''}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    farmFilterTemplate() {
        return `
            <div class="col-sm-8">
                <label class="form-label fw-semibold">Chọn trang trại:</label>

                <div class="dropdown d-inline-block w-100">
                    <button id="farms-filter-btn"
                            class="btn btn-outline-secondary shadow-sm w-100 d-flex justify-content-between align-items-center"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                            style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        <span class="text-truncate">Đang tải...</span>
                        <span class="dropdown-caret ms-2">&#9662;</span> <!-- ▼ -->
                    </button>

                    <ul id="farms-filter"
                        class="dropdown-menu w-100 overflow-auto"
                        style="max-height: 200px;">
                        <!-- Items populate by JS -->
                    </ul>
                </div>
            </div>
        `;
    },

    farmSelectorOptions({ farms, currentFarmId }) {
        return '<option value="">Tất cả trang trại</option>' +
            farms.map(farm => `
                <option value="${farm.id}" ${farm.id === currentFarmId ? 'selected' : ''}>
                    ${farm.name} - ${farm.location || 'Chưa có địa điểm'}
                </option>
            `).join('');
    },

    farmSelectorError() {
        return `
            <option value="">Lỗi tải trang trại</option>
            <option value="retry" data-retry="true">⟳ Thử lại</option>
        `;
    },

    quickActionsTemplate(config) {
        return `
            <div class="row">
                <div class="col-12">
                    <div class="card shadow-sm border-0">
                        <div class="card-header bg-white py-3 border-bottom">
                            <h5 class="card-title mb-0 fw-bold">
                                <i class="fas fa-bolt text-${config.color} me-2"></i>
                                Thao Tác Nhanh
                            </h5>
                        </div>
                        <div class="card-body p-4">
                            <div class="row g-3" id="quickActions">
                                <!-- Quick actions sẽ được render bởi dashboard cụ thể -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    loadingSpinner(text) {
        return `
            <div class="col-12 text-center py-4">
                <div class="spinner-border text-primary" role="status"></div>
                <div class="mt-2 text-muted">${text}</div>
            </div>
        `;
    },

    noFarmSelected(config) {
        return `
            <div class="col-12 text-center py-5">
                <i class="fas ${config.icon} fa-3x text-muted mb-3"></i>
                <h6 class="text-muted">Chọn trang trại để xem thống kê</h6>
            </div>
        `;
    },

    fatalError(message) {
        return `
            <div class="container-fluid py-5">
                <div class="row justify-content-center">
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center py-5">
                                <i class="fas fa-exclamation-triangle fa-4x text-danger mb-4"></i>
                                <h3 class="text-danger mb-3">Đã xảy ra lỗi</h3>
                                <p class="text-muted mb-4">${message}</p>
                                <button class="btn btn-primary" onclick="location.reload()">
                                    <i class="fas fa-redo me-2"></i>Tải lại trang
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};