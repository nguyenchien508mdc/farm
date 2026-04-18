
import { fetchWithAuth } from '/static/js/auth.js';

class BaseAPI {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  _buildURL(path = '') {
    return `${this.baseURL}${path}`.replace(/([^:]\/)\/+/g, '$1');
  }

  /**
   * @param {string} method Phương thức HTTP (GET, POST, PUT, DELETE,...)
   * @param {string} path Đường dẫn API, tính từ baseURL
   * @param {object|FormData|null} data Dữ liệu gửi kèm trong yêu cầu
   * @param {object} options Các tùy chọn bổ sung
   * @param {boolean} [options.isFormData] - Ép kiểu dữ liệu gửi đi thành FormData
   * @param {string} [options.contentType] - Ghi đè header Content-Type
   * @param {string} [options.responseType='json'] - Kiểu dữ liệu phản hồi: 'json'|'text'|'blob'|'arrayBuffer'
   * @param {number} [options.timeout=60000] - Thời gian chờ (timeout) tính bằng ms
   * @param {number} [options.retry=0] - Số lần thử lại khi thất bại
   * @param {boolean} [options.debug=false] - Bật/tắt ghi log debug
   * @param {AbortSignal} [options.signal] - Tín hiệu để hủy bỏ yêu cầu
   */

  async _request(method, path = '', data = null, options = {}) {
    const currentFarmId = options.currentFarmId || localStorage.getItem('currentFarmId');
    const responseType = options.responseType || 'json';
    const timeout = options.timeout ?? 60000;
    const retryCount = options.retry || 0;
    const debug = options.debug || false;

    let isFormData = options.isFormData || false;
    let body = data;

    if (data && typeof data === 'object' && !(data instanceof FormData)) {
      const hasFile = Object.values(data).some(
        val => val instanceof File || val instanceof Blob
      );

      if (hasFile) {
        isFormData = true;
        const formData = new FormData();
        for (const [key, value] of Object.entries(data)) {
          if (value !== undefined && value !== null) {
            formData.append(key, value);
          }
        }
        body = formData;
      }
    }

    const headers = {
      ...options.headers,
    };

    if (!isFormData) {
      headers['Content-Type'] = options.contentType || 'application/json';
    }

    if (currentFarmId) {
      headers['X-Farm-Id'] = currentFarmId;
    }

    const controller = new AbortController();
    const signal = options.signal || controller.signal;

    const config = {
      method,
      headers,
      credentials: 'include',
      signal,
      ...options
    };

    if (body && method !== 'GET' && method !== 'HEAD') {
      config.body = isFormData ? body : JSON.stringify(body);
    }

    const fetchWithTimeout = (url, config, timeout) => {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          controller.abort();
          reject(new Error('Request timeout'));
        }, timeout);

        fetchWithAuth(url, config)
          .then(res => {
            clearTimeout(timer);
            resolve(res);
          })
          .catch(err => {
            clearTimeout(timer);
            reject(err);
          });
      });
    };

    const tryFetch = async (attempt = 0) => {
      try {
        const url = this._buildURL(path);
        if (debug) {
          console.log(`[BaseAPI] Attempt #${attempt + 1}: ${method} ${url}`, config);
        }
        const response = await fetchWithTimeout(url, config, timeout);

        if (!response) throw new Error('No response received');
        if (response.status === 204) return null;

        let result;
        switch (responseType) {
          case 'text':
            result = await response.text();
            break;
          case 'blob':
            result = await response.blob();
            break;
          case 'arrayBuffer':
            result = await response.arrayBuffer();
            break;
          default:
            result = await response.json();
        }

        if (!response.ok) {
          throw {
            status: response.status,
            data: result,
            message:
              result?.detail ||
              result?.error ||
              `Request failed with status ${response.status}`
          };
        }

        if (debug) {
          console.log(`[BaseAPI] Response:`, result);
        }

        return result;
      } catch (error) {
        if (debug) {
          console.error(`[BaseAPI] Attempt #${attempt + 1} failed:`, error);
        }
        // Retry on network errors or 5xx
        const shouldRetry =
          attempt < retryCount &&
          (error.status === undefined || (error.status >= 500 && error.status < 600));
        if (shouldRetry) {
          return tryFetch(attempt + 1);
        }
        throw this._normalizeError(error);
      }
    };

    return tryFetch();
  }

  _normalizeError(error) {
    if (error instanceof Error) return error;
    const err = new Error(error.message || 'Unknown error occurred');
    err.status = error.status;
    err.data = error.data;
    return err;
  }

  async list(filters = {}, page = 1, pageSize = 10, options = {}) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) {
      if (v !== undefined && v !== null && v !== '') params.append(k, v);
    }
    params.append('page', page);
    params.append('page_size', pageSize);
    return this._request('GET', `?${params.toString()}`, null, options);
  }

  async update(id, dataObj, options = {}) {
    if (!id) throw new Error('ID is required');
    return this._request('PUT', `${id}/`, dataObj, options);
  }

  async partial_update(id, partialDataObj, options = {}) {
    if (!id) throw new Error('ID is required');
    return this._request('PATCH', `${id}/`, partialDataObj, options);
  }

  async delete(id, options = {}) {
    if (!id) throw new Error('ID is required');
    return this._request('DELETE', `${id}/`, null, options);
  }
  async create(dataObj, options = {}) {
    const filteredData = Object.fromEntries(
      Object.entries(dataObj).filter(([_, value]) => value !== null && value !== '')
    );
    return this._request('POST', '', filteredData, options);
  }

  async tableInfo(options = {}) {
    return this._request('GET', 'table-info/', options);
  }

  async export(filters = {}, format = 'json') {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params.append(key, value);
      }
    });
    params.append('file_format', format);
    return this._request('GET', `export/?${params.toString()}`, null, {
      responseType: 'blob',
    });
  }

  async importFile(file, fileType = null) {
    const formData = new FormData();
    formData.append('file', file);

    // Nếu không truyền fileType thì lấy từ extension file
    if (!fileType) {
      const ext = file.name.split('.').pop().toLowerCase();
      fileType = ext;
    }
    formData.append('file_type', fileType);

    return this._request('POST', 'import-file/', formData, { isFormData: true });
  }

  async check_all_warnings(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params.append(key, value);
      }
    });

    return this._request('GET', `check-all-warnings/?${params.toString()}`, null);
  }

}

export default BaseAPI;
