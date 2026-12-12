import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface GridNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  phase: number;
}

/**
 * Interactive midnight-slate atmospheric canvas background.
 * Features a soft layered gradient field, a reactive spring-physics dot matrix
 * with subtle cursor-proximity constellation lines, pointer aura illumination,
 * click ripples, and gentle scroll parallax.
 */
export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let spacing = 44;
    let nodes: GridNode[] = [];
    let ripples: Ripple[] = [];
    let rafId = 0;
    let visible = true;

    const pointer = {
      x: -9999,
      y: -9999,
      smoothX: -9999,
      smoothY: -9999,
      active: false,
      strength: 0,
    };

    let scrollOffset = window.scrollY;
    let smoothScroll = scrollOffset;

    const buildGrid = () => {
      spacing = width < 640 ? 38 : 46;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacing;
          const by = offsetY + r * spacing;
          nodes.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            energy: 0,
            phase: (r * 0.45 + c * 0.65) % (Math.PI * 2),
          });
        }
      }
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      buildGrid();
      if (reducedMotion) drawFrame(0);
    };

    const drawBackdrop = (t: number) => {
      // Rich layered midnight-slate atmospheric gradient (not flat black)
      const bgGrad = ctx.createLinearGradient(0, 0, width * 0.65, height);
      bgGrad.addColorStop(0, '#0f1422');
      bgGrad.addColorStop(0.5, '#131929');
      bgGrad.addColorStop(1, '#101726');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Slow ambient top-left cool azure glow
      const driftX = reducedMotion ? 0 : Math.sin(t * 0.00028) * 60;
      const driftY = reducedMotion ? 0 : Math.cos(t * 0.00022) * 40;
      const orb1 = ctx.createRadialGradient(
        width * 0.22 + driftX,
        height * 0.16 + driftY,
        20,
        width * 0.22 + driftX,
        height * 0.16 + driftY,
        Math.max(width, height) * 0.55
      );
      orb1.addColorStop(0, 'rgba(42, 118, 255, 0.13)');
      orb1.addColorStop(0.5, 'rgba(30, 68, 160, 0.05)');
      orb1.addColorStop(1, 'rgba(15, 20, 34, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, width, height);

      // Subtle bottom-right slate-teal atmospheric lift
      const orb2 = ctx.createRadialGradient(
        width * 0.82 - driftX * 0.7,
        height * 0.84 - driftY * 0.7,
        20,
        width * 0.82 - driftX * 0.7,
        height * 0.84 - driftY * 0.7,
        Math.max(width, height) * 0.5
      );
      orb2.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
      orb2.addColorStop(0.55, 'rgba(99, 102, 241, 0.04)');
      orb2.addColorStop(1, 'rgba(15, 20, 34, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, width, height);

      // Interactive cursor light aura
      if (pointer.strength > 0.01) {
        const auraRadius = width < 640 ? 190 : 280;
        const aura = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          auraRadius
        );
        aura.addColorStop(0, `rgba(56, 165, 255, ${(0.16 * pointer.strength).toFixed(3)})`);
        aura.addColorStop(0.45, `rgba(99, 130, 255, ${(0.06 * pointer.strength).toFixed(3)})`);
        aura.addColorStop(1, 'rgba(15, 20, 34, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Smooth pointer tracking
      if (pointer.active) {
        if (pointer.smoothX < -1000) {
          pointer.smoothX = pointer.x;
          pointer.smoothY = pointer.y;
        } else {
          pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
          pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;
        }
        pointer.strength += (1 - pointer.strength) * 0.08;
      } else {
        pointer.strength *= 0.94;
      }

      smoothScroll += (scrollOffset - smoothScroll) * 0.1;
      const parallaxY = -((smoothScroll * 0.14) % spacing);

      drawBackdrop(now);

      // Update click ripples
      if (!reducedMotion && ripples.length > 0) {
        for (const r of ripples) {
          r.radius += 7.5;
          r.alpha *= 0.965;
        }
        ripples = ripples.filter((r) => r.radius < r.maxRadius && r.alpha > 0.02);
      }

      const influenceRadius = width < 640 ? 130 : 175;
      const influenceSq = influenceRadius * influenceRadius;
      const activeLitNodes: GridNode[] = [];

      // Update and render reactive dot matrix
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const targetY = node.baseY + parallaxY;

        if (!reducedMotion) {
          let fx = 0;
          let fy = 0;
          let targetEnergy = 0;

          if (pointer.strength > 0.02) {
            const dx = node.baseX - pointer.smoothX;
            const dy = targetY - pointer.smoothY;
            const distSq = dx * dx + dy * dy;
            if (distSq < influenceSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / influenceRadius;
              const push = falloff * falloff * 14 * pointer.strength;
              fx += (dx / dist) * push;
              fy += (dy / dist) * push;
              targetEnergy = Math.max(targetEnergy, falloff * pointer.strength);
            }
          }

          for (const ripple of ripples) {
            const rdx = node.baseX - ripple.x;
            const rdy = targetY - ripple.y;
            const rDist = Math.hypot(rdx, rdy);
            const band = Math.abs(rDist - ripple.radius);
            if (band < 48 && rDist > 0.1) {
              const wave = (1 - band / 48) * ripple.alpha;
              fx += (rdx / rDist) * wave * 12;
              fy += (rdy / rDist) * wave * 12;
              targetEnergy = Math.max(targetEnergy, wave * 0.9);
            }
          }

          const goalX = node.baseX + fx;
          const goalY = targetY + fy;

          node.vx = (node.vx + (goalX - node.x) * 0.16) * 0.76;
          node.vy = (node.vy + (goalY - node.y) * 0.16) * 0.76;
          node.x += node.vx;
          node.y += node.vy;
          node.energy += (targetEnergy - node.energy) * 0.14;
        } else {
          node.x = node.baseX;
          node.y = targetY;
          node.energy = 0;
        }

        if (node.energy > 0.18) {
          activeLitNodes.push(node);
        }

        const subtlePulse = reducedMotion ? 0 : Math.sin(now * 0.0014 + node.phase) * 0.035;
        const alpha = Math.min(0.85, 0.13 + subtlePulse + node.energy * 0.65);
        const radius = 1.05 + node.energy * 1.45;

        ctx.fillStyle =
          node.energy > 0.1
            ? `rgba(120, 195, 255, ${alpha.toFixed(3)})`
            : `rgba(180, 198, 232, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw crisp constellation hairlines between energized neighbor nodes near cursor
      if (!reducedMotion && activeLitNodes.length > 1) {
        const maxLinkDist = spacing * 1.55;
        const maxLinkSq = maxLinkDist * maxLinkDist;
        ctx.lineWidth = 0.85;

        for (let i = 0; i < activeLitNodes.length; i++) {
          const a = activeLitNodes[i];
          for (let j = i + 1; j < activeLitNodes.length; j++) {
            const b = activeLitNodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < maxLinkSq) {
              const linkAlpha = (1 - Math.sqrt(d2) / maxLinkDist) * Math.min(a.energy, b.energy) * 0.36;
              if (linkAlpha > 0.015) {
                ctx.strokeStyle = `rgba(96, 178, 255, ${linkAlpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      if (!reducedMotion && visible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      // Don't spawn ripples when clicking inside the Dino canvas
      if (e.target instanceof Element && e.target.closest('[data-dino-stage]')) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: Math.min(340, Math.max(220, width * 0.25)),
        alpha: 0.75,
      });
      if (ripples.length > 5) ripples.shift();
    };

    const onScroll = () => {
      scrollOffset = window.scrollY;
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ zIndex: 0 }}
    />
  );
}
