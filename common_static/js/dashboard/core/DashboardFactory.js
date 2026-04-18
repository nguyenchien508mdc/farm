// static/js/dashboard/core/DashboardFactory.js

import { importModules } from '/static/js/utils/importModules.js';

export class DashboardFactory {
    static async create(dashboardType) {
        const dashboardConfigs = {
            'admin': {
                name: 'admin',
                title: 'Dashboard Quản Lý',
                subtitle: 'Tổng quan toàn bộ hệ thống trang trại',
                icon: 'fa-chart-line',
                color: 'primary'
            },
            'farm': {
                name: 'farm',
                title: 'Quản Lý Trang Trại',
                subtitle: 'Quản lý toàn diện thông tin trang trại và thành viên',
                icon: 'fa-tractor',
                color: 'primary'
            },
            'crop': {
                name: 'crop',
                title: 'Quản Lý Cây Trồng',
                subtitle: 'Theo dõi và quản lý toàn diện cây trồng',
                icon: 'fa-seedling',
                color: 'success',
                farmFilter: {
                    farm_type: 'plant'
                }
            },
            'livestock': {
                name: 'livestock',
                title: 'Quản Lý Vật Nuôi',
                subtitle: 'Theo dõi và quản lý toàn diện vật nuôi',
                icon: 'fa-cow',
                color: 'warning',
                farmFilter: {
                    farm_type: 'livestock'
                }
            },
            'operations': {
                name: 'operations',
                title: 'Quản Lý Vận Hành',
                subtitle: 'Theo dõi và quản lý công việc, nhiệm vụ',
                icon: 'fa-cogs',
                color: 'info'
            },
            'inventory': {
                name: 'inventory',
                title: 'Quản Lý Kho Hàng',
                subtitle: 'Theo dõi và quản lý vật tư, tồn kho',
                icon: 'fa-warehouse',
                color: 'secondary'
            },
            'sales': {
                name: 'sales',
                title: 'Quản Lý Bán Hàng',
                subtitle: 'Theo dõi doanh thu và hiệu suất bán hàng',
                icon: 'fa-shopping-cart',
                color: 'danger'
            },
            'analytics': {
                name: 'analytics',
                title: 'Phân Tích & Báo Cáo',
                subtitle: 'Tổng hợp và phân tích dữ liệu toàn diện',
                icon: 'fa-chart-bar',
                color: 'dark'
            },
            'approval': {
                name: 'approval',
                title: 'Quản Lý Phê Duyệt',
                subtitle: 'Theo dõi và xử lý yêu cầu phê duyệt',
                icon: 'fa-check-double',
                color: 'purple'
            }
        };

        const config = dashboardConfigs[dashboardType];
        if (!config) {
            throw new Error(`Dashboard type '${dashboardType}' không tồn tại`);
        }

        const modulePath = `/static/js/dashboard/modules/${this.capitalizeFirst(dashboardType)}Dashboard.js`;
        let DashboardClass = null;

        // Load module và gán class
        await importModules([
            {
                path: modulePath,
                assign: m => {
                    DashboardClass = m[`${this.capitalizeFirst(dashboardType)}Dashboard`];
                }
            }
        ]);

        if (!DashboardClass) {
            throw new Error(`Không thể load class ${this.capitalizeFirst(dashboardType)}Dashboard từ module`);
        }

        return new DashboardClass(config);
    }

    static capitalizeFirst(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
}