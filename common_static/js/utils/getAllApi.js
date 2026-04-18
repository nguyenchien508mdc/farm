import { importModules } from '/static/js/utils/importModules.js';
export async function getApiAll() {

    const apiMap = {
        farm: '/static/farm/js/api/index.js',
        crop: '/static/crop/js/api/index.js',
        livestock: '/static/livestock/js/api/index.js',
        inventory: '/static/inventory/js/api/index.js',
        operations: '/static/operations/js/api/index.js',
        sales: '/static/sales/js/api/index.js',
        analytics: '/static/analytics/js/api/index.js',
        approval: '/static/approval/js/api/index.js',
        notification: '/static/notification/js/api/index.js',
        core: '/static/core/js/api/index.js',
        field_monitoring: '/static/field_monitoring/js/api/index.js',
        harvest: '/static/harvest/js/api/index.js',
    };

    const allApi = {};

    for (const [key, path] of Object.entries(apiMap)) {
        try {
            let tmp = null;
            await importModules([{ path, assign: mod => (tmp = mod.default || mod) }]);
            allApi[key] = tmp;
        } catch (err) {
            console.error(`❌ Import API lỗi "${key}":`, err);
        }
    }

    return allApi;
}

export async function loadApi(allApi) {

    // --- Analytics ---
    const dashBoard = allApi.analytics?.dashBoard;
    const report = allApi.analytics?.report;
    const scheduledReport = allApi.analytics?.scheduledReport;
    const scheduledReportRecipient = allApi.analytics?.scheduledReportRecipient;

    // --- Approval ---
    const ApprovalRequestApi = allApi.approval?.ApprovalRequestApi;

    // --- Core ---
    const configuration = allApi.core?.configuration;
    const djangoContentType = allApi.core?.djangoContentType;
    const token = allApi.core?.token;
    const user = allApi.core?.user;

    // --- Crop ---
    const cropApi = allApi.crop?.crop;
    const cropStage = allApi.crop?.cropStage;
    const cropType = allApi.crop?.cropType;

    // --- Farm ---
    const farmApi = allApi.farm?.farm;
    const farmDocument = allApi.farm?.document;
    const membership = allApi.farm?.membership;

    // --- Field Monitoring ---
    const fieldMonitoringApi = allApi.field_monitoring?.fieldMonitoring;

    // --- Harvest ---
    const harvestApi = allApi.harvest?.harvest;

    // --- Inventory ---
    const category = allApi.inventory?.category;
    const item = allApi.inventory?.item;
    const storage = allApi.inventory?.storage;
    const supplier = allApi.inventory?.supplier;
    const transaction = allApi.inventory?.transaction;

    // --- Livestock ---
    const animal = allApi.livestock?.animal;
    const animalType = allApi.livestock?.animaltype;
    const breed = allApi.livestock?.breed;

    // --- Notification ---
    const notificationApi = allApi.notification?.notification;

    // --- Operations ---
    const careActivity = allApi.operations?.careActivity;
    const carePlan = allApi.operations?.carePlan;
    const task = allApi.operations?.task;
    const taskAttachment = allApi.operations?.taskAttachment;
    const taskCategory = allApi.operations?.taskCategory;
    const taskReport = allApi.operations?.taskReport;

    // --- Sales ---
    const CartApi = allApi.sales?.CartApi;
    const CartItemApi = allApi.sales?.CartItemApi;
    const OrderApi = allApi.sales?.OrderApi;
    const OrderItemApi = allApi.sales?.OrderItemApi;
    const ProductApi = allApi.sales?.ProductApi;
    const ProductCategoryApi = allApi.sales?.ProductCategoryApi;
    const ProductImageApi = allApi.sales?.ProductImageApi;
    const ProductReviewApi = allApi.sales?.ProductReviewApi;
    const VoucherApi = allApi.sales?.VoucherApi;
    const VoucherCategoriesApi = allApi.sales?.VoucherCategoriesApi;
    const VoucherProductsApi = allApi.sales?.VoucherProductsApi;
    const VoucherUsageApi = allApi.sales?.VoucherUsageApi;

    return {
        dashBoard,
        report,
        scheduledReport,
        scheduledReportRecipient,
        ApprovalRequestApi,
        configuration,
        djangoContentType,
        token,
        user,
        cropApi,
        cropStage,
        cropType,
        farmApi,
        farmDocument,
        membership,
        fieldMonitoringApi,
        harvestApi,
        category,
        item,
        storage,
        supplier,
        transaction,
        animal,
        animalType,
        breed,
        notificationApi,
        careActivity,
        carePlan,
        task,
        taskAttachment,
        taskCategory,
        taskReport,
        CartApi,
        CartItemApi,
        OrderApi,
        OrderItemApi,
        ProductApi,
        ProductCategoryApi,
        ProductImageApi,
        ProductReviewApi,
        VoucherApi,
        VoucherCategoriesApi,
        VoucherProductsApi,
        VoucherUsageApi
    };
}

// --- Analytics ---
export async function loadDashBoard(api, filter = {}, page = 1, pageSize = 1000) {
    return api.dashBoard.list(filter, page, pageSize);
}
export async function loadReport(api, filter = {}, page = 1, pageSize = 1000) {
    return api.report.list(filter, page, pageSize);
}
export async function loadScheduledReport(api, filter = {}, page = 1, pageSize = 1000) {
    return api.scheduledReport.list(filter, page, pageSize);
}
export async function loadScheduledReportRecipient(api, filter = {}, page = 1, pageSize = 1000) {
    return api.scheduledReportRecipient.list(filter, page, pageSize);
}

// --- Approval ---
export async function loadApprovalRequest(api, filter = {}, page = 1, pageSize = 1000) {
    return api.ApprovalRequestApi.list(filter, page, pageSize);
}

// --- Core ---
export async function loadConfiguration(api, filter = {}, page = 1, pageSize = 1000) {
    return api.configuration.list(filter, page, pageSize);
}
export async function loadDjangoContentType(api, filter = {}, page = 1, pageSize = 1000) {
    return api.djangoContentType.list(filter, page, pageSize);
}
export async function loadToken(api, filter = {}, page = 1, pageSize = 1000) {
    return api.token.list(filter, page, pageSize);
}
export async function loadUser(api, filter = {}, page = 1, pageSize = 1000) {
    return api.user.list(filter, page, pageSize);
}

// --- Crop ---
export async function loadCrop(api, filter = {}, page = 1, pageSize = 1000) {
    return api.cropApi.list(filter, page, pageSize);
}
export async function loadCropStage(api, filter = {}, page = 1, pageSize = 1000) {
    return api.cropStage.list(filter, page, pageSize);
}
export async function loadCropType(api, filter = {}, page = 1, pageSize = 1000) {
    return api.cropType.list(filter, page, pageSize);
}

// --- Farm ---
export async function loadFarm(api, filter = {}, page = 1, pageSize = 1000) {
    return api.farmApi.list(filter, page, pageSize);
}
export async function loadFarmDocument(api, filter = {}, page = 1, pageSize = 1000) {
    return api.farmDocument.list(filter, page, pageSize);
}
export async function loadMembership(api, filter = {}, page = 1, pageSize = 1000) {
    return api.membership.list(filter, page, pageSize);
}

// --- Field Monitoring ---
export async function loadFieldMonitoring(api, filter = {}, page = 1, pageSize = 1000) {
    return api.fieldMonitoringApi.list(filter, page, pageSize);
}

// --- Harvest ---
export async function loadHarvest(api, filter = {}, page = 1, pageSize = 1000) {
    return api.harvestApi.list(filter, page, pageSize);
}

// --- Inventory ---
export async function loadCategory(api, filter = {}, page = 1, pageSize = 1000) {
    return api.category.list(filter, page, pageSize);
}
export async function loadItem(api, filter = {}, page = 1, pageSize = 1000) {
    return api.item.list(filter, page, pageSize);
}
export async function loadStorage(api, filter = {}, page = 1, pageSize = 1000) {
    return api.storage.list(filter, page, pageSize);
}
export async function loadSupplier(api, filter = {}, page = 1, pageSize = 1000) {
    return api.supplier.list(filter, page, pageSize);
}
export async function loadTransaction(api, filter = {}, page = 1, pageSize = 1000) {
    return api.transaction.list(filter, page, pageSize);
}

// --- Livestock ---
export async function loadAnimal(api, filter = {}, page = 1, pageSize = 1000) {
    return api.animal.list(filter, page, pageSize);
}
export async function loadAnimalType(api, filter = {}, page = 1, pageSize = 1000) {
    return api.animalType.list(filter, page, pageSize);
}
export async function loadBreed(api, filter = {}, page = 1, pageSize = 1000) {
    return api.breed.list(filter, page, pageSize);
}

// --- Notification ---
export async function loadNotification(api, filter = {}, page = 1, pageSize = 1000) {
    return api.notificationApi.list(filter, page, pageSize);
}

// --- Operations ---
export async function loadCareActivity(api, filter = {}, page = 1, pageSize = 1000) {
    return api.careActivity.list(filter, page, pageSize);
}
export async function loadCarePlan(api, filter = {}, page = 1, pageSize = 1000) {
    return api.carePlan.list(filter, page, pageSize);
}
export async function loadTask(api, filter = {}, page = 1, pageSize = 1000) {
    return api.task.list(filter, page, pageSize);
}
export async function loadTaskAttachment(api, filter = {}, page = 1, pageSize = 1000) {
    return api.taskAttachment.list(filter, page, pageSize);
}
export async function loadTaskCategory(api, filter = {}, page = 1, pageSize = 1000) {
    return api.taskCategory.list(filter, page, pageSize);
}
export async function loadTaskReport(api, filter = {}, page = 1, pageSize = 1000) {
    return api.taskReport.list(filter, page, pageSize);
}

// --- Sales ---
export async function loadCart(api, filter = {}, page = 1, pageSize = 1000) {
    return api.CartApi.list(filter, page, pageSize);
}
export async function loadCartItem(api, filter = {}, page = 1, pageSize = 1000) {
    return api.CartItemApi.list(filter, page, pageSize);
}
export async function loadOrder(api, filter = {}, page = 1, pageSize = 1000) {
    return api.OrderApi.list(filter, page, pageSize);
}
export async function loadOrderItem(api, filter = {}, page = 1, pageSize = 1000) {
    return api.OrderItemApi.list(filter, page, pageSize);
}
export async function loadProduct(api, filter = {}, page = 1, pageSize = 1000) {
    return api.ProductApi.list(filter, page, pageSize);
}
export async function loadProductCategory(api, filter = {}, page = 1, pageSize = 1000) {
    return api.ProductCategoryApi.list(filter, page, pageSize);
}
export async function loadProductImage(api, filter = {}, page = 1, pageSize = 1000) {
    return api.ProductImageApi.list(filter, page, pageSize);
}
export async function loadProductReview(api, filter = {}, page = 1, pageSize = 1000) {
    return api.ProductReviewApi.list(filter, page, pageSize);
}
export async function loadVoucher(api, filter = {}, page = 1, pageSize = 1000) {
    return api.VoucherApi.list(filter, page, pageSize);
}
export async function loadVoucherCategories(api, filter = {}, page = 1, pageSize = 1000) {
    return api.VoucherCategoriesApi.list(filter, page, pageSize);
}
export async function loadVoucherProducts(api, filter = {}, page = 1, pageSize = 1000) {
    return api.VoucherProductsApi.list(filter, page, pageSize);
}
export async function loadVoucherUsage(api, filter = {}, page = 1, pageSize = 1000) {
    return api.VoucherUsageApi.list(filter, page, pageSize);
}
