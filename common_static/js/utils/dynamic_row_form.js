// Hàm xử lý map nhận nhiều dạng map config khác nhau, trả về label duy nhất
function mapValueUnified(mappingConf, val, extra = {}) {
  if (!mappingConf) return null;

  const mappingConfs = Array.isArray(mappingConf) ? mappingConf : [mappingConf];

  for (const conf of mappingConfs) {
    if (!conf) continue;

    // 1. Object có source và extra tương ứng
    if (typeof conf === 'object' && !Array.isArray(conf) && conf.source && extra[conf.source]) {
      const valueKey = conf.valueKey || 'value';
      const labelKey = conf.labelKey || 'label';

      const item = extra[conf.source].find(i => i[valueKey] == val);
      if (item) return item[labelKey];
      if (conf.fallback !== undefined) return conf.fallback;
      continue;
    }

    // ✅ 2. Object dạng {value, label}
    if (typeof conf === 'object' && !Array.isArray(conf) && 'value' in conf && 'label' in conf) {
      if (conf.value == val) return conf.label;
      continue;
    }

    // 3. Object map key -> label
    if (typeof conf === 'object' && !Array.isArray(conf)) {
      if (conf[val] !== undefined && conf[val] !== null) return conf[val];
      continue;
    }
  }

  return null;
}

// Chuyển giá trị bất kỳ về định dạng dd/mm/yyyy
function formatDateUnified(input) {
  if (!input) return null;

  // Nếu là số timestamp
  if (typeof input === "number") {
    const d = new Date(input);
    if (!isNaN(d)) return d.toLocaleDateString("vi-VN"); // dd/mm/yyyy
  }

  // Nếu là object có {date: "..."}
  if (typeof input === "object") {
    const possible = input.date || input.value || input.raw;
    if (possible) return formatDateUnified(possible);
  }

  // Chuỗi ISO kiểu 2020-08-15 hoặc 2020-08-15T00:00:00Z
  if (/^\d{4}-\d{2}-\d{2}/.test(input)) {
    const d = new Date(input);
    if (!isNaN(d)) return d.toLocaleDateString("vi-VN");
  }

  // Chuỗi dd/mm/yyyy hoặc dd-mm-yyyy hoặc dd.mm.yyyy
  if (/^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{4}$/.test(input)) {
    let parts = input.split(/\/|\.|-/);
    const [d, m, y] = parts;
    return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
  }

  return input; // fallback nếu không parse được
}

export function renderDynamicRow(data, columns, extra = {}) {
  const getValue = (obj, path) =>
    path.split('.').reduce((o, key) => (o ? o[key] : undefined), obj);

  const safeText = (val, emptyText = '<span class="text-muted">Không có</span>') =>
    val === undefined || val === null || val === '' ? emptyText : val;

  const renderVisual = (val, visualConf) => {
    const {
      type = 'text',
      colors = { 1: 'bg-success', 0: 'bg-danger' },
      mapping = { 1: 'Có', 0: 'Không' },
      showText = true,
      tooltip = false,
      extra = {},   // thêm param extra để truyền dữ liệu hỗ trợ map nếu cần
    } = visualConf || {};

    // Gọi mapValueUnified để xử lý mapping đa dạng, fallback về val nếu không map được
    const label = mapValueUnified(mapping, val, extra) ??
      (typeof val === 'boolean' ? (val ? 'Có' : 'Không') : val);

    const colorClass = colors?.[val] || 'bg-secondary';

    switch (type) {
      case 'badge':
        return `<span class="badge ${colorClass}" ${tooltip ? `title="${label}"` : ''}>${showText ? label : ''}</span>`;
      case 'checkbox':
        return `
          <div class="form-check d-flex justify-content-center align-items-center m-0 p-0" style="height: 100%;">
            <input class="form-check-input position-static" type="checkbox" ${val ? 'checked' : ''} disabled>
          </div>
        `;
      default:
        return safeText(label);
    }
  };

  const renderCell = (col) => {
    const rawValue = getValue(data, col.key);
    let value = rawValue;
    const defaultImage = col.defaultImage || "/static/images/default/Image.jpg";

    if (col.valueType && typeof col.valueType === 'string') {
      value = `${value}${col.valueType}`;  // Nối chuỗi vào giá trị
    }

    // Map từ col.mapFromExtra (có thể nhiều dạng)
    if (col.mapFromExtra) {
      const mapped = mapValueUnified(col.mapFromExtra, rawValue, extra);
      if (mapped !== null) value = mapped;
    }

    // Map từ col.mapping (có thể nhiều dạng)
    if (col.mapping && rawValue !== undefined && rawValue !== null) {
      let mapKey = rawValue;

      if (col.mappingKey) {
        mapKey = getValue(rawValue, col.mappingKey);
      }

      const mapped = mapValueUnified(col.mapping, mapKey, extra);
      if (mapped !== null) {
        value = mapped;
      } else if (col.mappingFallback !== undefined) {
        value = col.mappingFallback;
      } else {
        value = mapKey;
      }
    }

    // Custom formatter
    if (typeof col.formatter === 'function') {
      value = col.formatter(value, data, extra);
      col.type = 'rawHtml';
    } else {
      value = safeText(value);
    }

    // Giới hạn độ dài chuỗi nếu có maxLength
    if (col.type !== 'rawHtml' && typeof value === 'string' && col.maxLength && value.length > col.maxLength) {
      const maxLen = col.maxLength || 300;
      const shortValue = value.slice(0, maxLen) + '...';
      // Hiển thị tooltip để xem đầy đủ nội dung
      value = `<span title="${value.replace(/"/g, '&quot;')}">${shortValue}</span>`;
    }

    // Visual display (badge/checkbox màu...)
    if (col.visual) {
      value = renderVisual(rawValue, { ...col.visual, extra });
    } else if (col.type === 'boolean') {
      value = renderVisual(rawValue, {
        type: 'badge',
        colors: col.colors,
        mapping: col.mapping,
        showText: true,
        extra
      });
    } else if (col.type === 'checkbox') {
      value = renderVisual(rawValue, {
        type: 'checkbox',
        colors: col.colors,
        mapping: col.mapping,
        showText: col.showText,
        tooltip: col.tooltip,
        extra
      });
    } else if (col.type === "date") {
      const formatted = formatDateUnified(rawValue);
      return `<td class="align-middle text-center">${safeText(formatted)}</td>`;
    } else if (col.type === 'link') {
      const href = getValue(data, col.hrefKey || col.key);
      value = href ? `<a href="${href}" target="_blank">${value}</a>` : safeText(value, col.emptyText);
    } else if (col.type === 'image') {
      if (value) {
        value = `
          <img src="${value}" 
              alt="Ảnh" 
              style="width:40px;height:40px;object-fit:cover;border-radius:4px;" />
        `;
      } else {
        value = defaultImage
          ? `
            <img src="${defaultImage}" 
                alt="Ảnh mặc định" 
                style="width:40px;height:40px;object-fit:cover;border-radius:4px;border:1px solid #ddd;" />
          `
          : safeText(null, col.emptyText || '<span class="text-muted">Không có file</span>');
      }
    } else if (col.type === 'file') {
      let fileUrl = getValue(data, col.urlKey || `${col.key}_url`) || getValue(data, col.key);

      if (fileUrl && !fileUrl.startsWith('/media/')) {
        fileUrl = `/media/${fileUrl}`;
      }

      if (!fileUrl) {
        value = col.emptyText
          ? `<span class="text-muted">${col.emptyText}</span>`
          : `<span class="text-muted">Không có file</span>`;
      } else {
        const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(fileUrl);
        value = isImage
          ? `<a href="${fileUrl}" target="_blank">
                <img src="${fileUrl}" alt="Ảnh" style="width:40px;height:40px;object-fit:cover;border-radius:4px;border:1px solid #ddd;" />
            </a>`
          : `<a href="${fileUrl}" target="_blank" class="btn btn-sm btn-outline-primary">📄 Xem file</a>`;
      }
    } else if (col.type === 'json') {
      try {
        const formattedJson = JSON.stringify(JSON.parse(value), null, 2);
        const uniqueId = `json-copy-${data.id}-${col.key}`;
        value = `
          <div style="position: relative; max-height: 100px; overflow-y: auto; background: #f8f9fa; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 0.85em; font-family: monospace; text-align: left;">
            <pre id="${uniqueId}" style="margin: 0;">${formattedJson}</pre>
            <button onclick="event.stopPropagation(); navigator.clipboard.writeText(document.getElementById('${uniqueId}').innerText)" 
              style="position: absolute; top: 5px; right: 5px; font-size: 0.75em; padding: 2px 6px; border: none; border-radius: 3px; cursor: pointer; background-color: #007bff; color: white;">
              Copy
            </button>
          </div>
        `;
      } catch (e) {
        value = safeText(value, '<span class="text-muted">[Không phải JSON hợp lệ]</span>');
      }
    } else if (col.type === 'badge') {
      value = renderVisual(rawValue, {
        type: 'badge',
        colors: col.visual?.colors || { default: 'bg-primary' },
        mapping: col.mapping,
        showText: col.visual?.showText ?? true,
        tooltip: col.visual?.tooltip || false,
        extra
      });
    } else if (col.type === 'textarea') {
      let text = rawValue ?? "";
      const preserve = col.preserveNewline ?? true;

      // Preserve newline
      if (preserve) {
        text = String(text).replace(/\n/g, "<br>");
      }

      const maxHeight = col.maxHeight || "80px";
      const maxWidth = col.maxWidth || col.width || "200px"; // hỗ trợ width hoặc maxWidth
      const minWidth = col.minWidth || "100px";

      // CSS chung chống tràn chữ
      const baseStyle = `
        max-height:${maxHeight};
        max-width:${maxWidth};
        min-width:${minWidth};
        overflow-y:auto;
        overflow-x:auto;
        word-wrap:break-word;
        white-space:pre-wrap;
      `;

      // Nếu có maxLength thì rút gọn + tooltip
      if (col.maxLength && text.length > col.maxLength) {
        const shortText = text.slice(0, col.maxLength) + "...";
        value = `
          <div style="${baseStyle}">
            <span title="${text.replace(/"/g, '&quot;')}">${shortText}</span>
          </div>`;
      } else {
        value = `<div style="${baseStyle}">${text}</div>`;
      }
      // col.type = 'rawHtml';
    } else if (col.type === 'rawHtml') {
      // Không escape, giữ nguyên value
    } else {
      value = safeText(value, col.emptyText);
    }

    return `<td class="${col.tdClass || 'align-middle'}">${value}</td>`;
  };

  const tds = columns.map(renderCell).join('');

  const actions = `
    <td class="align-middle text-center">
      <div class="d-flex flex-wrap justify-content-center gap-2">
        <button class="btn btn-sm btn-outline-secondary edit-btn" data-id="${data.id}">
          <i class="fas fa-edit"></i> Sửa
        </button>
        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${data.id}">
          <i class="fas fa-trash"></i> Xóa
        </button>
      </div>
    </td>
  `;

  return `<tr>${tds}${actions}</tr>`;
}
