
export function buildDynamicFormHTML(config, containerId, viewOnly = false) {
  const { fields = [], data = {}, isEdit = false } = config;

  const selected = (val, expected) => val === expected ? 'selected' : '';
  const checked = (val) => val === true || val === 'true' || val === 1 || val === '1' ? 'checked' : '';
  const disabled = viewOnly ? 'disabled' : '';
  const readonly = viewOnly ? 'readonly' : '';

  const formatDateForDisplay = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [y, m, d] = dateStr.split('-');
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }
    return dateStr;
  };

  const formatDateForInput = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    const [d, m, y] = dateStr.split('/');
    return (d && m && y) ? `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}` : '';
  };

  const getValue = (field) => {
    if (field.value !== undefined) return field.value;
    const val = data[field.name] ?? '';
    if (field.type === 'date') {
      return viewOnly ? formatDateForDisplay(val) : formatDateForInput(val);
    }
    return val;
  };

  const renderOption = (opt, value, field) => {
    if (typeof opt === 'object') {
      const hasImage = opt.image && !field.disableImages;
      const imageHTML = hasImage
        ? `<img src="${opt.image}" alt="${opt.label}" style="width: 20px; height: 20px; object-fit: cover; border-radius: 2px; margin-right: 8px;">`
        : '';

      return `<option value="${opt.value}" ${selected(value, opt.value)} data-image="${opt.image || ''}">${imageHTML}${opt.label}</option>`;
    }
    return `<option value="${opt}" ${selected(value, opt)}>${opt}</option>`;
  };

  const renderRadioOptions = (options, value, name) => {
    return options.map(opt => {
      const val = typeof opt === 'object' ? opt.value : opt;
      const label = typeof opt === 'object' ? opt.label : opt;
      return `
        <label class="form-check-label me-3">
          <input type="radio" name="${name}" value="${val}" class="form-check-input"
            ${checked(value, val)} ${disabled}>
          ${label}
        </label>
      `;
    }).join('');
  };

  const renderField = (field) => {
    const { name, label, type, required, options = [], min, max, placeholder = '' } = field;
    const value = getValue(field);

    if (field.viewOnlyField) {
      return `
        <div class="col-md-6 mb-3">
          <label class="form-label">${label}${required ? ' *' : ''}</label>
          <div class="form-control-plaintext">${value ?? ''}</div>
        </div>
      `;
    }

    switch (type) {
      case 'text':
      case 'email':
      case 'range':
      case 'password':
        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <input type="${type}" id="${name}" name="${name}" class="form-control"
              value="${value}" placeholder="${placeholder}"
              ${Object.entries(field.attrs || {}).map(([k, v]) => `${k}="${v}"`).join(' ')}
              ${required ? 'required' : ''} ${readonly} ${disabled}>
          </div>
        `;

      case 'number': {
        const stepAttr = field.attrs?.step || "any";
        const safeValue = (value !== null && value !== undefined && !isNaN(Number(value))) ? value : '';

        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <input type="number" id="${name}" name="${name}" class="form-control"
              value="${safeValue}" placeholder="${placeholder}"
              step="${stepAttr}"
              ${Object.entries(field.attrs || {})
            .filter(([k]) => k !== "step")
            .map(([k, v]) => `${k}="${v}"`)
            .join(' ')
          }
              ${required ? 'required' : ''} ${readonly} ${disabled}>
          </div>
        `;
      }

      case 'file': {
        let fileUrl = data?.[`${name}_url`] || value || '';

        // Nếu không phải URL tuyệt đối hay bắt đầu bằng / thì gắn thêm /media/
        if (fileUrl && !/^https?:\/\//.test(fileUrl) && !fileUrl.startsWith('/')) {
          fileUrl = `/media/${fileUrl}`;
        }

        const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(fileUrl);

        if (viewOnly) {
          if (!fileUrl) return '';
          const previewHTML = isImage
            ? `<a href="${fileUrl}" target="_blank">
                <img src="${fileUrl}" alt="Ảnh xem trước"
                  style="max-width: 100%; max-height: 200px; object-fit: contain; border: 1px solid #ccc; padding: 4px;">
              </a>`
            : `<a href="${fileUrl}" target="_blank" class="btn btn-outline-primary mt-2">📄 Xem file</a>`;

          return `
            <div class="col-md-6 mb-3">
              <label class="form-label">${label}</label><br/>
              ${previewHTML}
            </div>
          `;
        }

        const previewHTML = fileUrl
          ? isImage
            ? `<a href="${fileUrl}" target="_blank">
                <img src="${fileUrl}" alt="Ảnh đã tải"
                  style="max-width: 100%; max-height: 200px; object-fit: contain; border: 1px solid #ccc; padding: 4px;">
              </a>`
            : `<a href="${fileUrl}" target="_blank" class="btn btn-outline-primary mt-2">📄 File đã tải</a>`
          : '';

        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <input type="file" id="${name}" name="${name}" class="form-control"
              ${required ? 'required' : ''} ${disabled}>
            <div class="mt-2">${previewHTML}</div>
          </div>
        `;
      }

      case 'json':
        return `
          <div class="col-12 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <textarea id="${name}" name="${name}" class="form-control" rows="8"
              ${required ? 'required' : ''} ${readonly} ${disabled}>${typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</textarea>
          </div>
        `;

      case 'color':
        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <input type="color" id="${name}" name="${name}" class="form-control form-control-color"
              value="${value || '#000000'}" title="${label}" ${disabled} ${readonly} ${required ? 'required' : ''}>
          </div>
        `;

      case 'date':
        const dateInput = viewOnly
          ? `<input type="text" id="${name}" name="${name}" class="form-control" value="${value}" readonly disabled>`
          : `<input type="date" id="${name}" name="${name}" class="form-control" value="${value}" ${required ? 'required' : ''} ${readonly} ${disabled}>`;
        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            ${dateInput}
          </div>
        `;

      case 'textarea':
        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            <textarea id="${name}" name="${name}" class="form-control"
              ${required ? 'required' : ''} ${readonly} ${disabled}>${value}</textarea>
          </div>
        `;

      case 'checkbox':
        return `
          <div class="col-md-6 mb-3 form-check">
            <input type="checkbox" id="${name}" name="${name}" class="form-check-input"
              ${checked(value)} ${disabled}>
            <label class="form-check-label" for="${name}">${label}${required ? ' *' : ''}</label>
          </div>
        `;

      case 'radio':
        return `
          <div class="col-md-6 mb-3">
            <label class="form-label">${label}${required ? ' *' : ''}</label><br/>
            ${renderRadioOptions(options, value, name)}
          </div>
        `;

      case 'select': {
        const hasSearch = typeof field.searchApi === 'function' && !viewOnly;
        const searchBoxHTML = hasSearch
          ? `<input type="text" id="${name}_search" class="form-control mb-2" placeholder="${field.placeholder || 'Tìm kiếm...'}">`
          : '';

        const normalizedOptions = (Array.isArray(field.options) ? field.options :
          field.options instanceof Map ? Array.from(field.options.entries()).map(([value, label]) => ({ value, label })) :
            typeof field.options === 'object' && field.options !== null ? Object.entries(field.options).map(([value, label]) => ({ value, label })) :
              []
        );

        const hasImages = normalizedOptions.some(opt => opt.image) && !field.disableImages;
        const selectClass = hasImages ? 'form-select select-with-images' : 'form-select';

        const optionsHTML = normalizedOptions.map(opt => renderOption(opt, value, field)).join('');

        return `
          <div class="col-md-6 mb-3">
            <label for="${name}" class="form-label">${label}${required ? ' *' : ''}</label>
            ${searchBoxHTML}
            <select id="${name}" name="${name}" class="${selectClass}" ${disabled} ${required ? 'required' : ''}>
              <option value="">-- Chọn --</option>
              ${optionsHTML}
            </select>
          </div>
        `;
      }

      default:
        return '';
    }
  };

  const fieldsHTML = fields.map(renderField).join('');
  const submitBtn = !viewOnly
    ? `<div class="text-end mt-3"><button type="submit" class="btn btn-primary">${isEdit ? 'Lưu' : 'Thêm mới'}</button></div>`
    : '';

  return `<form id="${containerId}-form"><div class="row">${fieldsHTML}</div>${submitBtn}</form>`;
}

// Gán sự kiện submit và xử lý dữ liệu
export function bindDynamicFormSubmit(containerId, fields, onSubmit) {
  const form = document.getElementById(`${containerId}-form`);
  if (!form) return;

  form.onsubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const result = {};

    for (let [key, value] of formData.entries()) {
      const field = fields.find(f => f.name === key);
      if (field?.type === 'date' && /^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
        const [d, m, y] = value.split('/');
        value = `${y}-${m}-${d}`;
      }

      if (result[key]) {
        if (!Array.isArray(result[key])) result[key] = [result[key]];
        result[key].push(value);
      } else {
        result[key] = value;
      }
    }

    // Xử lý checkbox riêng
    fields.filter(f => f.type === 'checkbox').forEach(f => {
      result[f.name] = form.querySelector(`[name="${f.name}"]`)?.checked ?? false;
    });

    onSubmit(result);
  };
}

// Hàm tổng hợp: render + bind
export function renderDynamicFormSubMit(config, containerId, onSubmit, viewOnly = false) {
  const container = document.getElementById(containerId);
  if (!container) return console.error(`Không tìm thấy container với id: ${containerId}`);

  const html = buildDynamicFormHTML(config, containerId, viewOnly);
  container.innerHTML = html;

  if (!viewOnly) {
    bindDynamicFormSubmit(containerId, config.fields, onSubmit);
  }
}
