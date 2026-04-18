import { renderSidebar } from './sidebar_render.js';
import UserAPI from '/static/core/js/api/user.js';
import { checkLoginStatus } from './auth.js';

async function initSidebar() {
  const sidebarWrapper = document.querySelector('.sidebar');
  const sidebarRoot = document.getElementById('sidebar-root');

  async function fetchUser() {
    try {
      const user = await UserAPI.currentUser();
      if (!user) return { isAuthenticated: false };

      return {
        isAuthenticated: true,
        username: user.username,
        role: user.role,
      };
    } catch (error) {
      console.error('Lỗi khi lấy user:', error);
      return { isAuthenticated: false };
    }
  }

  const checkLogin = await checkLoginStatus();
  let user = { isAuthenticated: false };
  if (checkLogin == true) {
    user = await fetchUser();
  }

  if (user.isAuthenticated) {
    sidebarRoot.innerHTML = renderSidebar(user);
    sidebarWrapper.style.display = 'block';
  } else {
    sidebarRoot.innerHTML = "";
    sidebarWrapper.style.setProperty('display', 'none', 'important');
  }
}

// Gọi initSidebar() ngay nếu DOM đã sẵn sàng, hoặc đợi nếu chưa
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSidebar);
} else {
  initSidebar();
}
