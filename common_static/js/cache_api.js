import BaseAPI from './base_api.js';
import cacheStore from './utils/cache/cache_store.js';

class CachedAPI extends BaseAPI {
  constructor(baseURL, {
    listTTL = 60 * 1000,
    getByIdTTL = 30 * 1000,
    namespace = null
  } = {}) {
    super(baseURL);
    this._listTTL = listTTL;
    this._getByIdTTL = getByIdTTL;
    this.namespace = namespace || baseURL; // fallback nếu không set namespace rõ ràng
  }

  _getListCache() {
    // Lấy cache list với TTL riêng biệt
    return cacheStore.getCache(`${this.namespace}::list`, this._listTTL);
  }

  _getByIdCache() {
    // Lấy cache byId với TTL riêng biệt
    return cacheStore.getCache(`${this.namespace}::byId`, this._getByIdTTL);
  }

  async list(filters = {}, page = 1, pageSize = 10, options = {}) {
    const filterKeyParts = Object.keys(filters)
      .sort()
      .map(key => `${key}:${filters[key]}`)
      .join('|');

    const key = `filters:${filterKeyParts}|page:${page}|pageSize:${pageSize}`;

    // Tính TTL theo logic
    const hasSearch = 'search' in filters && typeof filters.search === 'string' && filters.search.trim() !== '';
    const hasOtherFilters = Object.keys(filters).length > 0 && !hasSearch;

    let ttl = this._listTTL; // default 5 phút

    if (hasSearch) {
      ttl = 5 * 1000; // search → 5 giây
    } else if (hasOtherFilters) {
      ttl = 60 * 1000; // các filter khác → 60 giây
    }

    return cacheStore.fetchOrCacheExtraData(
      key,
      () => super.list(filters, page, pageSize, options),
      {
        forceRefresh: options.forceRefresh,
        namespace: `${this.namespace}::list`,
        ttl,
        timeout: options.timeout || 10000,
      }
    );
  }

  async getById(id, options = {}) {
    if (!id) throw new Error('ID is required');

    return cacheStore.fetchOrCacheExtraData(
      String(id),
      () => this._request('GET', `${id}/`, null, options),
      {
        forceRefresh: options.forceRefresh,
        namespace: `${this.namespace}::byId`,
        ttl: this._getByIdTTL,
        timeout: options.timeout || 10000,
      }
    );
  }

  async create(dataObj, options = {}) {
    const res = await super.create(dataObj, options);
    this._invalidateCache();
    await this.afterMutation('create', dataObj, res);
    return res;
  }

  async update(id, dataObj, options = {}) {
    const res = await super.update(id, dataObj, options);
    this._getByIdCache().delete(id);
    this._invalidateCache();
    await this.afterMutation('update', dataObj, res);
    return res;
  }

  async partial_update(id, dataObj, options = {}) {
    const res = await super.partial_update(id, dataObj, options);
    this._getByIdCache().delete(id);
    this._invalidateCache();
    await this.afterMutation('partial_update', dataObj, res);
    return res;
  }

  async delete(id, options = {}) {
    const res = await super.delete(id, options);
    this._getByIdCache().delete(id);
    this._invalidateCache();
    await this.afterMutation('delete', id, res);
    return res;
  }

  _invalidateCache() {
    this._getListCache().clear();
  }

  async afterMutation(type, payload, result) {
    // Override ở class con nếu cần trigger thêm cache clear hay side effect khác
  }
}

export default CachedAPI;
