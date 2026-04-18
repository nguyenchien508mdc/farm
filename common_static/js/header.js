import { renderHeader } from './header_render.js';
import { logout, checkLoginStatus } from './auth.js';
import UserAPI from '/static/core/js/api/user.js';

async function fetchUser() {
  try {
    const user = await UserAPI.currentUser();

    if (!user) {
      return { isAuthenticated: false };
    }

    const data = await UserAPI.getById(user.id);

    return {
      isAuthenticated: true,
      username: user.username,
      role: user.role,
      userAll: data
    };
  } catch (error) {
    console.error('Lỗi khi lấy user:', error);
    return { isAuthenticated: false };
  }
}

async function initHeader() {
  const headerRoot = document.getElementById('header-root');

  // Nếu headerRoot chưa có trong DOM, chờ DOMContentLoaded
  if (!headerRoot) {
    await new Promise(resolve => {
      document.addEventListener('DOMContentLoaded', resolve, { once: true });
    });
  }

  // Lấy lại phần tử sau khi DOM ready (nếu trước đó chưa có)
  const headerRootReady = document.getElementById('header-root');

  if (!headerRootReady) {
    console.warn('[WARN] Không tìm thấy #header-root sau khi DOMContentLoaded.');
    return;
  }

  const checkLogin = await checkLoginStatus();
  let user = { isAuthenticated: false };
  if (checkLogin == true) {
    user = await fetchUser();
  }

  headerRootReady.innerHTML = renderHeader(user);

  // Gắn sự kiện logout nếu có nút logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await logout(); // Gọi API logout và xóa cookie
    });
  }
}

// Gọi luôn hàm initHeader (trong trường hợp DOM đã sẵn sàng)
initHeader();
