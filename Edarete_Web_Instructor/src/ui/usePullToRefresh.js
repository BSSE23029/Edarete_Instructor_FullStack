// Replaces RefreshControl: spread the returned handlers on the box that scrolls.
// A drag (touch) or a scroll-up (wheel / trackpad) past the top calls onRefresh.
import { useRef } from 'react';

const PULL_DISTANCE = 70; // px

export function usePullToRefresh(onRefresh, refreshing) {
  const pull = useRef({ startY: null, wheel: 0, timer: null });
  if (!onRefresh || refreshing) return {};
  return {
    onTouchStart: e => {
      if (e.currentTarget.scrollTop <= 0) pull.current.startY = e.touches[0].clientY;
    },
    onTouchMove: e => {
      const start = pull.current.startY;
      if (start !== null && e.touches[0].clientY - start > PULL_DISTANCE) {
        pull.current.startY = null;
        onRefresh();
      }
    },
    onTouchEnd: () => {
      pull.current.startY = null;
    },
    onWheel: e => {
      const p = pull.current;
      if (e.currentTarget.scrollTop > 0 || e.deltaY >= 0) {
        p.wheel = 0;
        return;
      }
      p.wheel -= e.deltaY;
      clearTimeout(p.timer);
      p.timer = setTimeout(() => (p.wheel = 0), 250);
      if (p.wheel > PULL_DISTANCE * 4) {
        p.wheel = 0;
        onRefresh();
      }
    },
  };
}
