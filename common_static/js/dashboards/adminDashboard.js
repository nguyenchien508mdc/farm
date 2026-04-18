export async function renderAdminDashboard() {
    const { DashboardFactory } = await import('/static/js/dashboard/core/DashboardFactory.js');
    const dashboard = await DashboardFactory.create('admin');
    await dashboard.init(root);
    return () => dashboard.cleanup();
}