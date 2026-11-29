import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { SheetPage } from './PaperFrame';
import { RetainedCardVisibility, useRetainedCardActive } from './RetainedCardVisibility';

const ALL_PAGES: readonly SheetPage[] = ['主要', '特性', '背景', '法术', '背包'];

const same = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]));

function FrozenBodyInner({ version, render }: { active: boolean; version: readonly unknown[]; render: () => ReactNode }) {
  const renderedRef = useRef<{ version: readonly unknown[]; node: ReactNode } | undefined>(undefined);
  if (!renderedRef.current || !same(renderedRef.current.version, version)) {
    renderedRef.current = { version, node: render() };
  }
  return <>{renderedRef.current.node}</>;
}

const FrozenBody = memo(
  FrozenBodyInner,
  (prev, next) => !next.active || (prev.active && same(prev.version, next.version)),
);

function createPageHost(page: SheetPage): HTMLDivElement {
  const host = document.createElement('div');
  host.className = 'sheet-page-host';
  host.dataset.sheetPageHost = page;
  host.style.display = 'contents';
  return host;
}

/** Keep visited pages of a character alive in detached portal containers so
 * switching tabs preserves collapsed spell levels, filters, and UI state
 * with zero `:has()` leakage into `.paper` and zero re-renders while inactive. */
export function RetainedSheetPages({
  characterId,
  activePage,
  version,
  renderPage,
}: {
  characterId: string;
  activePage: SheetPage;
  exporting?: boolean;
  version: readonly unknown[];
  renderPage: (page: SheetPage, dropPage: () => void) => ReactNode;
}) {
  const outerActive = useRetainedCardActive();
  if (typeof document === 'undefined') {
    return <>{renderPage(activePage, () => {})}</>;
  }
  const [visitedByCard, setVisitedByCard] = useState<Record<string, SheetPage[]>>(() => ({ [characterId]: [activePage] }));
  const currentVisited = visitedByCard[characterId]?.includes(activePage)
    ? visitedByCard[characterId]
    : [...(visitedByCard[characterId] || []), activePage];
  useEffect(() => {
    setVisitedByCard(prev => {
      const existing = prev[characterId] || [];
      if (existing.includes(activePage) && Object.keys(prev).length === 1) return prev;
      return { [characterId]: existing.includes(activePage) ? existing : [...existing, activePage] };
    });
  }, [characterId, activePage]);

  const hostsRef = useRef<{ id: string; pages: Map<SheetPage, HTMLDivElement> }>({ id: characterId, pages: new Map() });
  if (hostsRef.current.id !== characterId) {
    hostsRef.current = { id: characterId, pages: new Map() };
  }
  const cardHosts = hostsRef.current.pages;
  const pages = ALL_PAGES.filter(p => currentVisited.includes(p));
  for (const page of pages) {
    if (!cardHosts.has(page)) cardHosts.set(page, createPageHost(page));
  }
  const activeHost = cardHosts.get(activePage)!;
  const slotRef = useRef<HTMLDivElement | null>(null);
  const syncSlot = useCallback(
    (slot: HTMLDivElement | null) => {
      slotRef.current = slot;
      if (!slot) return;
      if (slot.firstChild !== activeHost || slot.childNodes.length !== 1) {
        slot.replaceChildren(activeHost);
      }
    },
    [activeHost],
  );
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (slot && (slot.firstChild !== activeHost || slot.childNodes.length !== 1)) {
      slot.replaceChildren(activeHost);
    }
  }, [activeHost]);

  const dropPage = (page: SheetPage) => {
    cardHosts.delete(page);
    setVisitedByCard(prev => ({
      ...prev,
      [characterId]: (prev[characterId] || []).filter(p => p !== page),
    }));
  };

  return (
    <>
      <div className="sheet-page-slot" style={{ display: 'contents' }} ref={syncSlot} />
      {pages.map(page => {
        const host = cardHosts.get(page)!;
        const isActive = page === activePage;
        return createPortal(
          <RetainedCardVisibility.Provider value={outerActive && isActive}>
            <FrozenBody active={outerActive && isActive} version={version} render={() => renderPage(page, () => dropPage(page))} />
          </RetainedCardVisibility.Provider>,
          host,
          `${characterId}:${page}`,
        );
      })}
    </>
  );
}
