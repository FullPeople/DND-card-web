// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot } from 'react-dom/client';
import { newCharacter, uid, type Entry } from '../src/core/model';
import { evaluate } from '../src/core/engine';
import { validateCharacter } from '../src/core/validation';
import { IdentityToken } from '../src/ui/IdentityToken';
import { AutoSheetName } from '../src/ui/AutoSheetName';
import { NumberInput } from '../src/ui/NumberInput';
import { SheetEditContext, AdjustedValue } from '../src/ui/SheetEdit';
import { Overview } from '../src/ui/Overview';
import { CloudSaveContext } from '../src/cloud/CloudSaveContext';
import { CloudCardControl } from '../src/cloud/CloudCardControl';

beforeAll(() => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof globalThis.matchMedia !== 'function') {
    globalThis.matchMedia = (() => ({
      matches: true,
      media: '',
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    })) as unknown as typeof matchMedia;
  }
});

function sampleClass(): Entry {
  return {
    id: 'kiwee:class:Fighter:XPHB',
    kind: 'class',
    name: '战士',
    english: 'Fighter',
    source: 'XPHB',
    edition: '2024',
    packId: 'core',
    revision: '1',
    entries: ['战士职业测试条目'],
    raw: { hd: { number: 1, faces: 10 } },
  };
}

describe('Batch 1: standalone input clamping, lock coexistence, and read-only controls', () => {
  it('truncates decimal class levels in IdentityToken so stored characters stay schema-valid', async () => {
    const c = newCharacter('2024');
    const selectionId = uid();
    c.selections.push({ id: selectionId, entry: sampleClass(), level: 1, quantity: 1, equipped: false });
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          createElement(
            SheetEditContext.Provider,
            { value: true },
            createElement(IdentityToken, {
              row: c.selections[0],
              c,
              inspect: () => {},
              edit: fn => fn(c),
            }),
          ),
        );
      });
      const input = host.querySelector('input[aria-label="战士等级"]') as HTMLInputElement;
      expect(input).toBeTruthy();
      await act(async () => {
        input.focus();
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
        setter.call(input, '2.7');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.blur();
      });
      expect(c.selections[0].level).toBe(2);
      expect(() => validateCharacter(c)).not.toThrow();
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('truncates decimal sheet bonus adjustments so stored characters remain valid', async () => {
    const c = newCharacter('2024');
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          createElement(
            SheetEditContext.Provider,
            { value: true },
            createElement(AdjustedValue, {
              c,
              value: 10,
              target: 'ac',
              label: '护甲等级',
              edit: fn => fn(c),
            }),
          ),
        );
      });
      const input = host.querySelector('input[aria-label="护甲等级调整值"]') as HTMLInputElement;
      await act(async () => {
        input.focus();
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
        setter.call(input, '3.8');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.blur();
      });
      expect(c.sheetBonuses?.ac).toBe(3);
      expect(() => validateCharacter(c)).not.toThrow();
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('blocks programmatic/input mutations on readOnly NumberInput and AutoSheetName', async () => {
    const onNumber = vi.fn();
    const onName = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          createElement(
            'div',
            null,
            createElement(NumberInput, { 'aria-label': '力量基础值', readOnly: true, value: 16, onChange: onNumber }),
            createElement(AutoSheetName, { value: '艾莉亚', readOnly: true, change: onName }),
          ),
        );
      });
      const num = host.querySelector('input[aria-label="力量基础值"]') as HTMLInputElement;
      const name = host.querySelector('textarea[aria-label="角色姓名"]') as HTMLTextAreaElement;
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(num, '20');
        num.dispatchEvent(new Event('input', { bubbles: true }));
        num.blur();
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(name, '被篡改');
        name.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(onNumber).not.toHaveBeenCalled();
      expect(onName).not.toHaveBeenCalled();
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('marks HP, temp HP, death saves, and hit dice readOnly/disabled when Overview is readOnly', async () => {
    const c = newCharacter('2024');
    c.selections.push({ id: uid(), entry: sampleClass(), level: 1, quantity: 1, equipped: false });
    c.runtime.resources['hit-die:10'] = { name: 'd10 生命骰', current: 1, max: 1, automatic: true };
    const d = evaluate(c);
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          createElement(Overview, {
            c,
            d,
            readOnly: true,
            statusRibbon: null,
            addEntry: () => {},
            edit: () => {},
            browse: () => {},
            inspect: () => {},
            renderSelection: () => null,
            onLink: () => {},
            openResources: () => {},
            openQuickbar: () => {},
            pinDrop: () => {},
          }),
        );
      });
      expect((host.querySelector('input[aria-label="当前生命值"]') as HTMLInputElement).readOnly).toBe(true);
      expect((host.querySelector('input[aria-label="临时生命值"]') as HTMLInputElement).readOnly).toBe(true);
      expect((host.querySelector('input[aria-label="死亡豁免成功1"]') as HTMLInputElement).disabled).toBe(true);
      expect((host.querySelector('button[aria-label="d10 生命骰 1，可用"]') as HTMLButtonElement).disabled).toBe(true);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('omits the room-only lock button on standalone CloudCardControl while rendering cloud card settings', () => {
    const html = renderToStaticMarkup(
      createElement(
        CloudSaveContext.Provider,
        {
          value: {
            states: { 'card-1': { phase: 'saved', cloudId: 'JVGCGQ' } },
            session: { authenticated: true, qqLogin: 'ready', account: { id: 'acc-1', qq: '10001', nickname: '测试玩家甲' } },
            refreshSession: async () => {},
            request: () => {},
            beforeLogin: async () => {},
            disabled: false,
          },
        },
        createElement(CloudCardControl, { id: 'card-1', name: '艾莉亚', locked: true, lock: () => {} }),
      ),
    );
    expect(html).not.toContain('aria-label="解锁角色卡"');
    expect(html).not.toContain('aria-label="上锁角色卡"');
    expect(html).toContain('aria-label="云端卡设置"');
  });
});
