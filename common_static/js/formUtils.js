/**
 * Lấy dữ liệu thô từ form, hỗ trợ checkbox, file, hidden...
 */
export function getRawDataFromForm(form) {
  const data = {};

  const allInputs = form.querySelectorAll('[name]');
  allInputs.forEach(input => {
    if (input.disabled) return;
    const name = input.name;
    const type = input.type;

    if (type === 'checkbox') {
      data[name] = input.checked ? 'true' : 'false';
    } else if (type === 'file') {
      const file = input.files[0];
      if (file && file.size > 0) data[name] = file;
    } else {
      data[name] = input.value;
    }
  });
  Object.keys(data).forEach((k) => {
    if (data[k] === undefined) {
      delete data[k];
    }
  });

  return data;
}


/**
 * Chuẩn hóa dữ liệu từ form: true/false, 1/0, number
 */
export function normalizeFormData(data, form, returnNumber = true) {
  const normalized = {};
  const inputs = Array.from(form.elements);

  const checkboxFields = new Set(
    inputs.filter(i => i.type === 'checkbox').map(i => i.name)
  );

  for (const key in data) {
    if (!data.hasOwnProperty(key)) continue;
    const rawValue = data[key];

    if (checkboxFields.has(key)) {
      const lower = (rawValue || '').toLowerCase().trim();
      if (['true', 'on', 'yes', '1'].includes(lower)) {
        normalized[key] = returnNumber ? 1 : true;
      } else {
        normalized[key] = returnNumber ? 0 : false;
      }
    } else {
      normalized[key] = rawValue;
    }
  }

  return normalized;
}

/**
 * Chuyển giá trị về boolean hoặc số nếu có thể
 */
export function normalizeBooleanValue(value, returnNumber = false) {
  if (typeof value === 'boolean') return returnNumber ? (value ? 1 : 0) : value;

  if (typeof value === 'number') {
    return returnNumber ? value : value === 1;
  }

  if (typeof value === 'string') {
    const v = value.toLowerCase().trim();
    if (['true', 'on', 'yes', '1'].includes(v)) return returnNumber ? 1 : true;
    if (['false', 'off', 'no', '0', ''].includes(v)) return returnNumber ? 0 : false;
    if (!isNaN(v)) return returnNumber ? Number(v) : Number(v);
  }

  return returnNumber ? 0 : false;
}

/**
 * So sánh dữ liệu mới và cũ, chỉ lấy ra các field thay đổi
 */
export function getChangedFieldsFromForm(oldData, newData, rawKeys = []) {

  const changedFields = {};

  for (const key in newData) {
    if (!newData.hasOwnProperty(key)) continue;

    if (!rawKeys.includes(key)) continue;

    const oldVal = normalizeCompareValue(oldData[key]);
    const newVal = normalizeCompareValue(newData[key]);

    if (oldVal !== newVal) {
      changedFields[key] = newData[key];
    }
  }

  return changedFields;
}

/**
 * Chuẩn hóa giá trị để so sánh chính xác (kể cả số, boolean, string)
 */
function normalizeCompareValue(val) {
  if (val === null || val === undefined) return '';

  if (typeof val === 'boolean') return val ? 1 : 0;

  if (typeof val === 'number') return val;

  if (typeof val === 'string') {
    const trimmed = val.trim().toLowerCase();
    if (trimmed === '') return '';

    // Với checkbox, so sánh chuỗi phổ biến thành số 1 hoặc 0
    if (['true', 'on', 'yes', '1'].includes(trimmed)) return 1;
    if (['false', 'off', 'no', '0'].includes(trimmed)) return 0;

    // Nếu chuỗi là số thì trả về số
    if (!isNaN(trimmed)) return Number(trimmed);

    return trimmed;
  }

  return val;
}



