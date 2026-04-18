import TimedCache from './time_cache.js';

class CacheStore {
  constructor() {
    this.cacheMap = new Map();
    this.pendingRequests = new Map();
  }

  getCache(namespace = 'default', ttl = 5 * 60 * 1000) {
    if (!this.cacheMap.has(namespace)) {
      this.cacheMap.set(namespace, new TimedCache(ttl));
    }
    return this.cacheMap.get(namespace);
  }

  getPendingKey(namespace, key) {
    return `${namespace}::${key}`;
  }

  getCachedExtraData(key, { namespace = 'default' } = {}) {
    return this.getCache(namespace).get(key);
  }

  setCachedExtraData(key, data, { namespace = 'default' } = {}) {
    this.getCache(namespace).set(key, data);
  }

  clearCachedExtraData(key, { namespace = 'default' } = {}) {
    this.getCache(namespace).delete(key);
  }

  clearNamespace(namespace = 'default') {
    this.getCache(namespace).clear();
  }

  clearAllExtraData() {
    for (const cache of this.cacheMap.values()) {
      cache.clear();
    }
    this.cacheMap.clear();
  }

  async fetchOrCacheExtraData(
    key,
    fetchFn,
    {
      forceRefresh = false,
      namespace = 'default',
      ttl = 5 * 60 * 1000,
      timeout = 10000,
      onError = null, // optional
    } = {}
  ) {
    const cache = this.getCache(namespace, ttl);

    if (!forceRefresh && cache.has(key)) {
      return cache.get(key);
    }

    const pendingKey = this.getPendingKey(namespace, key);

    if (this.pendingRequests.has(pendingKey)) {
      return this.pendingRequests.get(pendingKey);
    }

    const fetchPromise = Promise.race([
      (async () => {
        try {
          const data = await fetchFn();
          cache.set(key, data);
          return data;
        } catch (err) {
          if (typeof onError === 'function') {
            onError(err, { key, namespace });
          }
          throw err;
        } finally {
          this.pendingRequests.delete(pendingKey);
        }
      })(),
      new Promise((_, reject) =>
        setTimeout(() => {
          reject(new Error(`Fetch for "${namespace}:${key}" timed out after ${timeout}ms`));
        }, timeout)
      )
    ]);

    this.pendingRequests.set(pendingKey, fetchPromise);
    return fetchPromise;
  }
}

const cacheStore = new CacheStore();
export default cacheStore;

// (Gợi ý mở rộng sau này)

// Retry tự động sau timeout / lỗi

// Ghi log tất cả cache hits/miss

// Thống kê performance (số cache hit/miss)

// Hỗ trợ prefetch trước khi vào route