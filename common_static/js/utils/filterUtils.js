import UserAPI from '/static/core/js/api/user.js';

const allowedRoles = ['admin', 'staff'];

async function fetchUser() {
  try {
    const user = await UserAPI.currentUser();
    return user;
  } catch (error) {
    console.error('Lỗi khi lấy user:', error);
  }
}

const user = await fetchUser();

export function setupExportButtons({ root, state, exportFn, showAlert }) {
  const exportOptions = root.querySelectorAll('.export-option');
  exportOptions.forEach((item) => {
    item.addEventListener('click', async (e) => {
      e.preventDefault();
      const format = item.getAttribute('data-format');
      try {
        showAlert('info', `Đang xuất dữ liệu dạng ${format.toUpperCase()}...`);
        const blob = await exportFn(state.filters, format);
        if (!blob || blob.size === 0) {
          showAlert('warning', 'File trống, không có dữ liệu để xuất');
          return;
        }
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `export_${new Date().toISOString().replace(/[:.]/g, '')}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
        showAlert('success', `Xuất dữ liệu dạng ${format.toUpperCase()} thành công!`);
      } catch (error) {
        console.error(`❌ Export ${format} error:`, error);
        showAlert('error', 'Lỗi khi xuất dữ liệu: ' + error.message);
      }
    });
  });
}

export function setupFarmFilter({ root, state, loadData }) {
  const menu = root.querySelector('#farms-filter');  // UL
  const btn = root.querySelector('#farms-filter-btn'); // Button hiển thị text
  const farm_id = user?.current_farm_id;

  const isBoundToFarm = user?.role === 'staff' && !!farm_id;
  const isCustomer = user?.role === 'customer';
  const isAdmin = user?.role === 'admin';
  const isAllowed = isAdmin || (!isBoundToFarm && !isCustomer && allowedRoles.includes(user?.role));

  if (!menu) return;

  // Event delegation: click vào li
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('li[data-value]');
    if (!item) return;

    let value = item.getAttribute('data-value');

    if (isBoundToFarm || isCustomer) {
      value = farm_id;
    }

    // Set text button
    btn.textContent = item.textContent.trim();

    // Xử lý filter
    if (value === '') {
      state.filters.farm_id = null;
    } else if (value) {
      state.filters.farm_id = parseInt(value);
    } else {
      state.filters.farm_id = null;
    }

    // Lưu localStorage
    if (isAllowed && !isCustomer) {
      if (value === '') localStorage.removeItem('currentFarmId');
      else localStorage.setItem('currentFarmId', value);
    }

    state.currentPage = 1;
    if (typeof loadData === 'function') loadData();
  });
}

export async function populateFarmOptions({ root, FarmAPI, state, loadData }) {
  const menu = root.querySelector('#farms-filter');        // UL
  const btn = root.querySelector('#farms-filter-btn');     // Button hiển thị text
  if (!menu || !FarmAPI) return;

  const farm_id = user?.current_farm_id;
  const isBoundToFarm = user?.role === 'staff' && !!farm_id;
  const isCustomer = user?.role === 'customer';
  const isAdmin = user?.role === 'admin';
  const isAllowed = isAdmin || (!isBoundToFarm && !isCustomer && allowedRoles.includes(user?.role));

  try {
    const res = await FarmAPI.list(state.farmFilter, 1, 1000);
    const farms = res.data || res || [];

    menu.innerHTML = '';

    const appendItem = (value, text) => {
      const li = document.createElement('li');
      li.className = "dropdown-item";
      li.setAttribute('data-value', value);
      li.textContent = text;
      menu.appendChild(li);
      return li;
    };

    // Tất cả
    if (isAllowed) {
      appendItem('', 'Tất cả trang trại');
    }

    // Staff / customer: chỉ 1 farm
    if (isBoundToFarm || isCustomer) {
      const currentFarm = farms.find(f => f.id == farm_id);
      if (currentFarm) appendItem(currentFarm.id, currentFarm.name);
    }
    // Admin / allowed: tất cả
    else if (isAdmin || isAllowed) {
      farms.forEach(f => appendItem(f.id, f.name));
    }

    // Xử lý giá trị ban đầu
    const savedFarmId = localStorage.getItem('currentFarmId');
    let initialFarmId;

    if (isBoundToFarm || isCustomer) {
      initialFarmId = farm_id;
    } else if (savedFarmId && savedFarmId !== 'null') {
      initialFarmId = savedFarmId;
    } else {
      initialFarmId = '';
    }

    // Set filter đúng
    if (initialFarmId === '') {
      state.filters.farm_id = null;
    } else {
      state.filters.farm_id = parseInt(initialFarmId);
    }

    // Set text cho button
    const currentItem = menu.querySelector(`li[data-value="${initialFarmId}"]`);
    btn.textContent = currentItem ? currentItem.textContent : 'Chọn trang trại';

    // Khóa dropdown nếu staff/customer
    if (isBoundToFarm || isCustomer) {
      btn.classList.add('disabled');
      btn.style.pointerEvents = "none";
      btn.title = "Bạn không có quyền thay đổi farm filter";
    }

    state.currentPage = 1;
    if (typeof loadData === 'function') loadData();

  } catch (err) {
    console.error('❌ Load farms failed:', err);
    menu.innerHTML = '<li class="dropdown-item disabled text-danger">Lỗi tải farms</li>';
  }
}

