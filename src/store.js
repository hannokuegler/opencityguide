/**
 * store.js — LocalStorage wrapper for API keys, settings, and history.
 * Contract strictly followed from docs/CONTRACT.md.
 */

export const store = {
  /**
   * Retrieves the API key for a given provider.
   * @param {string} providerId 
   * @returns {string|null}
   */
  getKey(providerId) {
    if (!providerId) return null;
    return localStorage.getItem(`gringo_key_${providerId}`);
  },

  /**
   * Persists or removes the API key for a given provider.
   * @param {string} providerId 
   * @param {string} key 
   */
  setKey(providerId, key) {
    if (!providerId) return;
    const storageKey = `gringo_key_${providerId}`;
    if (key) {
      localStorage.setItem(storageKey, key);
    } else {
      localStorage.removeItem(storageKey);
    }
  },

  /**
   * Retrieves user settings, defaulting to anthropic/DE.
   * @returns {{providerId: string, language: string}}
   */
  getSettings() {
    const raw = localStorage.getItem('gringo_settings');
    const defaults = { providerId: 'anthropic', language: 'DE' };
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return { ...defaults, ...parsed };
      } catch (e) {
        return defaults;
      }
    }
    return defaults;
  },

  /**
   * Merges partial settings into the current settings and persists them.
   * @param {Object} partial 
   * @returns {{providerId: string, language: string}} The newly updated settings
   */
  setSettings(partial) {
    const current = this.getSettings();
    const updated = { ...current, ...partial };
    localStorage.setItem('gringo_settings', JSON.stringify(updated));
    return updated;
  },

  /**
   * Retrieves the generation history.
   * @returns {Array<{city: string, ts: number, markdown: string}>}
   */
  getHistory() {
    const raw = localStorage.getItem('gringo_history');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        return [];
      }
    }
    return [];
  },

  /**
   * Appends a new generation entry to the history.
   * @param {{city: string, ts: number, markdown: string}} entry 
   */
  addHistory(entry) {
    const history = this.getHistory();
    history.push(entry);
    localStorage.setItem('gringo_history', JSON.stringify(history));
  }
};