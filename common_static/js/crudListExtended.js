import { importModules } from './utils/importModules.js';

let getRawDataFromForm, normalizeFormData, getChangedFieldsFromForm;
let renderCrudTemplate, bindCrudEvents, renderCrudDataList;
let setupExportButtons, setupFarmFilter, populateFarmOptions;
let showAlert;

async function loadAllModules() {
  await importModules([
    {
      path: '/static/js/crudListPage.js',
      assign: (mod) => {
        renderCrudTemplate = mod.renderCrudTemplate;
        bindCrudEvents = mod.bindCrudEvents;
        renderCrudDataList = mod.renderCrudDataList;
      }
    },
    {
      path: '/static/js/alerts.js',
      assign: (mod) => {
        showAlert = mod.showAlert;
      }
    },
    {
      path: '/static/js/formUtils.js',
      assign: (mod) => {
        getRawDataFromForm = mod.getRawDataFromForm;
        normalizeFormData = mod.normalizeFormData;
        getChangedFieldsFromForm = mod.getChangedFieldsFromForm;
      }
    },
    {
      path: '/static/js/utils/filterUtils.js',
      assign: (mod) => {
        setupExportButtons = mod.setupExportButtons;
        setupFarmFilter = mod.setupFarmFilter;
        populateFarmOptions = mod.populateFarmOptions;
      }
    }
  ]);
}

await loadAllModules();

export async function initCrudPage({
  root,
  title,
  addButtonLabel,
  api,
  columns,
  renderRow,
  renderForm,
  fetchExtraData = async () => ({}),
  onRowClick,
  toolbarButtons = [],
  filterHandlers = null,
  state = null,
  enableExport = false,
  enableFarmFilter = false,
}) {
  let isLoading = false;
  let extraData = {};

  try {
    extraData = await fetchExtraData();
  } catch (error) {
    console.warn('❌ Lỗi khi lấy extraData:', error);
  }

  if (!Array.isArray(toolbarButtons)) {
    toolbarButtons = [];
  }

  // 👉 Auto thêm nút export/farm nếu bật flag
  if (enableExport) {
    toolbarButtons.unshift(`
      <div class="btn-group">
        <button class="btn btn-outline-info btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
          <i class="fas fa-file-export me-1"></i> Xuất dữ liệu
        </button>
        <ul class="dropdown-menu">
          <li><a class="dropdown-item export-option" data-format="csv" href="#">Xuất CSV</a></li>
          <li><a class="dropdown-item export-option" data-format="xlsx" href="#">Xuất Excel</a></li>
          <li><a class="dropdown-item export-option" data-format="json" href="#">Xuất JSON</a></li>
        </ul>
      </div>
    `);
  }

  if (enableFarmFilter) {
    const exportIndex = toolbarButtons.findIndex(html => html.includes('btn-group'));

    if (exportIndex !== -1) {
      toolbarButtons.splice(exportIndex + 1, 0, `
          <div class="dropdown d-inline-block" id="farms-filter-wrapper">
              <button class="btn btn-sm btn-outline-primary dropdown-toggle" 
                      type="button"
                      id="farms-filter-btn"
                      data-bs-toggle="dropdown"
                      aria-expanded="false">
                  Chọn trang trại
              </button>

              <ul class="dropdown-menu p-0"
                  id="farms-filter"
                  style="max-height: 280px; overflow-y: auto;">
                  <!-- items sẽ được populate bởi JS -->
              </ul>
          </div>
      `);
    } else {
      toolbarButtons.unshift(`
          <div class="dropdown d-inline-block" id="farms-filter-wrapper">
              <button class="btn btn-sm btn-outline-primary dropdown-toggle" 
                      type="button"
                      id="farms-filter-btn"
                      data-bs-toggle="dropdown"
                      aria-expanded="false">
                  Chọn trang trại
              </button>

              <ul class="dropdown-menu p-0"
                  id="farms-filter"
                  style="max-height: 280px; overflow-y: auto;">
                  <!-- items sẽ được populate bởi JS -->
              </ul>
          </div>
      `);
    }
  }

  root.innerHTML = renderCrudTemplate({ title, addButtonLabel, toolbarButtons });

  if (!state) {
    state = {
      currentPage: 1,
      pageSize: 10,
      filters: {}
    };
  }

  if (typeof filterHandlers === 'function') {
    filterHandlers({ root, state, loadData });
  }

  if (enableExport && api.export) {
    setupExportButtons({ root, state, exportFn: api.export, showAlert });
  }

  if (enableFarmFilter && api.FarmAPI) {
    setupFarmFilter({ root, state, loadData });
    await populateFarmOptions({ root, FarmAPI: api.FarmAPI, state, loadData });
  }

  if (typeof onRowClick === 'function') {
    const originalOnRowClick = onRowClick;
    onRowClick = (id) => originalOnRowClick(id, state);
  } else {
    onRowClick = (id) => openModal(id, true);
  }

  async function loadData(options = {}) {
    if (isLoading) return;
    isLoading = true;
    try {
      const extraData = await fetchExtraData();

      const result = await renderCrudDataList({
        root,
        api,
        state,
        renderRow: (item, state) => renderRow(item, state, extraData, loadData),
        columns,
        onEdit: (id) => openModal(id, false, extraData),
        onDelete: (id) => api.delete(id),
        onRowClick: (id) => onRowClick(id, state),
        forceRefresh: options.forceRefresh || false
      });

      if (!result) throw new Error("Không có dữ liệu trả về từ renderCrudDataList.");

      const { data, res } = result;
      state.data = data || [];
      state.res = res || {};
    } catch (error) {
      console.error("❌ Lỗi khi load data:", error);
      showAlert("info", "Không có dữ liệu. Vui lòng thử lại sau.");
    } finally {
      isLoading = false;
    }
  }

  async function openModal(id = null, viewOnly = false, extra = null) {
    const modal = root.querySelector('#crud-modal');
    const modalTitle = modal.querySelector('#modal-title');
    const modalBody = modal.querySelector('#modal-body');

    const isEdit = !!id;
    let item = {};

    try {
      if (isEdit) {
        item = await api.getById(id);
      }
    } catch (error) {
      showAlert('warning', 'Không thể tải dữ liệu.');
      console.error(error);
      return;
    }

    if (!extra) {
      extra = await fetchExtraData(id, item);
    }

    modalTitle.textContent = viewOnly
      ? 'Xem chi tiết'
      : isEdit
        ? 'Sửa'
        : 'Thêm mới';

    modalBody.innerHTML = renderForm(item, extra, viewOnly, state);
    modal.style.display = 'block';

    if (viewOnly) {
      modal.querySelector('.close-btn').addEventListener('click', () => modal.style.display = 'none');
      return;
    }

    setTimeout(() => {
      const form = modal.querySelector('form');
      if (form) {
        const containerId = state.containerId;
        const searchConfig = window[`${containerId}_searchConfig`];

        if (searchConfig && searchConfig.fields) {
          bindSearchFunctionality(searchConfig.fields, searchConfig.extraData || extra);
        } else {

        }
      }
    }, 100);

    const form = modal.querySelector('form');
    form.addEventListener('submit', async (e) => {
      await handleFormSubmit({
        form,
        isEdit,
        id,
        item,
        api,
        showAlert,
        modal,
        event: e,
        loadData
      });
    });
  }

  async function handleFormSubmit({ form, isEdit, id, item, api, showAlert, modal, event, loadData }) {
    event.preventDefault();

    // Thêm trạng thái loading
    let submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Đang xử lý...`;

    // Xóa lỗi cũ
    form.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      return showAlert('info', 'Vui lòng điền đầy đủ các trường bắt buộc.');
    }

    try {
      const rawFormData = getRawDataFromForm(form);
      const rawKeys = Object.keys(rawFormData);
      let normalizedNewData = normalizeFormData(rawFormData, form);
      const changedFields = getChangedFieldsFromForm(item, normalizedNewData, rawKeys);
      normalizedNewData = cleanEmptyStringsToNull(normalizedNewData);

      for (const key in changedFields) {
        if (typeof changedFields[key] === 'string' && changedFields[key].trim() === '') {
          changedFields[key] = null;
        }
      }

      if (isEdit && Object.keys(changedFields).length === 0) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
        return showAlert('info', 'Không có thay đổi nào.');
      }

      let newItem;
      let res;
      if (isEdit) {
        res = await api.update(id, changedFields);
      } else {
        res = await api.create(normalizedNewData);
      }

      if (res.detail) {
        showAlert('info', res.detail || (isEdit ? 'Yêu cầu sửa đã gửi phê duyệt.' : 'Yêu cầu tạo đã gửi phê duyệt.'));
        // Không cập nhật newItem nếu chỉ pending
      } else {
        // Xử lý thành công bình thường
        newItem = isEdit ? { ...item, ...changedFields } : res.data;
        showAlert('success', isEdit ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
      }
      modal.style.display = 'none';
      // state.currentPage = 1;
      await loadData();
    } catch (error) {
      console.error("❌ Lỗi khi submit form:", error);

      if (error.data && typeof error.data === 'object') {
        for (const [fieldName, messages] of Object.entries(error.data)) {
          const input = form.querySelector(`[name="${fieldName}"]`);
          if (!input) continue;

          input.classList.add('is-invalid');

          const errorDiv = document.createElement('div');
          errorDiv.className = 'invalid-feedback';
          errorDiv.style.display = 'block';
          errorDiv.textContent = Array.isArray(messages) ? messages.join(', ') : messages;

          input.insertAdjacentElement('afterend', errorDiv);
        }

        const firstErrorInput = form.querySelector('.is-invalid');
        if (firstErrorInput) {
          firstErrorInput.focus();
          firstErrorInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

      } else {
        showAlert('warning', error.message || 'Lỗi khi lưu dữ liệu. Vui lòng thử lại.');
      }
    } finally {
      // Hoàn trả trạng thái nút submit
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  }


  bindCrudEvents({
    root,
    state,
    loadData,
    openModal
  });

  state.reload = () => loadData({ forceRefresh: true });
  await loadData();
  return { loadData };
}


function cleanEmptyStringsToNull(data) {
  const cleaned = {};
  for (const key in data) {
    if (!data.hasOwnProperty(key)) continue;

    // Nếu value là chuỗi rỗng, chuyển thành null
    if (typeof data[key] === 'string' && data[key].trim() === '') {
      cleaned[key] = null;
    } else {
      cleaned[key] = data[key];
    }
  }
  return cleaned;
}

function bindSearchFunctionality(fieldsConfig, extraData) {

  if (!fieldsConfig || !Array.isArray(fieldsConfig)) {
    console.warn('❌ fieldsConfig không hợp lệ:', fieldsConfig);
    return;
  }

  fieldsConfig.forEach(field => {

    // THÊM: Kiểm tra xem searchApi có phải là function không
    if (typeof field.searchApi !== 'function') {
      console.warn(`❌ searchApi của field ${field.name} không phải là function:`, typeof field.searchApi);
      return;
    }

    if (field.type === 'select' && field.searchApi && !field.disabled) {
      const searchInput = document.getElementById(`${field.name}_search`);
      const select = document.getElementById(field.name);

      if (!searchInput || !select) {
        console.warn(`❌ Không tìm thấy search input hoặc select cho field: ${field.name}`);
        return;
      }

      let debounceTimer;
      const valueKey = field.optionValueKey || 'value';
      const labelKey = field.optionLabelKey || 'label';
      const currentValue = select.value;

      searchInput.addEventListener('input', async function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          const keyword = searchInput.value.trim();

          try {
            const results = await field.searchApi(keyword, extraData || {});
            updateSelectOptions(select, results, valueKey, labelKey, currentValue, field);
          } catch (error) {
            console.error(`❌ Search error for ${field.name}:`, error);
          }
        }, 500);
      });

      function updateSelectOptions(selectElement, options, valKey, lblKey, currentVal, fieldConfig) {
        selectElement.innerHTML = '<option value="">-- Chọn --</option>';

        if (Array.isArray(options)) {
          options.forEach(item => {
            const option = document.createElement('option');
            option.value = item[valKey];

            // THÊM: Kiểm tra và thêm ảnh nếu có
            const hasImage = item.image && !fieldConfig.disableImages;
            if (hasImage) {
              option.innerHTML = `
                <img src="${item.image}" alt="${item[lblKey]}"
                    style="width: 20px; height: 20px; object-fit: cover; border-radius: 2px; margin-right: 8px;">
                ${item[lblKey]}
              `;
            } else {
              option.textContent = item[lblKey];
            }

            // THÊM: Lưu URL ảnh vào data attribute để sử dụng sau
            if (item.image) {
              option.setAttribute('data-image', item.image);
            }

            if (item[valKey] == currentVal) {
              option.selected = true;
            }
            selectElement.appendChild(option);
          });
        }
      }

      // Load initial data on focus
      searchInput.addEventListener('focus', function () {
        if (select.options.length <= 1 && searchInput.value.trim() === '') {
          searchInput.dispatchEvent(new Event('input'));
        }
      });

      setTimeout(() => {
        if (select.options.length <= 1) {
          searchInput.dispatchEvent(new Event('input'));
        }
      }, 200);
    }
  });
}