// auth.js - Hệ thống xác thực đơn giản và ổn định
// import UserAPI from '/static/core/js/api/user.js';

// =============================
// Cấu hình
// =============================
const AUTH_CONFIG = {
    MAX_RETRY_ATTEMPTS: 2,
    RETRY_DELAY: 1000,
    CHECK_LOGIN_STATUS_TIMEOUT: 1000,
    REFRESH_TOKEN_TIMEOUT: 2000
};

// =============================
// Quản lý trạng thái
// =============================
let authState = {
    isRefreshing: false,
    refreshPromise: null,
    isInitialized: false,
    retryCount: 0,
    lastRefreshTime: null
};

// =============================
// Các hàm xác thực chính
// =============================

/**
 * Kiểm tra trạng thái đăng nhập - đơn giản và đáng tin cậy
 */
export async function checkLoginStatus() {
    try {
        // console.log('🔐 Đang kiểm tra trạng thái đăng nhập...');

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), AUTH_CONFIG.CHECK_LOGIN_STATUS_TIMEOUT);

        const response = await fetch('/api/core/check_login_status/', {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            },
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
            // console.log('✅ Trạng thái đăng nhập: Đã xác thực');
            return true;
        }

        // console.log('❌ Trạng thái đăng nhập: Chưa xác thực');
        return false;

    } catch (error) {
        if (error.name === 'AbortError') {
            console.warn('⚠️ Hết thời gian kiểm tra trạng thái đăng nhập');
        } else {
            console.error('❌ Lỗi khi kiểm tra trạng thái đăng nhập:', error);
        }
        return false;
    }
}

/**
 * Làm mới access token
 */
export async function refreshAccessToken() {
    if (authState.isRefreshing) {
        // console.log('⏳ Đang làm mới token, vui lòng đợi...');
        return await authState.refreshPromise;
    }

    authState.isRefreshing = true;

    authState.refreshPromise = (async () => {
        try {
            // console.log('🔄 Đang làm mới access token...');

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), AUTH_CONFIG.REFRESH_TOKEN_TIMEOUT);

            const response = await fetch('/api/core/token/refresh/', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                console.warn(`❌ Làm mới token thất bại, mã lỗi: ${response.status}`);
                return false;
            }

            // console.log('✅ Làm mới token thành công');
            authState.lastRefreshTime = Date.now();
            authState.retryCount = 0;

            const isValid = await verifyTokenAfterRefresh();
            return isValid;

        } catch (error) {
            if (error.name === 'AbortError') {
                console.warn('⚠️ Hết thời gian làm mới token');
            } else {
                console.error('❌ Lỗi khi làm mới token:', error);
            }
            return false;
        } finally {
            authState.isRefreshing = false;
            authState.refreshPromise = null;
        }
    })();

    return await authState.refreshPromise;
}

/**
 * Xác minh token sau khi làm mới
 */
async function verifyTokenAfterRefresh(maxAttempts = 2) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const isValid = await checkLoginStatus();
            if (isValid) {
                // console.log('✅ Xác minh token thành công');
                return true;
            }

            if (attempt < maxAttempts) {
                const delay = Math.min(200 * attempt, 1000);
                // console.log(`⏳ Token chưa sẵn sàng, chờ ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        } catch (error) {
            console.warn(`⚠️ Lỗi xác minh token lần ${attempt}:`, error);
        }
    }

    console.warn('❌ Xác minh token thất bại sau nhiều lần thử');
    return false;
}

/**
 * Kiểm tra xác thực nâng cao
 */
export async function checkAuthentication() {
    // console.log('🔐 Bắt đầu kiểm tra xác thực...');

    const isAuthenticated = await checkLoginStatus();
    if (isAuthenticated) {
        return true;
    }

    // console.log('🔄 Kiểm tra thất bại, thử làm mới token...');
    return await refreshAccessToken();
}

/**
 * Kiểm tra xác thực kèm retry
 */
export async function checkAuthWithRetry(maxRetries = AUTH_CONFIG.MAX_RETRY_ATTEMPTS) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        // console.log(`🔄 Lần kiểm tra xác thực ${attempt}/${maxRetries}`);

        const success = await checkAuthentication();
        if (success) {
            return true;
        }

        if (attempt < maxRetries) {
            const delay = AUTH_CONFIG.RETRY_DELAY * attempt;
            // console.log(`⏳ Thử lại sau ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    console.warn('❌ Tất cả các lần kiểm tra xác thực đều thất bại');
    return false;
}

// =============================
// Các hàm fetch nâng cao
// =============================

/**
 * Fetch kèm tự động làm mới token
 */
export async function fetchWithAuth(url, options = {}) {
    const sensitiveEndpoints = ['/token/refresh', '/check_login_status', '/logout'];
    const isSensitiveEndpoint = sensitiveEndpoints.some(endpoint => url.includes(endpoint));

    const maxRetry = 3;

    // --- Retry fetch nội bộ ---
    async function doFetchWithRetry() {
        let attempt = 0;

        while (attempt < maxRetry) {
            try {
                const response = await fetch(url, {
                    ...options,
                    credentials: 'include'
                });

                // Nếu không phải lỗi server 5xx thì trả về luôn
                if (response.status < 500) return response;

                console.warn(`⚠️ Server bận (status ${response.status}), retry ${attempt + 1}/${maxRetry}`);
            } catch (err) {
                console.warn(`⚠️ Lỗi mạng, retry ${attempt + 1}/${maxRetry}`, err);
            }

            attempt++;

            if (attempt < maxRetry) {
                const delay = attempt * 300; // backoff nhẹ 300ms / 600ms / 900ms
                await new Promise(r => setTimeout(r, delay));
            }
        }

        return null;
    }

    try {
        let response = await doFetchWithRetry();

        if (!response) {
            console.error("❌ Fetch thất bại sau retry");
            throw new Error("Fetch failed after retries");
        }

        // --- Nếu lỗi 401/403 → refresh token ---
        if ((response.status === 401 || response.status === 403) && !isSensitiveEndpoint) {
            // console.log('🔄 Không được phép, thử làm mới token...');

            const refreshSuccess = await refreshAccessToken();

            if (refreshSuccess) {
                response = await doFetchWithRetry(); // fetch lại có retry
            }
        }

        return response;

    } catch (error) {
        console.error('❌ Lỗi fetch kèm xác thực:', error);
        throw error;
    }
}

/**
 * Fetch kèm xác thực hoặc trả null để redirect
 */
export async function fetchWithAuthOrRedirect(url, options = {}) {
    const response = await fetchWithAuth(url, options);

    if (!response || response.status === 401 || response.status === 403) {
        console.warn('⚠️ Xác thực thất bại, có thể cần chuyển hướng');
        return null;
    }

    return response;
}

// =============================
// Hệ thống tự động làm mới token
// =============================

let refreshIntervalId = null;

/**
 * Thiết lập tự động làm mới token
 */
export function setupAutoRefresh(intervalMinutes = 25) {
    clearAutoRefresh();

    const intervalMs = intervalMinutes * 60 * 1000;

    refreshIntervalId = setInterval(async () => {
        // console.log('🔄 Đang tự động làm mới token...');

        const success = await refreshAccessToken();
        if (!success) {
            console.warn('❌ Làm mới token tự động thất bại, dừng lại...');
            clearAutoRefresh();
        }
    }, intervalMs);

    // console.log(`✅ Tự động làm mới token mỗi ${intervalMinutes} phút`);
}

/**
 * Hủy tự động làm mới
 */
export function clearAutoRefresh() {
    if (refreshIntervalId) {
        clearInterval(refreshIntervalId);
        refreshIntervalId = null;
        // console.log('🛑 Đã dừng tự động làm mới token');
    }
}

/**
 * Tự động làm mới nếu người dùng đã đăng nhập
 */
export async function setupAutoRefreshIfLoggedIn(intervalMinutes = 25) {
    if (authState.isInitialized) {
        return true;
    }

    try {
        const isLoggedIn = await checkLoginStatus();

        if (isLoggedIn) {
            setupAutoRefresh(intervalMinutes);
            authState.isInitialized = true;
            // console.log('✅ Tự động làm mới đã kích hoạt cho người dùng đăng nhập');
            return true;
        }

        // console.log('ℹ️ Người dùng chưa đăng nhập, không kích hoạt tự động làm mới');
        return false;

    } catch (error) {
        console.error('❌ Lỗi khi thiết lập tự động làm mới:', error);
        return false;
    }
}

// =============================
// Theo dõi trạng thái đăng nhập
// =============================

let loginCheckIntervalId = null;

/**
 * Bắt đầu kiểm tra trạng thái đăng nhập định kỳ
 */
export function startLoginStatusCheck(intervalMinutes = 5) {
    stopLoginStatusCheck();

    const intervalMs = intervalMinutes * 60 * 1000;

    loginCheckIntervalId = setInterval(async () => {
        // console.log('📊 Kiểm tra trạng thái đăng nhập định kỳ...');

        const isLoggedIn = await checkLoginStatus();
        if (!isLoggedIn) {
            console.warn('⚠️ Người dùng đã đăng xuất, dừng auto-refresh');
            clearAutoRefresh();
            stopLoginStatusCheck();
        }
    }, intervalMs);

    // console.log(`✅ Bắt đầu theo dõi đăng nhập (mỗi ${intervalMinutes} phút)`);
}

/**
 * Dừng theo dõi đăng nhập
 */
export function stopLoginStatusCheck() {
    if (loginCheckIntervalId) {
        clearInterval(loginCheckIntervalId);
        loginCheckIntervalId = null;
        // console.log('🛑 Đã dừng theo dõi trạng thái đăng nhập');
    }
}

// =============================
// Đăng xuất
// =============================

/**
 * Thực hiện đăng xuất
 */
export async function logout() {
    try {
        // console.log('🚪 Đang đăng xuất...');
        const res = await fetch('/api/core/users/me/', {
            method: 'GET',
            credentials: 'include'
        });

        if (res.ok) {
            const currentUser = await res.json();

            await fetch(`/api/core/users/${currentUser.id}/`, {
                method: 'PATCH',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_online: '0' })
            });
        }

        await fetch('/api/core/logout/', {
            method: 'POST',
            credentials: 'include'
        });

    } catch (error) {
        console.error('❌ Lỗi khi gọi API đăng xuất:', error);
    } finally {
        clearAutoRefresh();
        stopLoginStatusCheck();
        authState.isInitialized = false;

        window.location.href = '/';
    }
}

// =============================
// Khởi tạo hệ thống xác thực
// =============================

/**
 * Khởi tạo hệ thống xác thực
 */
export async function initializeAuthSystem() {
    // console.log('🚀 Khởi tạo hệ thống xác thực...');

    try {
        const isLoggedIn = await setupAutoRefreshIfLoggedIn(25);

        if (isLoggedIn) {
            startLoginStatusCheck(5);
            // console.log('✅ Hệ thống xác thực đã khởi động thành công');
        } else {
            // console.log('ℹ️ Hệ thống xác thực sẵn sàng (người dùng chưa đăng nhập)');
        }

        return isLoggedIn;

    } catch (error) {
        console.error('❌ Lỗi khởi tạo hệ thống xác thực:', error);
        return false;
    }
}

// =============================
// Hàm tiện ích
// =============================

/**
 * Lấy trạng thái xác thực hiện tại
 */
export function getAuthState() {
    return {
        ...authState,
        isAuthenticated: authState.isInitialized
    };
}

/**
 * Reset trạng thái xác thực (phục vụ test/cleanup)
 */
export function resetAuthState() {
    authState = {
        isRefreshing: false,
        refreshPromise: null,
        isInitialized: false,
        retryCount: 0,
        lastRefreshTime: null
    };

    clearAutoRefresh();
    stopLoginStatusCheck();

    // console.log('🔄 Đã reset trạng thái xác thực');
}

// =============================
// Export mặc định
// =============================

export default {
    checkLoginStatus,
    checkAuthentication,
    checkAuthWithRetry,
    refreshAccessToken,

    fetchWithAuth,
    fetchWithAuthOrRedirect,

    setupAutoRefresh,
    clearAutoRefresh,
    setupAutoRefreshIfLoggedIn,

    startLoginStatusCheck,
    stopLoginStatusCheck,

    logout,

    initializeAuthSystem,

    getAuthState,
    resetAuthState
};
