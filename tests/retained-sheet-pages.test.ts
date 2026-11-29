// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { SheetPage } from '../src/ui/PaperFrame';
import { RetainedCardHideEffect, RetainedCardVisibility } from '../src/ui/RetainedCardVisibility';
import { RetainedSheetPages } from '../src/ui/RetainedSheetPage';

beforeAll(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let host: HTMLDivElement | undefined;
let root: Root | undefined;

afterEach(() => {
  if (root) act(() => root!.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
});

function StatefulSpellsPanel({ value, onHide }: { value: number; onHide: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  return createElement(
    'div',
    { className: 'spells-sheet', 'data-value': String(value), 'data-collapsed': String(collapsed) },
    createElement(RetainedCardHideEffect, { hide: onHide }),
    createElement('button', { type: 'button', onClick: () => setCollapsed(v => !v) }, '折叠一环'),
  );
}

describe('RetainedSheetPages', () => {
  it('retains visited tab state, prevents :has() leakage in .paper, fires hide effects, and skips inactive re-renders', () => {
    host = document.createElement('div');
    host.className = 'paper';
    document.body.appendChild(host);
    root = createRoot(host);

    const renderCounts: Record<string, number> = {};
    const onSpellsHide = vi.fn();

    const draw = (activePage: SheetPage, value: number, outerActive = true) => {
      act(() => {
        root!.render(
          createElement(
            RetainedCardVisibility.Provider,
            { value: outerActive },
            createElement(RetainedSheetPages, {
              characterId: 'card-1',
              activePage,
              version: [value],
              renderPage: page => {
                renderCounts[page] = (renderCounts[page] || 0) + 1;
                if (page === '主要') return createElement('div', { className: 'overview-sheet' }, `主要-${value}`);
                if (page === '法术') return createElement(StatefulSpellsPanel, { value, onHide: onSpellsHide });
                return createElement('div', { className: 'inventory-sheet' }, `背包-${value}`);
              },
            }),
          ),
        );
      });
    };

    draw('主要', 1);
    expect(host.querySelector('.overview-sheet')?.textContent).toBe('主要-1');
    expect(renderCounts['主要']).toBe(1);
    expect(renderCounts['法术']).toBeUndefined();

    // Switch to 法术: overview-sheet is detached from .paper (zero :has(.overview-sheet) leakage)
    draw('法术', 1);
    expect(host.querySelector('.overview-sheet')).toBeNull();
    expect(host.querySelector('.spells-sheet')?.getAttribute('data-collapsed')).toBe('false');
    expect(renderCounts['主要']).toBe(1);
    expect(renderCounts['法术']).toBe(1);

    // Collapse spell level inside 法术
    act(() => {
      host!.querySelector<HTMLButtonElement>('.spells-sheet button')!.click();
    });
    expect(host.querySelector('.spells-sheet')?.getAttribute('data-collapsed')).toBe('true');
    expect(onSpellsHide).not.toHaveBeenCalled();

    // Switch to 背包: RetainedCardHideEffect fires on 法术, and subsequent version updates skip 主要 & 法术
    draw('背包', 1);
    expect(onSpellsHide).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.spells-sheet')).toBeNull();
    expect(host.querySelector('.inventory-sheet')?.textContent).toBe('背包-1');

    draw('背包', 2);
    draw('背包', 3);
    expect(host.querySelector('.inventory-sheet')?.textContent).toBe('背包-3');
    expect(renderCounts['主要']).toBe(1);
    expect(renderCounts['法术']).toBe(1);

    // Switch back to 法术: collapsed state is preserved AND latest version value (3) is reconciled
    draw('法术', 3);
    expect(host.querySelector('.spells-sheet')?.getAttribute('data-collapsed')).toBe('true');
    expect(host.querySelector('.spells-sheet')?.getAttribute('data-value')).toBe('3');
    expect(renderCounts['法术']).toBe(2);

    // Outer card deactivation propagates RetainedCardVisibility=false to the active page too
    draw('法术', 3, false);
    expect(onSpellsHide).toHaveBeenCalledTimes(2);
  });
});
