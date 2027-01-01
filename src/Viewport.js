import { useEffect, useRef, useState } from 'react';
import { reduced } from './ui';

// One clock for the camera, projected labels and HTML overlays. Native scrolling is
// never intercepted. A move from a link is sampled exactly like a wheel gesture.
export function useSceneClock(container, count, onChapter, active = true) {
  const clock = useRef({ p: 0, x: 0, y: 0, request: null });
  useEffect(() => {
    const el = container.current;
    if (!active || !el) return;
    const state = clock.current;
    let frame,
      visible = false,
      last = 0,
      goal = 0,
      chapter = -1;
    const wake = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    function tick(time) {
      frame = null;
      if (!visible) return;
      const dt = Math.max(0, Math.min(0.15, (time - last) * 0.001));
      last = time;
      state.p =
        Math.abs(goal - state.p) < 0.001
          ? goal
          : state.p + (goal - state.p) * (1 - Math.exp(-19 * dt));
      if (chapter !== Math.round(state.p)) {
        chapter = Math.round(state.p);
        onChapter(chapter);
      }
      el.style.setProperty('--progress', state.p);
      el.style.setProperty('--depart', Math.min(1, state.p * 1.8));
      state.request?.();
      if (state.p !== goal) wake();
    }
    function measure() {
      if (!visible) return;
      const size = el.offsetHeight - el.firstElementChild.offsetHeight;
      goal = Math.max(
        0,
        Math.min(count, (-el.getBoundingClientRect().top * count) / Math.max(size, 1)),
      );
      wake();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      measure();
    });
    observer.observe(el);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [container, count, onChapter, active]);
  return clock;
}

export function Viewport({ type, clock, settings = {}, className = '', children, onPick }) {
  const surface = useRef(),
    api = useRef(),
    params = useRef();
  const [ready, setReady] = useState(false);
  params.current = settings;
  useEffect(() => {
    api.current?.request();
  });
  useEffect(() => {
    const canvas = surface.current;
    if (typeof ResizeObserver === 'undefined') return;
    let disposed = false,
      creating = false,
      near = false,
      visible = false,
      frame,
      last = 0,
      release,
      ratio = 1,
      slow = 0;
    const wake = () => {
      if (!frame && visible && api.current && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const clean = () => {
      if (!disposed) setReady(false);
      api.current?.dispose();
      api.current = null;
      cancelAnimationFrame(frame);
      frame = null;
    };
    function tick(time) {
      frame = null;
      if (!visible || !api.current || document.hidden) return;
      const elapsed = time - last;
      last = time;
      // Change pixel budget only after a sustained run of slow frames.
      if (elapsed > 35 && elapsed < 950) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow > 7 && ratio > 0.62) {
        ratio *= 0.78;
        slow = 0;
      }
      const motion = api.current.draw(
        params.current,
        clock?.current,
        time * 0.001,
        Math.min(0.15, elapsed / 1000),
        ratio,
      );
      if (motion) wake();
    }
    async function init() {
      if (creating || api.current || disposed || !near) return;
      creating = true;
      try {
        const { makeView, getHandi } = await import('./world');
        const model = ['tour', 'decor', 'plan', 'explorer', 'reflection'].includes(type)
          ? await getHandi()
          : null;
        if (disposed || !near) return;
        const context = canvas.getContext('webgl2', {
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        if (!context) return;
        api.current = makeView(
          type,
          canvas,
          context,
          wake,
          () => {
            if (!disposed && near) setReady(true);
          },
          model,
        );
        wake();
      } catch (error) {
        if (!disposed) {
          clean();
          console.warn('Using photographic display.', error);
        }
      } finally {
        creating = false;
      }
    }
    const proximity = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        clearTimeout(release);
        if (near) init();
        else release = setTimeout(clean, 7000);
      },
      { rootMargin: '440px' },
    );
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const resized = new ResizeObserver(wake);
    resized.observe(canvas);
    visibility.observe(canvas);
    proximity.observe(canvas);
    const state = clock?.current;
    if (state) state.request = wake;
    const lost = (e) => {
      e.preventDefault();
      clean();
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', init);
    document.addEventListener('visibilitychange', wake);
    return () => {
      disposed = true;
      if (state) state.request = null;
      resized.disconnect();
      visibility.disconnect();
      proximity.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', init);
      document.removeEventListener('visibilitychange', wake);
      clearTimeout(release);
      clean();
    };
  }, [type, clock]);
  return (
    <div className={'viewport ' + className + (ready ? ' rendered' : '')}>
      {children}
      <canvas
        ref={surface}
        aria-hidden="true"
        onPointerMove={(e) => {
          if (reduced() || e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          api.current?.point(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            1 - ((e.clientY - r.top) / r.height) * 2,
          );
        }}
        onPointerLeave={() => api.current?.point(0, 0)}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const picked = api.current?.pick(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            1 - ((e.clientY - r.top) / r.height) * 2,
          );
          if (picked != null) onPick?.(picked);
        }}
      />
    </div>
  );
}
