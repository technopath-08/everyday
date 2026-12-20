window.EverydaySync = (() => {
  'use strict';

  const DATA_KEY = 'everyday_library_v1';

  const CLIENT_ID =
    window.crypto && typeof window.crypto.randomUUID === 'function'
      ? window.crypto.randomUUID()
      : `tab-${Math.random().toString(36).slice(2)}-${Date.now()}`;

  let onStorageErrorCallback = null;

  function setStorageErrorHandler(fn) {
    onStorageErrorCallback = typeof fn === 'function' ? fn : null;
  }

  function safeLocalSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      console.warn('localStorage write warning:', err);
      if (onStorageErrorCallback) {
        const isQuota =
          err &&
          (err.name === 'QuotaExceededError' ||
            err.code === 22 ||
            err.code === 1014 ||
            String(err.message || '').toLowerCase().includes('quota'));
        onStorageErrorCallback(
          isQuota
            ? 'Browser storage is full (quota exceeded). Some photos or ink strokes could not be saved locally — export a backup or remove large images.'
            : `Local save warning: ${err.message || 'Unable to write to localStorage.'}`
        );
      }
      return false;
    }
  }

  function readStoredPayload() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function loadLocalData(seedFn) {
    const existing = readStoredPayload();
    if (!existing) {
      const seeded = seedFn();
      safeLocalSet(DATA_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return existing;
  }

  function persistData(stateObj) {
    if (!stateObj) return;
    stateObj.updatedAt = new Date().toISOString();
    stateObj.lastModifiedBy = CLIENT_ID;
    safeLocalSet(DATA_KEY, JSON.stringify(stateObj));
  }

  return {
    CLIENT_ID,
    setStorageErrorHandler,
    safeLocalSet,
    loadLocalData,
    persistData
  };
})();
