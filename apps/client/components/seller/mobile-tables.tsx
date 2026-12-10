'use client';

import { useEffect } from 'react';

/**
 * On a phone, tables are drawn as cards (see globals.css). Each cell needs its column's name to show beside the value,
 * so this copies every header cell's text onto the cells below it as `data-label`. It watches the page, because lists
 * load and change after the first paint.
 */
export function MobileTables() {
  useEffect(() => {
    const root = document.querySelector('.seller-main');
    if (!root) return;
    const label = () => {
      root.querySelectorAll('table').forEach((table) => {
        // A column of action buttons has no name to show: its buttons use the whole card width.
        const heads = Array.from(table.querySelectorAll('thead th')).map((th) => ((th.textContent ?? '').trim().match(/^actions?$/i) ? '' : (th.textContent ?? '').trim()));
        if (heads.length === 0) return;
        table.querySelectorAll('tbody tr').forEach((row) => {
          Array.from(row.children).forEach((cell, i) => {
            if (cell instanceof HTMLElement && !cell.hasAttribute('colspan') && cell.dataset.label !== (heads[i] ?? '')) cell.dataset.label = heads[i] ?? '';
          });
        });
      });
    };
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(label);
    };
    label();
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return null;
}
