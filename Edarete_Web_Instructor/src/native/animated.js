import React, { useEffect, useReducer } from 'react';

// Animated and Easing for the browser: the same API the phone app uses, run with
// requestAnimationFrame. Only the parts the app uses are here:
//   new Animated.Value(n), .setValue, .interpolate({ inputRange, outputRange, extrapolate })
//   Animated.timing / spring / sequence / parallel / loop / delay, .start(cb) / .stop()
//   Animated.event (ScrollView onScroll -> a value)
//   Animated.View / Text / Image / ScrollView (redraw when one of their values changes)
// `useNativeDriver` is accepted and ignored: there is no native side on the web.

// ---------- Easing ----------

// A cubic-bezier curve (the same maths CSS uses), solved with Newton's method.
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = t => ((ax * t + bx) * t + cx) * t;
  const sampleY = t => ((ay * t + by) * t + cy) * t;
  const slopeX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = slopeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sampleY(Math.min(1, Math.max(0, t)));
  };
}

export const Easing = {
  linear: t => t,
  ease: bezier(0.42, 0, 1, 1),
  quad: t => t * t,
  cubic: t => t * t * t,
  sin: t => 1 - Math.cos((t * Math.PI) / 2),
  bezier,
  in: f => f,
  out: f => t => 1 - f(1 - t),
  inOut: f => t => (t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2),
};

// ---------- values ----------

class AnimatedNode {
  constructor() {
    this._listeners = new Map();
    this._nextId = 1;
  }
  addListener(callback) {
    const id = String(this._nextId++);
    this._listeners.set(id, callback);
    return id;
  }
  removeListener(id) {
    this._listeners.delete(id);
  }
  removeAllListeners() {
    this._listeners.clear();
  }
  _notify() {
    const value = this.__getValue();
    for (const cb of [...this._listeners.values()]) cb({ value });
  }
  interpolate(config) {
    return new AnimatedInterpolation(this, config);
  }
}

class AnimatedValue extends AnimatedNode {
  constructor(value = 0) {
    super();
    this._value = value;
    this._animation = null;
  }
  __getValue() {
    return this._value;
  }
  setValue(value) {
    this.stopAnimation();
    this._value = value;
    this._notify();
  }
  _set(value) {
    this._value = value;
    this._notify();
  }
  stopAnimation(callback) {
    if (this._animation) {
      this._animation.stop();
      this._animation = null;
    }
    if (callback) callback(this._value);
  }
}

// '45deg' / '100%' / 12 -> { n: 45, unit: 'deg' }
function splitUnit(value) {
  if (typeof value === 'number') return { n: value, unit: null };
  const m = /^(-?[\d.]+)(.*)$/.exec(String(value));
  return m ? { n: Number(m[1]), unit: m[2] } : { n: 0, unit: '' };
}

class AnimatedInterpolation extends AnimatedNode {
  constructor(parent, config) {
    super();
    this._parent = parent;
    this._config = config;
    parent.addListener(() => this._notify());
  }
  __getValue() {
    const { inputRange, outputRange, extrapolate, extrapolateLeft, extrapolateRight } = this._config;
    const x = this._parent.__getValue();
    let i = 1;
    while (i < inputRange.length - 1 && x > inputRange[i]) i++;
    const x0 = inputRange[i - 1];
    const x1 = inputRange[i];
    const a = splitUnit(outputRange[i - 1]);
    const b = splitUnit(outputRange[i]);
    let t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
    const left = extrapolateLeft || extrapolate || 'extend';
    const right = extrapolateRight || extrapolate || 'extend';
    if (t < 0 && left === 'clamp') t = 0;
    if (t > 1 && right === 'clamp') t = 1;
    const n = a.n + (b.n - a.n) * t;
    return a.unit === null ? n : `${n}${a.unit}`;
  }
}

// ---------- animations ----------

// timing: move a value to toValue over `duration` ms along an easing curve.
function timing(value, config) {
  const { toValue, duration = 500, easing = Easing.inOut(Easing.ease), delay = 0 } = config;
  let frame = null;
  let timer = null;
  let running = false;
  const animation = {
    start(callback) {
      value.stopAnimation();
      value._animation = animation;
      running = true;
      const from = value.__getValue();
      const begin = () => {
        const t0 = performance.now();
        const step = now => {
          if (!running) return;
          const p = duration > 0 ? Math.min(1, (now - t0) / duration) : 1;
          value._set(from + (toValue - from) * easing(p));
          if (p < 1) frame = requestAnimationFrame(step);
          else {
            running = false;
            if (value._animation === animation) value._animation = null;
            if (callback) callback({ finished: true });
          }
        };
        frame = requestAnimationFrame(step);
      };
      if (delay) timer = setTimeout(begin, delay);
      else begin();
    },
    stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    },
    reset() {
      animation.stop();
    },
  };
  return animation;
}

// spring: a damped spring towards toValue (stiffness / damping / mass, or friction / tension).
function spring(value, config) {
  const { toValue, mass = 1 } = config;
  const stiffness = config.stiffness ?? (config.tension !== undefined ? config.tension : 100);
  const damping = config.damping ?? (config.friction !== undefined ? config.friction * 2 : 10);
  let frame = null;
  let running = false;
  const animation = {
    start(callback) {
      value.stopAnimation();
      value._animation = animation;
      running = true;
      let x = value.__getValue();
      let v = config.velocity || 0;
      let last = performance.now();
      const step = now => {
        if (!running) return;
        const dt = Math.min(0.064, (now - last) / 1000);
        last = now;
        const force = -stiffness * (x - toValue) - damping * v;
        v += (force / mass) * dt;
        x += v * dt;
        if (Math.abs(v) < 0.01 && Math.abs(x - toValue) < 0.01) {
          value._set(toValue);
          running = false;
          if (value._animation === animation) value._animation = null;
          if (callback) callback({ finished: true });
          return;
        }
        value._set(x);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    reset() {
      animation.stop();
    },
  };
  return animation;
}

function sequence(list) {
  let index = 0;
  let stopped = false;
  return {
    start(callback) {
      stopped = false;
      index = 0;
      const next = () => {
        if (stopped) return;
        if (index >= list.length) {
          if (callback) callback({ finished: true });
          return;
        }
        list[index++].start(next);
      };
      next();
    },
    stop() {
      stopped = true;
      for (const a of list) a.stop();
    },
    reset() {
      this.stop();
    },
  };
}

function parallel(list) {
  return {
    start(callback) {
      let left = list.length;
      if (!left && callback) callback({ finished: true });
      for (const a of list)
        a.start(() => {
          left -= 1;
          if (left === 0 && callback) callback({ finished: true });
        });
    },
    stop() {
      for (const a of list) a.stop();
    },
    reset() {
      this.stop();
    },
  };
}

function loop(animation, { iterations = -1 } = {}) {
  let stopped = false;
  return {
    start(callback) {
      stopped = false;
      let done = 0;
      const again = () => {
        if (stopped) return;
        if (iterations !== -1 && done >= iterations) {
          if (callback) callback({ finished: true });
          return;
        }
        done += 1;
        animation.reset();
        animation.start(again);
      };
      again();
    },
    stop() {
      stopped = true;
      animation.stop();
    },
    reset() {
      this.stop();
    },
  };
}

function delay(ms) {
  let timer = null;
  return {
    start(callback) {
      timer = setTimeout(() => callback && callback({ finished: true }), ms);
    },
    stop() {
      clearTimeout(timer);
    },
    reset() {
      clearTimeout(timer);
    },
  };
}

// event: [{ nativeEvent: { contentOffset: { y: value } } }] -> a handler that copies the
// event's numbers into those values. A `listener` option is called too.
function event(mapping, config = {}) {
  const apply = (map, data) => {
    if (!map || data === undefined || data === null) return;
    if (map instanceof AnimatedValue) {
      map._set(data);
      return;
    }
    for (const key in map) apply(map[key], data[key]);
  };
  return (...args) => {
    mapping.forEach((map, i) => apply(map, args[i]));
    if (config.listener) config.listener(...args);
  };
}

// ---------- Animated components ----------

// Every Animated node used in a style (also inside transform lists).
function nodesIn(style, out = []) {
  if (!style) return out;
  if (Array.isArray(style)) {
    for (const s of style) nodesIn(s, out);
    return out;
  }
  if (style instanceof AnimatedNode) {
    out.push(style);
    return out;
  }
  if (typeof style === 'object') for (const k in style) nodesIn(style[k], out);
  return out;
}

// createAnimatedComponent: the component redraws whenever a value in its style changes.
function createAnimatedComponent(Component) {
  function AnimatedComponent(props) {
    const [, redraw] = useReducer(n => n + 1, 0);
    const nodes = nodesIn(props.style);
    // subscribe after every render (the set of values may change), unsubscribe before the next
    useEffect(() => {
      const ids = nodes.map(node => [node, node.addListener(() => redraw())]);
      return () => ids.forEach(([node, id]) => node.removeListener(id));
    });
    return <Component {...props} />;
  }
  return AnimatedComponent;
}

// Filled in by index.js (it owns View, Text, Image, ScrollView), so this file has no cycle.
export const Animated = {
  Value: AnimatedValue,
  timing,
  spring,
  sequence,
  parallel,
  loop,
  delay,
  event,
  createAnimatedComponent,
};
