import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { flattenStyle } from './style';

// React Native's non-visual APIs, for the browser.

// ---------- StyleSheet ----------
// create() keeps the objects as they are; components translate them when they draw (style.js).
const absoluteFill = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 };
export const StyleSheet = {
  create: styles => styles,
  flatten: flattenStyle,
  compose: (a, b) => [a, b],
  hairlineWidth: 1,
  absoluteFill,
  absoluteFillObject: absoluteFill,
};

// ---------- Platform ----------
export const Platform = {
  OS: 'web',
  Version: typeof navigator !== 'undefined' ? navigator.userAgent : 'web',
  select: choices => ('web' in choices ? choices.web : choices.default),
};

// ---------- Keyboard ----------
export const Keyboard = {
  dismiss() {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  },
  addListener: () => ({ remove() {} }),
  isVisible: () => false,
};

// ---------- Linking ----------
export const Linking = {
  openURL(url) {
    window.open(url, '_blank', 'noopener');
    return Promise.resolve(true);
  },
  canOpenURL: () => Promise.resolve(true),
};

// ---------- Dimensions ----------
export const Dimensions = {
  get: () => ({ width: window.innerWidth, height: window.innerHeight, scale: window.devicePixelRatio || 1, fontScale: 1 }),
  addEventListener: (type, handler) => {
    const fn = () => handler({ window: Dimensions.get() });
    window.addEventListener('resize', fn);
    return { remove: () => window.removeEventListener('resize', fn) };
  },
};

// ---------- useColorScheme: 'light' | 'dark', following the computer's setting ----------
const darkQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
export function useColorScheme() {
  return useSyncExternalStore(
    cb => {
      if (!darkQuery) return () => {};
      darkQuery.addEventListener('change', cb);
      return () => darkQuery.removeEventListener('change', cb);
    },
    () => (darkQuery && darkQuery.matches ? 'dark' : 'light'),
  );
}

// ---------- Alert: the phone's dialog, drawn on the page ----------
//   Alert.alert(title, message?, buttons?)  buttons: [{ text, style: 'cancel'|'destructive', onPress }]
// The dialogs live in their own small React root, so no screen has to draw a host for them.
let dialogs = [];
const watchers = new Set();
const publish = () => watchers.forEach(cb => cb());
let mounted = false;

function AlertHost() {
  const list = useSyncExternalStore(
    cb => {
      watchers.add(cb);
      return () => watchers.delete(cb);
    },
    () => dialogs,
  );
  const top = list[list.length - 1];
  // Escape = the cancel button (or just close)
  useEffect(() => {
    if (!top) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') {
        const cancel = top.buttons.find(b => b.style === 'cancel');
        close(top, cancel);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [top]);
  if (!top) return null;
  return (
    <div className="rn-alert-scrim" role="presentation">
      <div className="rn-alert" role="alertdialog" aria-labelledby="rn-alert-title" data-testid="alert">
        <div id="rn-alert-title" className="rn-alert-title">
          {top.title}
        </div>
        {top.message ? <div className="rn-alert-message">{top.message}</div> : null}
        <div className="rn-alert-buttons">
          {top.buttons.map((b, i) => (
            <AlertButton key={i} button={b} onClick={() => close(top, b)} autoFocus={i === top.buttons.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AlertButton({ button, onClick, autoFocus }) {
  const [el, setEl] = useState(null);
  useEffect(() => {
    if (autoFocus && el) el.focus();
  }, [autoFocus, el]);
  return (
    <button
      ref={setEl}
      type="button"
      className={'rn-alert-button' + (button.style ? ` rn-alert-${button.style}` : '')}
      data-testid={`alert-${String(button.text || 'OK').toLowerCase().replace(/\s+/g, '-')}`}
      onClick={onClick}
    >
      {button.text || 'OK'}
    </button>
  );
}

function close(dialog, button) {
  dialogs = dialogs.filter(d => d !== dialog);
  publish();
  if (button && button.onPress) button.onPress();
}

export const Alert = {
  alert(title, message, buttons) {
    if (!mounted) {
      const host = document.createElement('div');
      host.id = 'rn-alert-root';
      document.body.appendChild(host);
      createRoot(host).render(<AlertHost />);
      mounted = true;
    }
    const list = buttons && buttons.length ? buttons : [{ text: 'OK' }];
    dialogs = [...dialogs, { title, message, buttons: list }];
    publish();
  },
};

// ---------- Share: the browser's share sheet, or copy to the clipboard ----------
export const Share = {
  async share({ message, title, url }) {
    const text = [message, url].filter(Boolean).join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return { action: 'sharedAction' };
      } catch (e) {
        if (e && e.name === 'AbortError') return { action: 'dismissedAction' };
      }
    }
    await navigator.clipboard.writeText(text);
    Alert.alert('Copied', 'The text is on your clipboard, ready to paste.');
    return { action: 'sharedAction' };
  },
};
