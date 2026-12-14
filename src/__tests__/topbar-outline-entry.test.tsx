// @vitest-environment jsdom
/**
 * 顶栏「知识清单」入口的跳转契约。
 *
 * 回归：在练习页 / 附件页点「知识清单」原本只展开左栏、让当前项闪一下，
 * 路由不动 —— 两端都是 `.deck-tab`，指示器也看不出位移，用户以为点了没反应。
 * 现在它必须真的回到课程首页（总目录）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LayoutPrefsProvider } from '../lib/layoutPrefs';
import { TocProvider } from '../lib/toc';
import OsCourse from '../courses/OsCourse';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.navRail;
  delete document.documentElement.dataset.tocRail;
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  // jsdom 31 自带 matchMedia，恒返回 matches:false；顶栏据此判断是否走抽屉
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  Element.prototype.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

let current = '';
function Probe() {
  current = useLocation().pathname;
  return null;
}

const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LayoutPrefsProvider>
        <TocProvider>
          <Probe />
          <Routes>
            <Route path="/os/*" element={<OsCourse />} />
          </Routes>
        </TocProvider>
      </LayoutPrefsProvider>
    </MemoryRouter>,
  );

const outlineButton = (c: HTMLElement) => c.querySelector<HTMLElement>('.topbar nav.deck-tabs button.deck-tab')!;

describe('顶栏「知识清单」点了要回来', () => {
  it('附件页点知识清单 → 回到课程首页', async () => {
    const { container } = show('/os/attachments');
    expect(current).toBe('/os/attachments');

    outlineButton(container).click();

    await waitFor(() => expect(current).toBe('/os'));
  });

  it('练习页点知识清单 → 回到课程首页', async () => {
    const { container } = show('/os/practice');
    expect(current).toBe('/os/practice');

    outlineButton(container).click();

    await waitFor(() => expect(current).toBe('/os'));
  });

  it('章节页点知识清单 → 不改变路由，只回左栏定位', async () => {
    const { container } = show('/os');
    expect(current).toBe('/os');

    outlineButton(container).click();
    await new Promise((r) => setTimeout(r, 40));

    // 已经在清单里，路由不动
    expect(current).toBe('/os');
  });
});
