// crudListPage.js
import { renderPagination } from '/static/js/pagination.js';
import { showAlert } from '/static/js/alerts.js';

export function renderCrudTemplate({ title, addButtonLabel, toolbarButtons = [] }) {
  const extraButtonsHtml = toolbarButtons.join('\n');

  return `
    <div class="container crud-list-container" style="margin-top:0px;">

      <!-- Hàng 1: Tiêu đề và các nút chính -->
      <div class="d-flex justify-content-between align-items-center flex-wrap mb-2">
        <div>
          <button class="btn btn-outline-primary btn-sm" id="back-btn">
            <i class="fas fa-arrow-left me-1"></i> Quay lại
          </button>
        </div>

        <h2 class="m-0 text-center flex-grow-1" style="font-size: 1.5rem;">${title}</h2>

        <div>
          <button class="btn btn-success btn-sm" id="add-item-btn">
            <i class="fas fa-plus me-1"></i> ${addButtonLabel}
          </button>
        </div>
      </div>

      <!-- Hàng 2: Toolbar + Search -->
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">

        <!-- Các nút chức năng -->
        <div class="d-flex flex-wrap gap-2">
          ${extraButtonsHtml}
        </div>

        <!-- Search -->
        <div class="input-group input-group-sm" style="max-width: 280px;">
          <input type="search" class="form-control rounded-start shadow-none" id="search-input" placeholder="Tìm kiếm..." aria-label="Search" />
          <button class="btn btn-primary rounded-end" id="search-btn" type="button" aria-label="Search">
            <i class="fas fa-search"></i>
          </button>
        </div>
      </div>

      <!-- Bảng responsive với viền và hover -->
      <div class="crud-table-container table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
          <thead id="crud-table-head" class="table-light"></thead>
          <tbody id="crud-table-body">
            <tr><td colspan="10" class="text-center">Đang tải...</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Phân trang -->
      <div class="pagination d-flex justify-content-center mt-3"></div>

      <!-- Modal -->
      <div id="crud-modal" class="modal" style="display:none;">
        <div class="modal-content p-4 bg-white rounded shadow position-relative" style="max-width:800px; margin:5% auto;">
          <button class="close-btn btn btn-light position-absolute top-0 end-0 m-3">&times;</button>
          <h2 id="modal-title" class="mb-3">Chi tiết</h2>
          <div id="modal-body"></div>
        </div>
      </div>
    </div>
  `;
}

// Trong bindCrudEvents
export function bindCrudEvents({ root, state, loadData, openModal }) {
  const searchInput = root.querySelector('#search-input');
  const searchBtn = root.querySelector('#search-btn');
  const addBtn = root.querySelector('#add-item-btn');
  const modal = root.querySelector('#crud-modal');
  const closeBtn = modal.querySelector('.close-btn');
  const backBtn = root.querySelector('#back-btn');

  let searchTimeout;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.filters.search = searchInput.value.trim() || undefined;
      state.currentPage = 1;
      loadData();
    }, 500);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      clearTimeout(searchTimeout);
      state.filters.search = searchInput.value.trim() || undefined;
      state.currentPage = 1;
      loadData();
    }
  });

  searchBtn.addEventListener('click', () => {
    clearTimeout(searchTimeout);
    state.filters.search = searchInput.value.trim() || undefined;
    state.currentPage = 1;
    loadData();
  });

  backBtn.addEventListener('click', () => history.back());
  addBtn.addEventListener('click', () => openModal(null));
  closeBtn.addEventListener('click', () => modal.style.display = 'none');
  window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
  });
}

export async function renderCrudDataList({
  root,
  api,
  state,
  renderRow,
  columns,
  onEdit,
  onDelete,
  onRowClick = () => { },
  forceRefresh = false
}) {
  const tbody = root.querySelector('#crud-table-body');
  const thead = root.querySelector('#crud-table-head');
  tbody.innerHTML = `<tr><td colspan="${columns.length}" class="text-center"><div class="spinner-border text-primary"></div></td></tr>`;

  thead.innerHTML = `<tr>${columns.map(col => `<th class="align-middle">${col}</th>`).join('')}<th class="text-center">Hành động</th></tr>`;

  try {
    const res = await api.list(state.filters, state.currentPage, state.pageSize, { forceRefresh });
    state.res = res;
    const items = res.items || res.data || res.results || [];
    state.data = items;

    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="${columns.length + 1}" class="text-center">Không có dữ liệu.</td></tr>`;

      // QUAN TRỌNG: Vẫn render phân trang khi không có dữ liệu
      const totalItems = res.total || res.count || res.total_count || 0;
      const pageSize = res.page_size || state.pageSize || 10;
      const totalPages = Math.ceil(totalItems / pageSize);

      renderPagination(root, totalPages, state.currentPage, async (newPage) => {
        state.currentPage = newPage;
        await renderCrudDataList({ root, api, state, renderRow, columns, onEdit, onDelete, onRowClick });
      });

      return;
    }

    const extraActionHandlers = [];

    let rowsHtml = items.map(item => {
      const rowResult = renderRow(item, state);

      let rowHtml = '';
      if (typeof rowResult === 'string') {
        rowHtml = rowResult;
      } else if (rowResult && typeof rowResult === 'object') {
        rowHtml = rowResult.rowHtml || '';

        if (Array.isArray(rowResult.actions)) {
          rowResult.actions.forEach(action => {
            extraActionHandlers.push({
              selector: action.selector,
              handler: action.handler,
              id: item.id
            });
          });
        }
      } else {
        console.warn('⚠️ renderRow() trả về không hợp lệ:', rowResult);
      }

      return rowHtml.replace('<tr', `<tr class="data-row" data-id="${item.id}"`);
    }).join('');

    const missingCount = state.pageSize - items.length;
    for (let i = 0; i < missingCount; i++) {
      rowsHtml += `<tr><td colspan="${columns.length + 1}" style="height: 60px;"></td></tr>`;
    }

    tbody.innerHTML = rowsHtml;

    // Nút sửa
    tbody.querySelectorAll('.edit-btn').forEach(btn =>
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onEdit(btn.dataset.id);
      })
    );

    // Trong phần xử lý nút xóa
    tbody.querySelectorAll('.delete-btn').forEach(btn =>
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm('Bạn có chắc chắn muốn xóa?')) {
          try {
            const res = await api.delete(btn.dataset.id);

            if (res.detail) {
              showAlert('info', res.detail);
            } else {
              showAlert('success', 'Xóa thành công!');
            }

            // 🚨 Kiểm tra nếu xóa item cuối cùng của trang
            const currentItems = state.data || [];
            const isLastItemOnPage = currentItems.length === 1;
            const isLastPage = state.currentPage === Math.ceil((state.res.total - 1) / state.pageSize);

            if (isLastItemOnPage && !isLastPage && state.currentPage > 1) {
              // Nếu xóa item cuối cùng của trang (không phải trang cuối) → giữ nguyên trang
              await renderCrudDataList({ root, api, state, renderRow, columns, onEdit, onDelete, onRowClick });
            } else {
              // Ngược lại, giữ nguyên trang (có thể reload trang hiện tại)
              await renderCrudDataList({ root, api, state, renderRow, columns, onEdit, onDelete, onRowClick });
            }
          } catch (err) {
            showAlert('error', 'Xóa thất bại.');
            console.error(err);
          }
        }
      })
    );

    // Gắn sự kiện dòng
    tbody.querySelectorAll('.data-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (
          e.target.closest('.edit-btn') ||
          e.target.closest('.delete-btn')
        ) return;

        const id = row.dataset.id;
        onRowClick(id);
      });
    });

    // Gắn các custom action
    extraActionHandlers.forEach(({ selector, handler }) => {
      const btn = tbody.querySelector(selector);
      if (btn && typeof handler === 'function') {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          handler(e);
        });
      }
    });

    // PHÂN TRANG - QUAN TRỌNG: Sử dụng state.currentPage thay vì biến page
    const totalItems = res.total || res.count || res.total_count || items.length;
    const pageSize = res.page_size || state.pageSize || 10;
    const totalPages = Math.ceil(totalItems / pageSize);

    // SỬA: Truyền state.currentPage thay vì biến page
    renderPagination(root, totalPages, state.currentPage, async (newPage) => {
      // Validate trang hợp lệ
      if (newPage < 1) newPage = 1;
      if (newPage > totalPages) newPage = totalPages;

      state.currentPage = newPage;
      await renderCrudDataList({ root, api, state, renderRow, columns, onEdit, onDelete, onRowClick });
    });

    return { data: items, res };
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="${columns.length + 1}" class="text-danger text-center">Không thể tải dữ liệu.</td></tr>`;
    console.error(error);
  }
}
