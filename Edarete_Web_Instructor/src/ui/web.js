// The browser APIs the app uses: storage, links, sharing and the file chooser.
import { showAlert } from './alert';

// replaces async-storage: localStorage, synchronous, and safe when storage is blocked
export const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* the choice is just not remembered */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* nothing to remove */
    }
  },
};

// replaces Linking.openURL
export function openUrl(url) {
  window.open(url, '_blank', 'noopener');
}

// replaces Share.share: the browser's share sheet, or the clipboard
export async function shareText({ message, title, url }) {
  const text = [message, url].filter(Boolean).join('\n');
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  await navigator.clipboard.writeText(text);
  showAlert('Copied', 'The text is on your clipboard, ready to paste.');
}

// replaces launchImageLibrary: one image from the file chooser -> { file, uri, fileName },
// or null when the chooser is closed
export function pickImage() {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);
    const done = result => {
      input.remove();
      resolve(result);
    };
    input.addEventListener('cancel', () => done(null));
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      done(file ? { file, uri: URL.createObjectURL(file), fileName: file.name } : null);
    });
    input.click();
  });
}
