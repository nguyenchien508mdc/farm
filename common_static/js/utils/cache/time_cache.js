export default class TimedCache {
  constructor(ttl = 5 * 60 * 1000) {
    this.ttl = ttl;
    this.store = new Map();
  }

  _now() {
    return Date.now();
  }

  _isExpired(entry) {
    return this._now() > entry.expiry;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry || this._isExpired(entry)) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.store.set(key, {
      value,
      expiry: this._now() + this.ttl,
    });
  }

  has(key) {
    const entry = this.store.get(key);
    return entry && !this._isExpired(entry);
  }

  delete(key) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}
