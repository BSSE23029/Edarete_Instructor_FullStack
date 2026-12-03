// @react-native-async-storage/async-storage for the browser: the same promise-based API over
// localStorage, so the store's session code (save / restore on start) runs unchanged.
const AsyncStorage = {
  async getItem(key) {
    return window.localStorage.getItem(key);
  },
  async setItem(key, value) {
    window.localStorage.setItem(key, String(value));
  },
  async removeItem(key) {
    window.localStorage.removeItem(key);
  },
  async clear() {
    window.localStorage.clear();
  },
  async getAllKeys() {
    return Object.keys(window.localStorage);
  },
};

export default AsyncStorage;
