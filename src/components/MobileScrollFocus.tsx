import { useEffect } from 'react';

interface SpringValue {
  v: number;
  s: number;
}

const POS_SPRING: [number, number] = [440, 34];
const SIZE_SPRING: [number, number] = [420, 32];
const VIS_SPRING: [number, number] = [520, 34];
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
  Math.abs(target - state.v) < 0.05 && Math.abs(state.s) < 0.1;

/**
 * Brings the desktop cursor experience (magnetic highlight frame, chromatic glitch
 * ripple on links/rows, and expanding Curious? CTA icons) to touch devices while scrolling.
 * Activates only on coarse-pointer / no-hover screens so desktop mouse behavior stays untouched.
 */
export default function MobileScrollFocus() {
  useEffect(() => {
    const isTouchPrimary = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (!isTouchPrimary) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const posK = reducedMotion ? criticallyDamped(POS_SPRING) : POS_SPRING;
    const sizeK = reducedMotion ? criticallyDamped(SIZE_SPRING) : SIZE_SPRING;
    const visK = criticallyDamped(VIS_SPRING);

    const pill = document.createElement('div');
    pill.className = 'mobile-focus-pill';
    pill.setAttribute('aria-hidden', 'true');
    document.body.append(pill);

    const sx = makeSpring(window.innerWidth / 2);
    const sy = makeSpring(window.innerHeight * 0.4);
    const sw = makeSpring(120);
    const sh = makeSpring(28);
    const sr = makeSpring(8);
    const svis = makeSpring(0);

    let activeEl: HTMLElement | null = null;
    let isScrolling = false;
    let hideTimer = 0;
    let rafId = 0;
    let lastTime = 0;
    let hasSnappedOnce = false;

    const INTERACTIVE_SELECTOR =
      '.portfolio-column a.expand-cta, .portfolio-column button.portfolio-row, .portfolio-column .portfolio-links a, .portfolio-column .portfolio-nav a';

    const setActiveElement = (next: HTMLElement | null) => {
      if (activeEl === next) return;
      if (activeEl) {
        delete activeEl.dataset.mobileActive;
      }
      activeEl = next;
      if (activeEl) {
        activeEl.dataset.mobileActive = 'true';
      }
    };

    const pickTargetForViewport = (): HTMLElement | null => {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR)
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 24 && rect.top < window.innerHeight - 24;
      });

      if (candidates.length === 0) return null;

      // Adapt focus line cleanly from upper-page (hero/nav) through middle to bottom (elsewhere)
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = clamp(window.scrollY / maxScroll, 0, 1);
      const focusY = window.innerHeight * (0.24 + progress * 0.44);

      let best: HTMLElement | null = null;
      let bestDist = Infinity;

      for (const el of candidates) {
        const rect = el.getBoundingClientRect();
        const cy = rect.top + rect.height / 2;
        const dist = Math.abs(cy - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      }

      // Only activate if reasonably close to the reading focal line
      return bestDist < window.innerHeight * 0.28 ? best : null;
    };

    const frame = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      let goalX = sx.v;
      let goalY = sy.v;
      let goalW = sw.v;
      let goalH = sh.v;
      let goalR = sr.v;
      const visibleGoal = isScrolling && activeEl && activeEl.isConnected ? 1 : 0;

      if (activeEl && activeEl.isConnected) {
        const rect = activeEl.getBoundingClientRect();
        goalX = rect.left + rect.width / 2;
        goalY = rect.top + rect.height / 2;
        goalW = rect.width + 16;
        goalH = rect.height + 6;
        goalR = Math.min(0.3 * goalH, 12);

        if (!hasSnappedOnce && visibleGoal === 1) {
          hasSnappedOnce = true;
          sx.v = goalX;
          sy.v = goalY;
          sw.v = goalW;
          sh.v = goalH;
          sr.v = goalR;
        }
      }

      const steps = Math.ceil(dt / SUBSTEP);
      for (let i = 0; i < steps; i++) {
        const h = dt / steps;
        stepSpring(sx, goalX, posK, h);
        stepSpring(sy, goalY, posK, h);
        stepSpring(sw, goalW, sizeK, h);
        stepSpring(sh, goalH, sizeK, h);
        stepSpring(sr, goalR, sizeK, h);
        stepSpring(svis, visibleGoal, visK, h);
      }

      const w = Math.max(0, sw.v);
      const h = Math.max(0, sh.v);
      const op = clamp(svis.v, 0, 1) * 0.13;

      pill.style.transform = `translate3d(${round2(sx.v - w / 2)}px, ${round2(sy.v - h / 2)}px, 0) scale(${round2(0.92 + 0.08 * clamp(svis.v, 0, 1))})`;
      pill.style.width = `${round2(w)}px`;
      pill.style.height = `${round2(h)}px`;
      pill.style.borderRadius = `${round2(Math.max(0, sr.v))}px`;
      pill.style.opacity = `${round2(op)}`;

      const settled =
        isSettled(sx, goalX) &&
        isSettled(sy, goalY) &&
        isSettled(sw, goalW) &&
        isSettled(sh, goalH) &&
        isSettled(sr, goalR) &&
        isSettled(svis, visibleGoal);

      if (settled) {
        lastTime = 0;
        if (!isScrolling) {
          hasSnappedOnce = false;
        }
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(frame);
    };

    const refreshFocus = () => {
      isScrolling = true;
      const next = pickTargetForViewport();
      setActiveElement(next);
      schedule();

      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        isScrolling = false;
        setActiveElement(null);
        schedule();
      }, 950);
    };

    const onScrollOrTouch = () => {
      refreshFocus();
    };

    // Subtle welcome pulse on the hero CTA right after initial glitch reveal on mobile
    const introTimer = window.setTimeout(() => {
      const heroCta = document.querySelector<HTMLElement>('.portfolio-column a.expand-cta');
      if (heroCta && window.scrollY < 40) {
        isScrolling = true;
        setActiveElement(heroCta);
        schedule();
        hideTimer = window.setTimeout(() => {
          isScrolling = false;
          setActiveElement(null);
          schedule();
        }, 1400);
      }
    }, 900);

    window.addEventListener('scroll', onScrollOrTouch, { passive: true });
    window.addEventListener('touchmove', onScrollOrTouch, { passive: true });

    return () => {
      window.clearTimeout(introTimer);
      window.clearTimeout(hideTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrTouch);
      window.removeEventListener('touchmove', onScrollOrTouch);
      setActiveElement(null);
      pill.remove();
    };
  }, []);

  return null;
}
