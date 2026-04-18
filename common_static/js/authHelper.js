import { importModules } from '/static/js/utils/importModules.js';

let showAlert, userApi, memberApi;

await importModules([
    { path: '/static/js/alerts.js', assign: m => (showAlert = m.showAlert) },
    { path: '/static/core/js/api/user.js', assign: m => (userApi = m.default) },
    { path: '/static/farm/js/api/membership.js', assign: m => (memberApi = m.default) },
]);

/**
 * Lấy thông tin người dùng hiện tại qua API
 * @returns {Promise<Object|null>}
 */
export async function getCurrentUser() {
    try {
        const res = await userApi.currentUser();
        return res;
    } catch (error) {
        console.error('[authHelper] Lỗi lấy user:', error);
        showAlert?.('error', 'Lỗi không tìm thấy thông tin người dùng hiện tại.');
        return null;
    }
}

/**
 * Lấy member theo user hiện tại
 */
export async function getMemberByCurrentUser() {
    try {
        // 1️⃣ Lấy user hiện tại
        const user = await getCurrentUser();
        if (!user || !user.id) {
            showAlert?.('error', 'Không xác định được người dùng hiện tại.');
            return null;
        }

        // 2️⃣ Gọi API member.list({ user_id })
        const res = await memberApi.list({ user_id: user.id }, 1, 1); // chỉ cần 1 bản ghi
        const members = res?.data || res?.results || [];

        // 3️⃣ Trả về bản ghi đầu tiên (hoặc null nếu không có)
        return members.length > 0 ? members[0] : null;

    } catch (error) {
        console.error('[getMemberByCurrentUser] Lỗi:', error);
        showAlert?.('error', 'Không thể lấy thông tin thành viên của người dùng.');
        return null;
    }
}

/**
 * Lấy thông tin quyền, member và farm hiện tại để sử dụng trong giao diện
 * @param {string|null} selectedFarmId - farm được chọn (nếu có)
 * @returns {Promise<{currentUser, member, role, currentFarmId, isStaffOrAdmin, activeFarmId}>}
 */
export async function getUserContext(selectedFarmId = null) {
    // --- Lấy thông tin user
    const currentUser = await getCurrentUser();
    // --- Lấy thông tin member (nếu có)
    const member = await getMemberByCurrentUser();

    // --- Xác định quyền
    const role = currentUser?.role || 'customer';
    const currentFarmId = currentUser?.current_farm_id || null;
    const isStaffOrAdmin = ['admin', 'staff'].includes(role);

    // --- Xác định farm đang hoạt động
    const activeFarmId = selectedFarmId || (isStaffOrAdmin ? null : currentFarmId);

    return {
        currentUser,   // thông tin người dùng từ API
        member,        // thông tin membership hiện tại
        role,          // vai trò system-level (admin/staff/customer)
        currentFarmId, // farm hiện tại của user
        isStaffOrAdmin,// boolean: có phải staff hoặc admin không
        activeFarmId   // farm hiển thị trên giao diện
    };
}