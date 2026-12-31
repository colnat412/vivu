'use client';

import { useLayoutEffect, useRef, type PointerEvent } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { SEGMENTED_RADIUS } from '@/base/theme/segmented-control';

const rowHeight = 40;
const digits = (value: number) => String(value).padStart(2, '0');

interface ColumnProps {
  label: string;
  count: number;
  value: number | null;
  disabled?: boolean;
  select: (value: number) => void;
}

function Column({ label, count, value, disabled, select }: ColumnProps) {
  const ref = useRef<HTMLDivElement>(null);
  const index = value ?? 0;
  const scrollingIndex = useRef<number | null>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    // Don't interrupt native momentum when the parent echoes a scroll selection.
    if (node && scrollingIndex.current !== index) node.scrollTop = index * rowHeight;
    scrollingIndex.current = null;
  }, [index]);

  const drag = useRef<{ id: number; y: number; top: number; moved: boolean } | null>(null);
  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!start.moved) return;
    const node = event.currentTarget;
    const next = Math.round(node.scrollTop / rowHeight);
    node.scrollTop = next * rowHeight;
    node.style.removeProperty('scroll-snap-type');
    if (!disabled && next !== (scrollingIndex.current ?? index)) select(next);
  };

  return <Box sx={{ flex: 1, minWidth: 0 }}>
    <Typography variant="caption" component="div" color="text.secondary" align="center">{label}</Typography>
    <Box sx={{
      position: 'relative', mt: 0.5,
      '&::before': {
        content: '""', position: 'absolute', insetInline: 0, top: '50%', transform: 'translateY(-50%)',
        height: rowHeight - 4, borderRadius: SEGMENTED_RADIUS, pointerEvents: 'none',
        bgcolor: disabled ? 'action.disabledBackground' : 'primary.main',
      },
    }}>
      <Box ref={ref} style={{ scrollbarWidth: 'none' }} role="listbox" aria-label={label} aria-disabled={disabled}
        onPointerDown={event => {
          // Touch scrolling already has native momentum and click cancellation.
          if (disabled || event.pointerType !== 'mouse' || event.button !== 0) return;
          drag.current = { id: event.pointerId, y: event.clientY, top: event.currentTarget.scrollTop, moved: false };
        }}
        onPointerMove={event => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId || !(event.buttons & 1)) return;
          const node = event.currentTarget;
          const delta = start.y - event.clientY;
          if (!start.moved) {
            if (Math.abs(delta) < 4) return;
            // Capture on the column so releasing a drag cannot activate a row.
            node.setPointerCapture(event.pointerId);
            node.style.scrollSnapType = 'none';
            start.moved = true;
          }
          node.scrollTop = start.top + delta;
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onScroll={event => {
          const next = Math.round(event.currentTarget.scrollTop / rowHeight);
          if (disabled || next < 0 || next >= count || next === (scrollingIndex.current ?? index)) return;
          scrollingIndex.current = next;
          select(next);
        }}
        onKeyDown={event => {
          const next = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: count - 1 }[event.key];
          if (disabled || next == null) return;
          event.preventDefault();
          const target = Math.max(0, Math.min(count - 1, next));
          select(target);
          (event.currentTarget.children[target] as HTMLElement).focus({ preventScroll: true });
        }}
        sx={{
          position: 'relative', height: rowHeight * 5, overflowY: disabled ? 'hidden' : 'auto',
          scrollSnapType: 'y mandatory', overscrollBehaviorY: 'contain', touchAction: 'pan-y pinch-zoom',
          '&::-webkit-scrollbar': { display: 'none' },
          '&::before, &::after': { content: '""', display: 'block', height: rowHeight * 2 },
          '@media (max-height: 520px)': {
            height: rowHeight * 3,
            '&::before, &::after': { height: rowHeight },
          },
          '@media (forced-colors: none) and (prefers-contrast: no-preference)': {
            maskImage: 'linear-gradient(transparent, black 28%, black 72%, transparent)',
          },
          '& > button': {
            display: 'block', scrollSnapAlign: 'center', height: rowHeight, width: '100%', border: 0,
            background: 'none', color: disabled ? 'text.disabled' : 'text.secondary', cursor: disabled ? 'default' : 'grab',
            '&:active': { cursor: disabled ? 'default' : 'grabbing' },
            p: 0, fontFamily: 'inherit', fontSize: 15, fontWeight: 500, fontVariantNumeric: 'tabular-nums',
            WebkitTapHighlightColor: 'transparent', userSelect: 'none',
            '&:focus-visible': { outline: '2px solid', outlineOffset: -3, borderRadius: SEGMENTED_RADIUS },
            '&[aria-selected="true"]': {
              color: disabled ? 'text.disabled' : 'primary.contrastText', fontWeight: 700,
              '@media (forced-colors: active)': { color: 'HighlightText', backgroundColor: 'Highlight' },
            },
          },
        }}>
        {Array.from({ length: count }, (_, n) => (
          <button type="button" role="option" aria-selected={index === n} key={n}
            disabled={disabled} tabIndex={index === n ? 0 : -1} onClick={() => select(n)}>
            {digits(n)}
          </button>
        ))}
      </Box>
    </Box>
  </Box>;
}

export default function AppTimeWheel({ value, hours, minutes, disabled, onChange }: {
  value: string; hours: string; minutes: string; disabled?: boolean; onChange: (time: string) => void;
}) {
  const [hour, minute] = value ? value.split(':').map(Number) : [null, null];
  // Both columns can emit scroll events before React commits the next value.
  const parts = useRef([hour ?? 0, minute ?? 0]);
  useLayoutEffect(() => {
    parts.current = [hour ?? 0, minute ?? 0];
  }, [hour, minute]);
  const update = (column: 0 | 1, next: number) => {
    parts.current[column] = next;
    onChange(parts.current.map(digits).join(':'));
  };
  return <Stack direction="row" spacing={1} sx={{ px: 0.5 }}>
    <Column label={hours} count={24} value={hour} disabled={disabled}
      select={n => update(0, n)} />
    <Column label={minutes} count={60} value={minute} disabled={disabled}
      select={n => update(1, n)} />
  </Stack>;
}
