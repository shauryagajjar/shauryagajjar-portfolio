import { useEffect, useRef } from 'react';

interface SelectionLine {
  top: number;
  bottom: number;
  left: number;
  right: number;
  mid: number;
}

/**
 * Recreates javii.es's custom text-selection overlay:
 * renders translucent blue selection bands behind selected characters,
 * animated vertical bars with lollipop handles at start/end, and triggers
 * the per-character chromatic glitch flash as characters enter the selection.
 */
export default function SelectionOverlay() {
  const bandsRef = useRef<HTMLDivElement>(null);
  const handlesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bandsEl = bandsRef.current;
    const handlesEl = handlesRef.current;
    const columnEl = bandsEl?.parentElement;

    if (!bandsEl || !handlesEl || !columnEl) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    columnEl.dataset.selection = '';

    const bandPool: HTMLDivElement[] = [];
    const [startHandle, endHandle] = ['selection-start', 'selection-end'].map((cls) => {
      const el = document.createElement('div');
      el.className = `selection-handle ${cls}`;
      el.hidden = true;
      handlesEl.append(el);
      return el;
    });

    let activeChars = new Set<HTMLElement>();
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const sel = window.getSelection();
      const range = sel && sel.rangeCount > 0 && !sel.isCollapsed ? sel.getRangeAt(0) : null;
      const selectedSpans: HTMLElement[] = [];

      if (range && range.intersectsNode(columnEl)) {
        const charNodes = columnEl.querySelectorAll<HTMLElement>('.glitch-word > span');
        for (const span of charNodes) {
          const textNode = span.firstChild;
          if (!textNode || textNode.nodeType !== Node.TEXT_NODE) continue;
          const len = textNode.textContent?.length ?? 0;
          if (
            range.comparePoint(textNode, len) < 0 ||
            range.comparePoint(textNode, 0) > 0 ||
            (range.startContainer === textNode && range.startOffset >= len) ||
            (range.endContainer === textNode && range.endOffset <= 0)
          ) {
            continue;
          }
          selectedSpans.push(span);
        }
      }

      const colRect = columnEl.getBoundingClientRect();
      const lines: SelectionLine[] = [];
      let currentLine: SelectionLine | null = null;

      for (const span of selectedSpans) {
        const rect = span.getBoundingClientRect();
        if (!rect.width) continue;
        const top = rect.top - colRect.top;
        const bottom = rect.bottom - colRect.top;
        const left = rect.left - colRect.left;
        const right = rect.right - colRect.left;
        const mid = (top + bottom) / 2;

        if (
          currentLine &&
          Math.abs(mid - currentLine.mid) < (bottom - top) / 2 &&
          left - currentLine.right < 14
        ) {
          currentLine.right = Math.max(currentLine.right, right);
          currentLine.top = Math.min(currentLine.top, top);
          currentLine.bottom = Math.max(currentLine.bottom, bottom);
        } else {
          currentLine = { top, bottom, left, right, mid };
          lines.push(currentLine);
        }
      }

      const nextSet = new Set(selectedSpans);
      const newlySelected = selectedSpans.filter((el) => !activeChars.has(el));
      const stagger = newlySelected.length ? Math.min(12, 320 / newlySelected.length) : 0;

      newlySelected.forEach((el, idx) => {
        el.style.setProperty('--s', `${Math.round(idx * stagger)}ms`);
        el.dataset.sel = '';
      });

      for (const prev of activeChars) {
        if (!nextSet.has(prev)) {
          delete prev.dataset.sel;
        }
      }
      activeChars = nextSet;

      lines.forEach((line, idx) => {
        if (!bandPool[idx]) {
          const div = document.createElement('div');
          div.className = 'selection-band';
          div.hidden = true;
          bandsEl.append(div);
          bandPool[idx] = div;
        }
        const band = bandPool[idx];
        band.style.translate = `${line.left}px ${line.top - 2}px`;
        band.style.width = `${line.right - line.left}px`;
        band.style.height = `${line.bottom - line.top + 4}px`;
        band.hidden = false;
      });

      for (let i = lines.length; i < bandPool.length; i++) {
        bandPool[i].hidden = true;
      }

      const first = lines[0];
      const last = lines[lines.length - 1];

      for (const [handle, line, x] of [
        [startHandle, first, first?.left],
        [endHandle, last, last?.right],
      ] as const) {
        if (!line || x === undefined) {
          handle.hidden = true;
          continue;
        }
        handle.style.translate = `${x}px ${line.top - 2}px`;
        handle.style.height = `${line.bottom - line.top + 4}px`;
        handle.hidden = false;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    document.addEventListener('selectionchange', schedule);
    window.addEventListener('resize', schedule);

    return () => {
      document.removeEventListener('selectionchange', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(rafId);
      for (const el of activeChars) {
        delete el.dataset.sel;
      }
      delete columnEl.dataset.selection;
      bandsEl.replaceChildren();
      handlesEl.replaceChildren();
    };
  }, []);

  return (
    <>
      <div ref={bandsRef} aria-hidden="true" className="selection-bands" />
      <div ref={handlesRef} aria-hidden="true" className="selection-handles" />
    </>
  );
}
