// common_static/js/components/widgetComponent.js

/**
 * Tạo widget dạng thẻ thông tin đơn giản
 * @param {Object} options
 * @param {string} options.icon - class icon fontawesome
 * @param {string} options.label - Tiêu đề ngắn
 * @param {string|number} options.value - Giá trị hiển thị
 * @param {string} [options.color='primary'] - Màu sắc bootstrap (primary, success, info, danger...)
 * @returns {HTMLElement}
 */
import { importModules } from '/static/js/utils/importModules.js';

let fetchWithAuth;

// Simple cache implementation
const safeFetchCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; 

class CacheEntry {
  constructor(data, timestamp = Date.now()) {
    this.data = data;
    this.timestamp = timestamp;
  }
  
  isExpired() {
    return Date.now() - this.timestamp > CACHE_TTL;
  }
}

export async function safeFetch(url, extractor, defaultValue = 'N/A') {
  await importModules([{
    path:'/static/js/auth.js',
    assign: m => (fetchWithAuth = m.fetchWithAuth)
  }]);

  // Tạo cache key
  const cacheKey = `${url}::${extractor.toString()}`;
  
  // Kiểm tra cache
  const cached = safeFetchCache.get(cacheKey);
  if (cached && !cached.isExpired()) {
    return cached.data;
  }

  try {
    const response = await fetchWithAuth(url);
    if (!response) {
      return defaultValue;
    }
    const data = await response.json();

    try {
      const result = extractor(data);
      
      // Lưu vào cache
      safeFetchCache.set(cacheKey, new CacheEntry(result));
      
      return result;
    } catch (extractionError) {
      console.warn(`Lỗi khi xử lý dữ liệu từ ${url}:`, extractionError);
      return defaultValue;
    }
  } catch (fetchError) {
    console.warn(`Không lấy được dữ liệu từ ${url}:`, fetchError);
    return defaultValue;
  }
}

export function createInfoWidget({ icon, label, value, color = 'primary' }) {
  const card = document.createElement('div');
  card.className = `card text-${color} border-${color} mb-3 shadow-sm`;

  card.innerHTML = `
    <div class="card-body d-flex align-items-center">
      <i class="fa-solid ${icon} fa-2x me-3"></i>
      <div>
        <div class="fs-6 fw-semibold">${label}</div>
        <div class="fs-5 fw-bold">${value}</div>
      </div>
    </div>
  `;

  return card;
}

/**
 * Tạo container lưới widget
 * @returns {HTMLElement}
 */
export function createWidgetGrid() {
  const container = document.createElement('div');
  container.className = 'row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4';
  return container;
}

/**
 * Tạo widget biểu đồ placeholder (có thể thay bằng chart sau)
 * @param {string} title
 * @param {string} [id] - ID container để gắn biểu đồ
 * @returns {HTMLElement}
 */
export function createChartWidget(title, id = '') {
  const div = document.createElement('div');
  div.className = 'card shadow-sm';
  div.innerHTML = `
    <div class="card-header fw-semibold">${title}</div>
    <div class="card-body">
      <canvas id="${id}" style="width:100%;height:200px;"></canvas>
    </div>
  `;
  return div;
}