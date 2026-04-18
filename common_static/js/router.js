import { modules } from './modules.js';
import { initializeAuthSystem, checkAuthWithRetry, checkLoginStatus } from './auth.js';

const allRoutes = {};
let lastPath = null;
let isRoutingInProgress = false;
let authInitialized = false;

const routesReadyPromise = loadRoutes();

// Danh sách các route KHÔNG cần kiểm tra auth
const PUBLIC_ROUTES = [
    '/login/',
    '/register/',
    '/password-reset/',
    '/',
    '/home/',
    '/about/',
    '/news/',
    '/contact/',
    '/settings/',
];

/**
 * Load tất cả routes từ modules
 */
async function loadRoutes() {
    for (const loadModule of modules) {
        const mod = await loadModule();
        const routes = Object.values(mod).find(
            (v) => v && typeof v === 'object' && !Array.isArray(v)
        );
        if (routes) {
            Object.assign(allRoutes, routes);
        }
    }
}

/**
 * Chuẩn hóa đường dẫn
 */
function normalizePath(p) {
    const url = new URL(p, window.location.origin);
    let path = url.pathname;
    return path.length > 1 && !path.endsWith('/') ? path + '/' : path;
}

/**
 * Kiểm tra xem route có phải là public route không
 */
function isPublicRoute(path) {
    const normalizedPath = normalizePath(path);
    return PUBLIC_ROUTES.some(publicRoute => 
        normalizedPath === normalizePath(publicRoute)
    );
}

/**
 * Xóa nội dung cũ một cách mượt mà
 */
function clearContentSmoothly(root) {
    return new Promise((resolve) => {
        root.classList.add('route-transitioning');
        
        requestAnimationFrame(() => {
            const children = Array.from(root.children);
            
            if (children.length > 0) {
                children.forEach(child => {
                    child.style.opacity = '0';
                    child.style.transform = 'translateY(10px)';
                    child.style.transition = 'all 0.2s ease-out';
                });
                
                setTimeout(() => {
                    root.innerHTML = '';
                    root.classList.remove('route-transitioning');
                    resolve();
                }, 200);
            } else {
                root.innerHTML = '';
                root.classList.remove('route-transitioning');
                resolve();
            }
        });
    });
}

/**
 * Kiểm tra auth đơn giản - không retry vì đã xử lý trong auth.js
 */
async function checkAuthSimple() {
    if (authInitialized) {
        return await checkLoginStatus();
    }
    
    try {
        const result = await checkLoginStatus();
        authInitialized = true;
        return result;
    } catch (error) {
        console.error('❌ Lỗi kiểm tra auth:', error);
        return false;
    }
}

/**
 * Thực thi route theo path
 */
async function handleRoute(path, root) {
    if (isRoutingInProgress) {
        // console.log('⏳ Route đang được xử lý, bỏ qua...');
        return false;
    }

    isRoutingInProgress = true;
    path = normalizePath(path);

    try {
        for (const [pattern, loader] of Object.entries(allRoutes)) {
            const isRegex = pattern.startsWith('^');
            const normalizedPattern = isRegex ? pattern : normalizePath(pattern);

            const matched = isRegex
                ? new RegExp(pattern).test(path)
                : normalizedPattern === path;

            if (matched) {
                try {
                    const initFunc = await loader(); 

                    if (typeof initFunc === 'function') {
                        if (root) {
                            await clearContentSmoothly(root);
                            await initFunc(root);
                        } else {
                            await initFunc(root);
                        }
                        lastPath = path;
                    } else {
                        console.warn(`Route init for pattern "${pattern}" is not a function.`);
                    }
                } catch (err) {
                    console.error(`❌ Error loading route for pattern "${pattern}"`, err);
                    if (root) {
                        await clearContentSmoothly(root);
                        root.innerHTML = `
                            <div style="padding: 20px; text-align: center;">
                                <h3>Lỗi tải trang</h3>
                                <p>Vui lòng thử lại hoặc <a href="/">quay về trang chủ</a></p>
                                <button onclick="window.location.reload()">Tải lại trang</button>
                            </div>
                        `;
                    }
                }

                return true;
            }
        }

        console.warn('❌ No matching route found for path:', path);
        if (root) {
            await clearContentSmoothly(root);
            root.innerHTML = '<h2>404 - Page Not Found</h2>';
        }
        return false;

    } finally {
        isRoutingInProgress = false;
    }
}

/**
 * Xử lý route với auth check - LOGIC ĐƠN GIẢN
 */
async function handleRouteWithAuth(path, root) {
    const normalizedPath = normalizePath(path);
    
    // PUBLIC ROUTE: Xử lý ngay, không kiểm tra auth
    if (isPublicRoute(normalizedPath)) {
        // console.log('🔓 Public route, loading directly');
        return await handleRoute(path, root);
    }
    
    // PROTECTED ROUTE: Kiểm tra auth đơn giản
    // console.log('🔐 Protected route, checking auth...');
    // const isAuthenticated = await checkAuthSimple();
    const isAuthenticated = await checkAuthWithRetry();
    
    if (isAuthenticated) {
        // console.log('✅ Auth thành công, loading route...');
        return await handleRoute(path, root);
    } else {
        // console.log('🚫 Auth thất bại, redirecting to home...');
        
        // Hiển thị thông báo và chuyển hướng
        if (root) {
            await clearContentSmoothly(root);
            root.innerHTML = `
                <div style="padding: 20px; text-align: center;">
                    <h3>Không thể truy cập</h3>
                    <p>Bạn cần đăng nhập để truy cập trang này</p>
                    <p>Đang chuyển hướng... <a href="/">hoặc nhấn vào đây</a></p>
                </div>
            `;
        }
        
        // Chuyển hướng sau 2 giây
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);
        
        return false;
    }
}

/**
 * Chuyển route bằng SPA
 */
export async function routeTo(path, root) {
    await routesReadyPromise;
    path = normalizePath(path);
    const currentPath = normalizePath(window.location.pathname);

    if (currentPath !== path) {
        history.pushState({}, '', path);
    }

    const handled = await handleRouteWithAuth(path, root);
    if (!handled && root) {
        console.warn(`No route matched for path: ${path}`);
        root.innerHTML = '<h2>404 - Page Not Found</h2>';
    }
}

/**
 * Khởi tạo auth hệ thống (cho auto-refresh)
 */
async function initializeAuthForAutoRefresh() {
    if (authInitialized) return;
    
    try {
        // Chỉ khởi tạo hệ thống auto-refresh, không chặn routing
        await initializeAuthSystem();
        authInitialized = true;
        // console.log('✅ Auth system initialized for auto-refresh');
    } catch (error) {
        console.error('❌ Lỗi khởi tạo auth system:', error);
        // Vẫn đánh dấu đã khởi tạo để không bị treo
        authInitialized = true;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await routesReadyPromise;

    const root = document.getElementById('root');
    const path = window.location.pathname;

    // CSS để chuyển tiếp mượt mà
    const style = document.createElement('style');
    style.textContent = `
        #root.route-transitioning {
            position: relative;
        }
        
        #root.route-transitioning::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.8);
            z-index: 10;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.2s ease;
        }
        
        .route-transitioning > * {
            transition: opacity 0.2s ease, transform 0.2s ease;
        }
        
        #root {
            min-height: 60vh;
            position: relative;
        }
    `;
    document.head.appendChild(style);

    // KHỞI TẠO AUTO-REFRESH (không chặn routing)
    initializeAuthForAutoRefresh().catch(console.error);
    
    // XỬ LÝ ROUTE ĐẦU TIÊN
    await handleRouteWithAuth(path, root);

    // EVENT LISTENERS
    document.addEventListener('click', async (e) => {
        const link = e.target.closest('a[data-link]');
        if (link && link.origin === window.location.origin && !link.hasAttribute('target')) {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (!href) return;
            
            await routeTo(href, root);
        }
    });

    window.addEventListener('popstate', async () => {
        const newPath = normalizePath(window.location.pathname);
        await handleRouteWithAuth(newPath, root);
    });
});

// Export các hàm cần thiết cho các file khác
export {
    handleRouteWithAuth,
    isPublicRoute,
    normalizePath
};