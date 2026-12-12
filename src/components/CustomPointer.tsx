import { useEffect } from 'react';

interface SpringValue {
  v: number;
  s: number;
}

const MAGNETIC_RANGE: [number, number] = [4, 2];
const POS_SPRING: [number, number] = [560, 38];
const SIZE_SPRING: [number, number] = [480, 32];
const VIS_SPRING: [number, number] = [800, 40];
const SUBSTEP = 1 / 240;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const round2 = (value: number) => Math.round(100 * value) / 100;
const makeSpring = (initial: number): SpringValue => ({ v: initial, s: 0 });
const criticallyDamped = ([k]: [number, number]): [number, number] => [k, 2 * Math.sqrt(k)];

function stepSpring(state: SpringValue, target: number, [k, d]: [number, number], dt: number) {
  state.s += (k * (target - state.v) - d * state.s) * dt;
  state.v += state.s * dt;
}

const isSettled = (state: SpringValue, target: number) =>
  Math.abs(target - state.v) < 0.01 && Math.abs(state.s) < 0.05;

/**
 * Recreates javii.es's custom magnetic spring pointer (iPadOS-style cursor).
 * Morphs into rounded highlight frames around links/buttons, circles around
 * [data-pointer="circle"] elements (such as the live analog clock), and hides
 * cleanly over custom cursor surfaces like the rotatable 3D flower.
 */
export default function CustomPointer() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const posK = reducedMotion ? criticallyDamped(POS_SPRING) : POS_SPRING;
    const sizeHighlightK = reducedMotion ? criticallyDamped(SIZE_SPRING) : SIZE_SPRING;
    const sizeDotK = criticallyDamped(SIZE_SPRING);
    const visK = reducedMotion ? criticallyDamped(VIS_SPRING) : VIS_SPRING;

    const root = document.documentElement;
    const pointerEl = document.createElement('div');
    pointerEl.className = 'magnetic-pointer';
    pointerEl.setAttribute('aria-hidden', 'true');
    document.body.append(pointerEl);

    const sx = makeSpring(0);
    const sy = makeSpring(0);
    const sw = makeSpring(18);
    const sh = makeSpring(18);
    const sr = makeSpring(9);
    const sop = makeSpring(0.5);
    const svis = makeSpring(0);

    const displaced = new Map<HTMLElement, { x: SpringValue; y: SpringValue; at: [number, number] }>();
    const styleCache: Record<string, string> = {};

    let pointerOn = false;
    let pointerInside = false;
    let mouseX = 0;
    let mouseY = 0;
    let prevPos: [number, number] = [0, 0];
    let mode: 'hidden' | 'dot' | 'highlight' = 'hidden';
    let targetEl: HTMLElement | null = null;
    let pressed = false;
    let pressedWhileHidden = false;
    let dirty = false;
    let rafId = 0;
    let lastTime = 0;
    let customCursorCache = new WeakMap<Element, boolean>();

    const setStyle = (prop: 'transform' | 'width' | 'height' | 'borderRadius' | 'opacity', val: string) => {
      if (styleCache[prop] !== val) {
        pointerEl.style[prop] = val;
        styleCache[prop] = val;
      }
    };

    const inspectHit = () => {
      const hit =
        pointerInside && mouseX < root.clientWidth && mouseY < root.clientHeight
          ? document.elementFromPoint(mouseX, mouseY)
          : null;

      const interactive = hit?.closest<HTMLElement>(
        'a[href], button:not(:disabled), [role="button"], summary, label[for], [data-pointer]'
      ) ?? null;

      targetEl = null;

      let hasNativeCursor = false;
      if (hit) {
        const cached = customCursorCache.get(hit);
        if (cached !== undefined) {
          hasNativeCursor = cached;
        } else {
          // If an element explicitly defines a custom url(...) cursor (like the 3D flower),
          // hide the synthetic dot so the custom rotate cursor takes over.
          const computedCursor = getComputedStyle(hit).cursor;
          hasNativeCursor = computedCursor !== 'none' && computedCursor.includes('url(');
          customCursorCache.set(hit, hasNativeCursor);
        }
      }

      if (!hit || (pressed && pressedWhileHidden) || hasNativeCursor) {
        mode = 'hidden';
      } else if (interactive && interactive.dataset.pointer !== 'dot') {
        mode = 'highlight';
        targetEl = interactive;
      } else {
        mode = 'dot';
      }
    };

    const frame = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      if (dirty || (targetEl && !targetEl.isConnected)) {
        dirty = false;
        inspectHit();
      }

      const dx = mouseX - prevPos[0];
      const dy = mouseY - prevPos[1];
      prevPos = [mouseX, mouseY];

      let goal: [number, number, number, number, number, number] = [mouseX, mouseY, 18, 18, 9, 0.5];
      let magneticGoal: [number, number] | null = null;

      if (mode === 'highlight' && targetEl) {
        const rect = targetEl.getBoundingClientRect();
        let entry = displaced.get(targetEl);
        if (!entry) {
          entry = { x: makeSpring(0), y: makeSpring(0), at: [0, 0] };
          displaced.set(targetEl, entry);
        }

        const cx = rect.left + rect.width / 2 - entry.at[0];
        const cy = rect.top + rect.height / 2 - entry.at[1];
        const isCircle = targetEl.dataset.pointer === 'circle';
        const range = isCircle ? [2, 2] : MAGNETIC_RANGE;
        const ox = reducedMotion ? 0 : clamp((mouseX - cx) / (rect.width / 2 || 1), -1, 1) * range[0];
        const oy = reducedMotion ? 0 : clamp((mouseY - cy) / (rect.height / 2 || 1), -1, 1) * range[1];

        if (isCircle) {
          const diameter = Math.max(rect.width, rect.height) + 12;
          goal = [cx + ox, cy + oy, diameter, diameter, diameter / 2, 0.12];
        } else {
          const h = rect.height + 4;
          goal = [cx + ox, cy + oy, rect.width + 16, h, Math.min(0.3 * h, 12), 0.12];
        }
        magneticGoal = [0.5 * ox, 0.5 * oy];
      } else {
        sx.v += dx;
        sy.v += dy;
      }

      if (pressed && (mode === 'dot' || mode === 'highlight')) {
        goal[2] -= Math.min(0.15 * goal[2], 6);
        goal[3] -= Math.min(0.15 * goal[3], 6);
        goal[5] += 0.06;
      }

      const visibleGoal = mode !== 'hidden' ? 1 : 0;
      if (!visibleGoal && svis.v < 0.02) {
        sx.v = mouseX; sx.s = 0;
        sy.v = mouseY; sy.s = 0;
        sw.v = 18; sw.s = 0;
        sh.v = 18; sh.s = 0;
        sr.v = 9; sr.s = 0;
        sop.v = 0.5; sop.s = 0;
        svis.v = 0; svis.s = 0;
      }

      const activeSizeK = mode === 'highlight' ? sizeHighlightK : sizeDotK;
      const steps = Math.ceil(dt / SUBSTEP);

      for (let i = 0; i < steps; i++) {
        const h = dt / steps;
        stepSpring(sx, goal[0], posK, h);
        stepSpring(sy, goal[1], posK, h);
        stepSpring(sw, goal[2], activeSizeK, h);
        stepSpring(sh, goal[3], activeSizeK, h);
        stepSpring(sr, goal[4], activeSizeK, h);
        stepSpring(sop, goal[5], sizeHighlightK, h);
        stepSpring(svis, visibleGoal, visK, h);

        for (const [el, offset] of displaced) {
          const goalOffset = el === targetEl ? magneticGoal : null;
          stepSpring(offset.x, goalOffset ? goalOffset[0] : 0, posK, h);
          stepSpring(offset.y, goalOffset ? goalOffset[1] : 0, posK, h);
        }
      }

      const w = Math.max(0, sw.v);
      const h = Math.max(0, sh.v);
      setStyle(
        'transform',
        `translate3d(${round2(sx.v - w / 2)}px, ${round2(sy.v - h / 2)}px, 0) scale(${round2(Math.max(0, svis.v))})`
      );
      setStyle('width', `${round2(w)}px`);
      setStyle('height', `${round2(h)}px`);
      setStyle('borderRadius', `${round2(Math.max(0, sr.v))}px`);
      setStyle('opacity', `${round2(clamp(sop.v, 0, 1))}`);

      for (const [el, offset] of displaced) {
        if (el !== targetEl && isSettled(offset.x, 0) && isSettled(offset.y, 0)) {
          el.style.translate = '';
          displaced.delete(el);
          continue;
        }
        const next: [number, number] = [round2(offset.x.v), round2(offset.y.v)];
        if (next[0] !== offset.at[0] || next[1] !== offset.at[1]) {
          el.style.translate = `${next[0]}px ${next[1]}px`;
          offset.at = next;
        }
      }

      const allSettled =
        mode !== 'highlight' &&
        displaced.size === 0 &&
        [sx, sy, sw, sh, sr, sop].every((spring, idx) => isSettled(spring, goal[idx])) &&
        isSettled(svis, visibleGoal);

      if (allSettled) {
        lastTime = 0;
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(frame);
    };

    const hidePointer = () => {
      pointerInside = false;
      dirty = true;
      schedule();
    };

    const disablePointer = () => {
      root.classList.remove('pointer-on');
      pointerOn = false;
      hidePointer();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return disablePointer();
      if (!pointerOn) {
        pointerOn = true;
        customCursorCache = new WeakMap();
        root.classList.add('pointer-on');
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerInside = true;
      dirty = true;
      schedule();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return disablePointer();
      if (e.button === 0) {
        pressed = true;
        pressedWhileHidden = mode === 'hidden';
        dirty = true;
        schedule();
      }
    };

    const onPointerUp = () => {
      if (pressed) {
        pressed = false;
        pressedWhileHidden = false;
        dirty = true;
        schedule();
      }
    };

    const onDocOut = (e: PointerEvent) => {
      if (!e.relatedTarget) hidePointer();
    };

    const onRefresh = () => {
      dirty = true;
      schedule();
    };

    const passiveCapture: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener('pointermove', onPointerMove, passiveCapture);
    window.addEventListener('pointerdown', onPointerDown, passiveCapture);
    window.addEventListener('pointerup', onPointerUp, passiveCapture);
    window.addEventListener('pointercancel', onPointerUp, passiveCapture);
    document.addEventListener('pointerout', onDocOut);
    document.addEventListener('dragstart', hidePointer);
    document.addEventListener('contextmenu', hidePointer);
    document.addEventListener('click', onRefresh);
    window.addEventListener('scroll', onRefresh, passiveCapture);
    window.addEventListener('resize', onRefresh);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove, passiveCapture);
      window.removeEventListener('pointerdown', onPointerDown, passiveCapture);
      window.removeEventListener('pointerup', onPointerUp, passiveCapture);
      window.removeEventListener('pointercancel', onPointerUp, passiveCapture);
      document.removeEventListener('pointerout', onDocOut);
      document.removeEventListener('dragstart', hidePointer);
      document.removeEventListener('contextmenu', hidePointer);
      document.removeEventListener('click', onRefresh);
      window.removeEventListener('scroll', onRefresh, passiveCapture);
      window.removeEventListener('resize', onRefresh);
      root.classList.remove('pointer-on');
      for (const el of displaced.keys()) {
        el.style.translate = '';
      }
      pointerEl.remove();
    };
  }, []);

  return null;
}
