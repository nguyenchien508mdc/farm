const DEV_MODE = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

export const version = DEV_MODE ? Date.now() : 'v1.0.0';