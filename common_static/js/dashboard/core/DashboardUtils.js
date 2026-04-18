// static/js/dashboard/core/DashboardUtils.js
export const DashboardUtils = {
    // Format functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    },

    formatDate(dateString) {
        if (!dateString) return 'Chưa có';

        try {
            let date;

            // Trường hợp dd/mm/yyyy
            if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString)) {
                const [day, month, year] = dateString.split('/').map(Number);
                date = new Date(year, month - 1, day); // month -1 vì JS tính từ 0
            } else {
                // Thử parse các định dạng chuẩn ISO
                date = new Date(dateString);
            }

            if (isNaN(date)) return 'N/A'; // kiểm tra ngày hợp lệ

            return date.toLocaleDateString('vi-VN');
        } catch {
            return 'N/A';
        }
    },

    formatDateTime(dateString) {
        if (!dateString) return 'Chưa có';
        try {
            return new Date(dateString).toLocaleString('vi-VN');
        } catch {
            return 'N/A';
        }
    },

    parseDate(dateString) {
        if (!dateString) return null;

        // Kiểm tra dạng dd/MM/yyyy
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString)) {
            const [day, month, year] = dateString.split('/').map(Number);
            return new Date(year, month - 1, day);
        }

        // Nếu là ISO hoặc timestamp
        const date = new Date(dateString);
        return isNaN(date) ? null : date;
    },

    escapeHtml(unsafe) {
        if (unsafe === null || unsafe === undefined) return '';
        return unsafe
            .toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },

    // Message functions
    showErrorMessage(message, root) {
        this.removeExistingAlerts(root);

        const alert = document.createElement('div');
        alert.className = 'alert alert-danger alert-dismissible fade show';
        alert.innerHTML = `
            <i class="fas fa-exclamation-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        const container = root.querySelector('.container-fluid');
        if (container) {
            container.insertBefore(alert, container.firstChild);
        }
    },

    removeExistingAlerts(root) {
        const existingAlerts = root.querySelectorAll('.alert');
        existingAlerts.forEach(alert => {
            if (alert.parentNode) {
                alert.remove();
            }
        });
    },

    // Date utilities
    isToday(dateString) {
        if (!dateString) return false;
        try {
            const date = new Date(dateString);
            const today = new Date();
            return date.toDateString() === today.toDateString();
        } catch {
            return false;
        }
    },

    isThisWeek(dateString) {
        if (!dateString) return false;
        try {
            const date = new Date(dateString);
            const now = new Date();
            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(endOfWeek.getDate() + 6);
            return date >= startOfWeek && date <= endOfWeek;
        } catch {
            return false;
        }
    },

    isThisMonth(dateString) {
        if (!dateString) return false;
        try {
            const date = new Date(dateString);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        } catch {
            return false;
        }
    },

    // Data calculation utilities
    calculateCompletionRate(items) {
        const completed = items.filter(item =>
            item.status === 'completed' || item.status === 'done'
        ).length;
        return items.length > 0 ? Math.round((completed / items.length) * 100) : 0;
    },

    calculateGrowthRate(current, previous) {
        return previous > 0 ? Math.round(((current - previous) / previous) * 100) : 100;
    },

    getRecentRecords(list, dateField, days = 7) {
        if (!Array.isArray(list) || list.length === 0) return [];

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - days);

        let recent = list.filter(item => {
            const date = this.parseDate(item[dateField]);
            return date && date >= weekAgo;
        });

        if (recent.length === 0) {
            recent = [...list].sort((a, b) =>
                this.parseDate(b[dateField]) - this.parseDate(a[dateField])
            ).slice(0, 1);
        }

        return recent;
    }

};