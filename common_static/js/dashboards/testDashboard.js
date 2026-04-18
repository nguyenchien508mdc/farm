export async function renderTestDashboard() {
    const { DashboardFactory } = await import('/static/js/dashboard/core/DashboardFactory.js');
    const dashboard = await DashboardFactory.create('admin');
    // const dashboard = await DashboardFactory.create('crop');
    // const dashboard = await DashboardFactory.create('farm');
    // const dashboard = await DashboardFactory.create('livestock');
    // const dashboard = await DashboardFactory.create('inventory');
    // const dashboard = await DashboardFactory.create('operations');
    // const dashboard = await DashboardFactory.create('sales');
    // const dashboard = await DashboardFactory.create('approval');
    // const dashboard = await DashboardFactory.create('analytics');
    await dashboard.init(root);
    // await dashboard.init(root);

    // Cleanup khi rời trang
    return () => dashboard.cleanup();
}
