'use client';

import { useEffect, type RefObject } from 'react';
import './liquid-glass-materials.css';

interface LiquidGlassMaterialsProps { scope: RefObject<HTMLDivElement | null>; active: boolean; materialTheme: 'light' | 'dark' }

const surfaceSelector = [
  '[data-liquid-surface="trip"]',
  '[data-liquid-region="days"] button',
  '[data-liquid-region="plan-actions"] button',
  '[data-liquid-surface="navigation"]',
  '[data-liquid-surface="fab"]',
  '[data-activity-time]',
  '[data-liquid-region="map"] .maplibregl-ctrl-group',
  '.MuiButton-root',
  // Autocomplete controls already sit on the input's glass surface.
  '.MuiIconButton-root:not(.MuiAutocomplete-popupIndicator, .MuiAutocomplete-clearIndicator)',
  '.MuiChip-clickable',
  '.MuiToggleButton-root',
  '.MuiInputBase-root',
].join(',');

const overlaySelector = '.MuiPopover-paper, .MuiDialog-paper, .MuiAutocomplete-paper';
const standaloneOverlaySelector = '[data-liquid-popover="trip-switcher"] .MuiPopover-paper, .MuiPopover-paper[data-liquid-popover="liquid"], .MuiDialog-paper[data-liquid-dialog]';

export default function LiquidGlassMaterials({ scope, active, materialTheme }: LiquidGlassMaterialsProps) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const body = root.ownerDocument.body;
    const overlays = active ? overlaySelector : standaloneOverlaySelector;
    const selector = surfaceSelector + ',' + overlays;
    const bound = '[data-vivu-material-bound], [data-vivu-liquid-overlay]';
    const previousThemes = new Map<HTMLElement, string | null>();

    // A stable data attribute survives MUI class changes. Repeated list controls
    // share the same CSS surface without a React component or SVG filter per row.
    const attach = (element: HTMLElement) => {
      if (element.closest('[data-liquid-skip]')) return;
      const inside = root.contains(element);
      if (!inside && element.matches(overlays)) {
        if (!previousThemes.has(element)) previousThemes.set(element, element.getAttribute('data-theme'));
        element.setAttribute('data-vivu-liquid-overlay', '');
        element.setAttribute('data-theme', materialTheme);
        return;
      }
      if (inside ? !active && !element.closest('[data-vivu-liquid]') : !element.closest('[data-vivu-liquid-overlay]')) return;
      if (element.matches('[data-segment], [aria-roledescription="sortable"], [aria-roledescription="draggable"]')) return;
      element.setAttribute('data-vivu-material-bound', '');
    };
    const detach = (element: HTMLElement) => {
      element.removeAttribute('data-vivu-material-bound');
      if (!previousThemes.has(element)) return;
      const previous = previousThemes.get(element);
      element.removeAttribute('data-vivu-liquid-overlay');
      if (previous == null) element.removeAttribute('data-theme');
      else element.setAttribute('data-theme', previous);
      previousThemes.delete(element);
    };
    const visit = (node: Element, match: string, apply: (element: HTMLElement) => void) => {
      if (node instanceof HTMLElement && node.matches(match)) apply(node);
      if (node.childElementCount) node.querySelectorAll<HTMLElement>(match).forEach(apply);
    };
    visit(body, selector, attach);
    const observer = new MutationObserver(records => {
      // Process only changed subtrees. Ignore text, hover, map marker moves
      // and selection changes, which do not change the material type.
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node instanceof Element) visit(node, bound, detach);
        }
      }
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement && node.isConnected) visit(node, selector, attach);
        }
      }
    });
    observer.observe(body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      visit(body, bound, detach);
      previousThemes.forEach((_, paper) => detach(paper));
    };
  }, [active, scope, materialTheme]);

  return null;
}
