// static/js/dashboard/components/WidgetTemplates.js
export const WidgetTemplates = {
    overviewStatsGrid(stats) {
        return stats.map(stat => `
            <div class="col-xl-2 col-md-4 col-sm-6">
                <div class="card border-0 h-100 metric-card">
                    <div class="card-body text-center p-3">
                        <div class="${stat.bgColor} rounded-circle p-3 d-inline-flex mb-3">
                            <i class="fas ${stat.icon} fa-2x text-${stat.color}"></i>
                        </div>
                        <h3 class="fw-bold text-${stat.color} mb-1">${stat.value}</h3>
                        <h6 class="fw-semibold text-dark mb-1">${stat.label}</h6>
                        <small class="text-muted">${stat.subtitle}</small>
                    </div>
                </div>
            </div>
        `).join('');
    },

    statsError(farmId) {
        return `
            <div class="col-12">
                <div class="alert alert-warning d-flex align-items-center">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    <div>Không thể tải thống kê</div>
                    <button class="btn btn-sm btn-outline-warning ms-auto" onclick="retryLoadOverviewStats('${farmId}')">
                        <i class="fas fa-redo me-1"></i>Thử lại
                    </button>
                </div>
            </div>
        `;
    },

    quickActionCard({ href, icon, color, title, subtitle }) {
        return `
            <div class="col-xl-2 col-md-4 col-sm-6">
                <a href="${href}" class="card text-decoration-none text-dark h-100 border-hover quick-action-card">
                    <div class="card-body text-center py-4">
                        <div class="bg-${color} bg-opacity-10 rounded-circle p-3 d-inline-flex mb-3">
                            <i class="fas ${icon} fa-2x text-${color}"></i>
                        </div>
                        <h6 class="fw-bold mb-1">${title}</h6>
                        <small class="text-muted">${subtitle}</small>
                    </div>
                </a>
            </div>
        `;
    },

    dataCard({ title, icon, color, content }) {
        return `
            <div class="card shadow-sm border-0 h-100 w-100">
                <div class="card-header bg-white py-3 border-bottom">
                    <h5 class="card-title mb-0 fw-bold">
                        <i class="fas ${icon} text-${color} me-2"></i>
                        ${title}
                    </h5>
                </div>
                <div class="card-body">
                    ${content}
                </div>
            </div>
        `;
    },

    listItem({ title, subtitle, badge, badgeColor = 'primary', action }) {
        return `
            <div class="d-flex justify-content-between align-items-center p-2 border-bottom">
                <div class="flex-grow-1">
                    <div class="fw-semibold">${title}</div>
                    <small class="text-muted">${subtitle}</small>
                </div>
                <div class="text-end">
                    ${badge ? `<span class="badge bg-${badgeColor} me-2">${badge}</span>` : ''}
                    ${action || ''}
                </div>
            </div>
        `;
    }
};