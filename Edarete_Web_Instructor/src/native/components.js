import React, {
  createElement,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { toCss } from './style';

// React Native's building blocks, drawn with plain HTML elements (the L1 map):
//   View -> <div>   Text -> <span>   TextInput -> <input>/<textarea>   Image -> <img>
//   Pressable -> a focusable <div role="button">   ScrollView -> a scrolling <div>
//   FlatList / SectionList -> a ScrollView with the rows mapped out (with keys)
//   Modal -> a layer on top of the page (a React portal)
// Each one takes the same props the phone app passes, so the screens did not change.
// native.css gives every element React Native's defaults (flex column, border-box, ...).

// testID -> data-testid, so the browser can find the same ids the phone tests use
const idProps = testID => (testID ? { 'data-testid': testID } : {});

// pointerEvents -> a class (box-none: this box ignores taps, its children do not)
function pointerClass(pointerEvents) {
  if (pointerEvents === 'none') return ' rn-pe-none';
  if (pointerEvents === 'box-none') return ' rn-pe-box-none';
  if (pointerEvents === 'box-only') return ' rn-pe-box-only';
  return '';
}

// a component (function), an element, or nothing -> something React can draw
function renderSlot(slot) {
  if (!slot) return null;
  if (isValidElement(slot)) return slot;
  return createElement(slot);
}

// onLayout: call it with the box's position and size, now and whenever the size changes
function useLayout(ref, onLayout) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!onLayout || !el) return undefined;
    const report = () =>
      onLayout({
        nativeEvent: {
          layout: { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight },
        },
      });
    report();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, onLayout]);
}

// join a caller's ref (object or function) with our own
function setRef(ref, value) {
  if (!ref) return;
  if (typeof ref === 'function') ref(value);
  else ref.current = value;
}

// ---------- View ----------

export function View({ ref, style, children, testID, pointerEvents, onLayout, nativeID }) {
  const own = useRef(null);
  useLayout(own, onLayout);
  return (
    <div
      ref={el => {
        own.current = el;
        setRef(ref, el);
      }}
      id={nativeID}
      className={'rn-view' + pointerClass(pointerEvents)}
      style={toCss(style)}
      {...idProps(testID)}
    >
      {children}
    </div>
  );
}

// ---------- Text ----------

export function Text({ ref, style, children, numberOfLines, onPress, testID, selectable }) {
  const css = toCss(style);
  if (numberOfLines) {
    // cut to N lines with "..."
    Object.assign(css, {
      display: '-webkit-box',
      WebkitLineClamp: numberOfLines,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      whiteSpace: numberOfLines === 1 ? 'normal' : css.whiteSpace,
      wordBreak: numberOfLines === 1 ? 'break-all' : css.wordBreak,
    });
  }
  let clickProps = {};
  if (onPress) {
    css.cursor = 'pointer';
    clickProps = {
      role: 'button',
      tabIndex: 0,
      onClick: e => {
        e.stopPropagation(); // the inner tap wins, as on the phone
        onPress(e);
      },
      onKeyDown: e => {
        if (e.key === 'Enter') onPress(e);
      },
    };
  }
  return (
    <span
      ref={ref}
      className={'rn-text' + (selectable === false ? ' rn-noselect' : '')}
      style={css}
      {...clickProps}
      {...idProps(testID)}
    >
      {children}
    </span>
  );
}

// ---------- TextInput ----------

const INPUT_MODE = {
  'decimal-pad': 'decimal',
  'number-pad': 'numeric',
  numeric: 'numeric',
  'phone-pad': 'tel',
  'email-address': 'email',
  'url': 'url',
};

export function TextInput({
  ref,
  value,
  defaultValue,
  onChangeText,
  onChange,
  placeholder,
  placeholderTextColor,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  autoFocus,
  returnKeyType,
  onSubmitEditing,
  onFocus,
  onBlur,
  maxLength,
  caretHidden,
  selectTextOnFocus,
  multiline,
  editable,
  style,
  testID,
}) {
  const css = toCss(style);
  if (placeholderTextColor) css['--rn-placeholder'] = placeholderTextColor;
  if (caretHidden) css.caretColor = 'transparent';
  const Tag = multiline ? 'textarea' : 'input';
  const props = {
    ref,
    className: 'rn-input',
    style: css,
    value: value === undefined ? undefined : value === null ? '' : value,
    defaultValue,
    placeholder,
    maxLength,
    autoFocus,
    readOnly: editable === false,
    inputMode: INPUT_MODE[keyboardType],
    enterKeyHint: returnKeyType === 'none' ? undefined : returnKeyType,
    autoCapitalize: autoCapitalize === 'none' ? 'off' : autoCapitalize,
    autoCorrect: autoCorrect === false ? 'off' : undefined,
    spellCheck: autoCorrect === false ? false : undefined,
    autoComplete: autoComplete,
    onChange: e => {
      if (onChange) onChange(e);
      if (onChangeText) onChangeText(e.target.value);
    },
    onFocus: e => {
      if (selectTextOnFocus) e.target.select();
      if (onFocus) onFocus(e);
    },
    onBlur,
    onKeyDown: e => {
      if (e.key === 'Enter' && !multiline && onSubmitEditing) {
        e.preventDefault();
        onSubmitEditing({ nativeEvent: { text: e.target.value } });
      }
    },
    ...idProps(testID),
  };
  if (!multiline) props.type = secureTextEntry ? 'password' : 'text';
  return createElement(Tag, props);
}

// ---------- Pressable ----------

export function Pressable({
  ref,
  style,
  children,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  disabled,
  testID,
  accessibilityLabel,
  delayLongPress = 500,
}) {
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const longTimer = useRef(null);
  const longFired = useRef(false);
  const state = { pressed, hovered };
  const resolvedStyle = typeof style === 'function' ? style(state) : style;
  const content = typeof children === 'function' ? children(state) : children;
  const css = toCss(resolvedStyle);
  const active = !disabled && (onPress || onLongPress);
  if (active) css.cursor = 'pointer';

  const release = () => {
    clearTimeout(longTimer.current);
    if (pressed) {
      setPressed(false);
      if (onPressOut) onPressOut();
    }
  };
  // A Pressable with nothing to do (no onPress / onLongPress) is only a box: it is not a button,
  // so it must not be announced as a (disabled) button either - that would also mark every real
  // button inside it as disabled for screen readers.
  const interactive = Boolean(onPress || onLongPress);
  return (
    <div
      ref={ref}
      role={interactive ? 'button' : undefined}
      aria-disabled={interactive && disabled ? true : undefined}
      aria-label={accessibilityLabel}
      tabIndex={interactive ? (disabled ? -1 : 0) : undefined}
      className="rn-view rn-pressable"
      style={css}
      onPointerDown={e => {
        if (disabled || e.button > 0) return;
        e.stopPropagation(); // only the innermost Pressable shows as pressed
        setPressed(true);
        longFired.current = false;
        if (onPressIn) onPressIn(e);
        if (onLongPress) {
          longTimer.current = setTimeout(() => {
            longFired.current = true;
            onLongPress(e);
          }, delayLongPress);
        }
      }}
      onPointerUp={release}
      onPointerLeave={() => {
        release();
        setHovered(false);
      }}
      onPointerEnter={() => setHovered(true)}
      onClick={e => {
        if (!active) return;
        e.stopPropagation(); // the inner tap wins, as on the phone
        if (longFired.current) return; // a long press is not also a tap
        if (onPress) onPress(e);
      }}
      onKeyDown={e => {
        if (!active || e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onPress) onPress(e);
        }
      }}
      {...idProps(testID)}
    >
      {content}
    </div>
  );
}

// ---------- ScrollView ----------

// What a pull at the top must travel before it counts as "pull to refresh" (px).
const PULL_DISTANCE = 70;

export function ScrollView({
  ref,
  style,
  contentContainerStyle,
  horizontal,
  children,
  refreshControl,
  onScroll,
  testID,
}) {
  const outer = useRef(null);
  const pull = useRef({ startY: null, wheel: 0, wheelTimer: null });

  // The phone's ScrollView ref: scrollTo({ x, y, animated }) and scrollToEnd()
  useImperativeHandle(ref, () => ({
    scrollTo({ x = 0, y = 0, animated = true } = {}) {
      if (outer.current) outer.current.scrollTo({ left: x, top: y, behavior: animated ? 'smooth' : 'auto' });
    },
    scrollToEnd({ animated = true } = {}) {
      const el = outer.current;
      if (el) el.scrollTo({ top: el.scrollHeight, left: el.scrollWidth, behavior: animated ? 'smooth' : 'auto' });
    },
    getScrollableNode: () => outer.current,
  }));

  const refresh = refreshControl ? refreshControl.props : null;
  const canPull = refresh && refresh.onRefresh && !refresh.refreshing;

  // pull to refresh: a drag (touch) or a scroll-up (wheel / trackpad) past the top
  const handlers = {};
  if (canPull) {
    handlers.onTouchStart = e => {
      if (outer.current.scrollTop <= 0) pull.current.startY = e.touches[0].clientY;
    };
    handlers.onTouchMove = e => {
      const start = pull.current.startY;
      if (start !== null && e.touches[0].clientY - start > PULL_DISTANCE) {
        pull.current.startY = null;
        refresh.onRefresh();
      }
    };
    handlers.onTouchEnd = () => {
      pull.current.startY = null;
    };
    handlers.onWheel = e => {
      if (outer.current.scrollTop > 0 || e.deltaY >= 0) {
        pull.current.wheel = 0;
        return;
      }
      pull.current.wheel += -e.deltaY;
      clearTimeout(pull.current.wheelTimer);
      pull.current.wheelTimer = setTimeout(() => (pull.current.wheel = 0), 250);
      if (pull.current.wheel > PULL_DISTANCE * 4) {
        pull.current.wheel = 0;
        refresh.onRefresh();
      }
    };
  }

  return (
    <div
      ref={outer}
      className={'rn-view rn-scroll' + (horizontal ? ' rn-scroll-x' : '')}
      style={toCss(style)}
      onScroll={
        onScroll
          ? e => {
              const el = e.currentTarget;
              onScroll({
                nativeEvent: {
                  contentOffset: { x: el.scrollLeft, y: el.scrollTop },
                  layoutMeasurement: { width: el.clientWidth, height: el.clientHeight },
                  contentSize: { width: el.scrollWidth, height: el.scrollHeight },
                },
              });
            }
          : undefined
      }
      {...handlers}
      {...idProps(testID)}
    >
      {refresh && refresh.refreshing ? <div className="rn-refreshing" /> : null}
      <div className={'rn-view rn-scroll-content' + (horizontal ? ' rn-row' : '')} style={toCss(contentContainerStyle)}>
        {children}
      </div>
    </div>
  );
}

// ---------- FlatList ----------

export function FlatList({
  data,
  renderItem,
  keyExtractor,
  ListHeaderComponent,
  ListFooterComponent,
  ListEmptyComponent,
  ItemSeparatorComponent,
  ...scrollProps
}) {
  const items = data || [];
  return (
    <ScrollView {...scrollProps}>
      {renderSlot(ListHeaderComponent)}
      {items.length === 0
        ? renderSlot(ListEmptyComponent)
        : items.map((item, index) => (
            <React.Fragment key={keyExtractor ? keyExtractor(item, index) : item.key ?? index}>
              {index > 0 && ItemSeparatorComponent ? renderSlot(ItemSeparatorComponent) : null}
              {renderItem({ item, index })}
            </React.Fragment>
          ))}
      {renderSlot(ListFooterComponent)}
    </ScrollView>
  );
}

// ---------- SectionList ----------

export function SectionList({
  sections,
  renderItem,
  renderSectionHeader,
  renderSectionFooter,
  keyExtractor,
  ListHeaderComponent,
  ListFooterComponent,
  ListEmptyComponent,
  ItemSeparatorComponent,
  stickySectionHeadersEnabled,
  ...scrollProps
}) {
  const list = sections || [];
  const anyRows = list.some(s => s.data && s.data.length);
  return (
    <ScrollView {...scrollProps}>
      {renderSlot(ListHeaderComponent)}
      {!anyRows && ListEmptyComponent
        ? renderSlot(ListEmptyComponent)
        : list.map((section, si) => (
            <React.Fragment key={section.key ?? section.title ?? si}>
              {renderSectionHeader ? (
                <div className={'rn-view' + (stickySectionHeadersEnabled ? ' rn-sticky' : '')}>
                  {renderSectionHeader({ section })}
                </div>
              ) : null}
              {(section.data || []).map((item, index) => (
                <React.Fragment key={keyExtractor ? keyExtractor(item, index) : item.key ?? index}>
                  {index > 0 && ItemSeparatorComponent ? renderSlot(ItemSeparatorComponent) : null}
                  {(section.renderItem || renderItem)({ item, index, section })}
                </React.Fragment>
              ))}
              {renderSectionFooter ? renderSectionFooter({ section }) : null}
            </React.Fragment>
          ))}
      {renderSlot(ListFooterComponent)}
    </ScrollView>
  );
}

// ---------- RefreshControl ----------
// Draws nothing itself: ScrollView reads its props (refreshing, onRefresh).
export function RefreshControl() {
  return null;
}

// ---------- Image ----------

export function Image({ source, style, resizeMode, testID }) {
  let src = null;
  if (typeof source === 'string') src = source; // an imported file's URL
  else if (source && source.uri) src = source.uri;
  const css = toCss(style);
  const flat = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style || {};
  css.objectFit = { contain: 'contain', stretch: 'fill', center: 'none' }[resizeMode || flat.resizeMode] || 'cover';
  return <img className="rn-image" src={src || undefined} alt="" style={css} {...idProps(testID)} />;
}

// ---------- ActivityIndicator ----------

export function ActivityIndicator({ color = '#999999', size = 'small', style, testID }) {
  const px = typeof size === 'number' ? size : size === 'large' ? 36 : 20;
  return (
    <div className="rn-view" style={{ alignItems: 'center', justifyContent: 'center', ...toCss(style) }} {...idProps(testID)}>
      <div
        className="rn-spinner"
        style={{ width: px, height: px, borderColor: color, borderTopColor: 'transparent', borderWidth: Math.max(2, Math.round(px / 9)) }}
      />
    </div>
  );
}

// ---------- Modal ----------

// Modals stack: each new one sits above the last.
let modalDepth = 0;

export function Modal({ visible, transparent, onRequestClose, children }) {
  const [z] = useState(() => 1000 + ++modalDepth);
  useEffect(() => () => void (modalDepth = Math.max(0, modalDepth - 1)), []);
  // Escape = Android's back button
  useEffect(() => {
    if (!visible || !onRequestClose) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') onRequestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onRequestClose]);
  if (!visible) return null;
  return createPortal(
    <div className="rn-view rn-modal" style={{ zIndex: z, backgroundColor: transparent ? 'transparent' : '#ffffff' }}>
      {children}
    </div>,
    document.body,
  );
}

// ---------- small ones ----------

// KeyboardAvoidingView: a browser moves the page for the keyboard itself.
export function KeyboardAvoidingView({ style, children, testID }) {
  return (
    <View style={style} testID={testID}>
      {children}
    </View>
  );
}

// StatusBar: there is no phone status bar on a web page.
export function StatusBar() {
  return null;
}
StatusBar.pushStackEntry = () => ({});
StatusBar.popStackEntry = () => {};
StatusBar.setBarStyle = () => {};
StatusBar.setBackgroundColor = () => {};
