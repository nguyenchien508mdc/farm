
import { importModules } from '/static/js/utils/importModules.js';
import UserAPI from '/static/core/js/api/user.js';

let renderAdminDashboard, renderStaffDashboard, renderCustomerDashboard, fetchWithAuth, renderTestDashboard;

async function fetchUserRole() {
    await importModules([
        {
            path: '/static/js/auth.js',
            assign: m => (fetchWithAuth = m.fetchWithAuth)
        }
    ])
    try {
        const response = await UserAPI.currentUser();
        if (!response) {
            throw new Error('Không xác thực được');
        }
        const data = response;
        return data.role || null;
    } catch (error) {
        console.error('Lỗi khi lấy user role:', error);
        return null;
    }
}


export async function initDashboard() {
    await importModules([
        {
            path: '/static/js/dashboards/adminDashboard.js',
            assign: m => (renderAdminDashboard = m.renderAdminDashboard)
        },
        {
            path: '/static/js/dashboards/staffDashboard.js',
            assign: m => (renderStaffDashboard = m.renderStaffDashboard)
        },
        {
            path: '/static/js/dashboards/customerDashboard.js',
            assign: m => (renderCustomerDashboard = m.renderCustomerDashboard)
        },
        {
            path: '/static/js/dashboards/testDashboard.js',
            assign: m => (renderTestDashboard = m.renderTestDashboard)
        },
    ])
    const userRole = await fetchUserRole();
    // switch(userRole) {
    //     case 'admin':
    //     await renderAdminDashboard();
    //     break;
    //     case 'staff':
    //     await renderStaffDashboard();
    //     break;
    //     case 'customer':
    //     await renderCustomerDashboard();
    //     break;
    //     default:
    //     root.innerHTML = '<p>Role không hợp lệ hoặc không có dashboard phù hợp.</p>';
    // }
    await renderAdminDashboard();
    // await renderTestDashboard();
}
