import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import ChapterUpdateTime from '../components/ChapterUpdateTime';
import { injectChapterUpdateTimes } from '../lib/chapterUpdatesHtml';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('章节更新时间', () => {
  it('读取所属章节的具体时间与更新人，支持不同文案，并对缺失章节保持静默', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        generatedAt: '2026-12-29T08:00:00.000Z',
        courses: {
          '/os': {
            records: [
              {
                sha: 'chapter-new',
                date: '2026-12-15T15:20:41.000Z',
                author: 'SaltGardenia',
                authorUrl: 'https://github.com/SaltGardenia',
                message: 'chore(os): 更新本章内容',
                url: 'https://github.com/SaltGardenia/HFUT-CS-Online/commit/chapter-new',
                sources: ['课程内容'],
                chapters: ['ch1'],
              },
              {
                sha: 'chapter-two',
                date: '2026-12-10T13:48:38.000Z',
                author: 'Junpgle',
                message: 'docs(os): 第二章更新',
                url: 'https://github.com/SaltGardenia/HFUT-CS-Online/commit/chapter-two',
                sources: ['课程内容'],
                chapters: ['ch2'],
              },
              {
                sha: 'chapter-old',
                date: '2026-12-08T09:00:00.000Z',
                author: 'Junpgle',
                message: 'docs(os): 补充本章讲义与例题',
                url: 'https://github.com/SaltGardenia/HFUT-CS-Online/commit/chapter-old',
                sources: ['课程内容'],
                chapters: ['ch1'],
              },
            ],
            contributors: [],
            contributorsIncomplete: false,
            unavailable: false,
          },
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const view = render(
      <>
        <ChapterUpdateTime base="/os" chapterId="ch1" />
        <ChapterUpdateTime base="/os" chapterId="ch2" label="本讲更新于" inCard />
        <ChapterUpdateTime base="/os" chapterId="missing" />
      </>,
    );

    await waitFor(() => {
      expect(view.container.querySelectorAll('.chapter-updated')).toHaveLength(2);
    });
    const metadata = [...view.container.querySelectorAll('.chapter-updated')];
    const firstTime = metadata[0].querySelector('time.chapter-update-time');
    const secondTime = metadata[1].querySelector('time.chapter-update-time');
    expect(firstTime?.getAttribute('dateTime')).toBe('2026-12-15T15:20:41.000Z');
    expect(firstTime?.textContent).toMatch(/^更新于 \d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/);
    expect(firstTime?.getAttribute('title')).toContain('更新于');
    expect(metadata[0].textContent).toContain('更新人 SaltGardenia');
    expect(metadata[0].querySelector('a.chapter-update-author-link')?.getAttribute('href'))
      .toBe('https://github.com/SaltGardenia');
    expect(secondTime?.getAttribute('dateTime')).toBe('2026-12-10T13:48:38.000Z');
    expect(secondTime?.textContent).toMatch(/^本讲更新于 \d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/);
    expect(metadata[1].textContent).toContain('更新人 Junpgle');
    expect(metadata[1].querySelector('a.chapter-update-author-link')).toBeNull();
    expect(metadata[1].querySelector('time.chapter-update-time')?.getAttribute('title')).toContain('更新于');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const toggle = screen.getByRole('button', { name: /展开更新记录（2）/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(view.container.querySelector('.update-history-list')).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toContain('收起更新记录');
    const list = view.container.querySelector('.update-history-list');
    expect(list).not.toBeNull();
    const items = within(list as HTMLElement).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('SaltGardenia');
    expect(items[0].textContent).toContain('chore(os): 更新本章内容');
    expect((within(list as HTMLElement).getByRole('link', {
      name: 'docs(os): 补充本章讲义与例题',
    }) as HTMLAnchorElement).href).toBe('https://github.com/SaltGardenia/HFUT-CS-Online/commit/chapter-old');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toContain('展开更新记录');
    expect(view.container.querySelector('.update-history-list')).toBeNull();
  });

  it('只给可解析为章节的静态 HTML 卡片补充时间，且重复处理不会重复插入', () => {
    const html = [
      '<a class="card" href="/net/deck/ch1"><h3>第一章</h3><p>摘要</p></a>',
      '<a href="/net/deck/ch1">正文里的普通链接</a>',
      '<a class="card" href="/net/deck/missing"><h3>无数据章节</h3></a>',
    ].join('');
    const resolve = (href: string) => href.match(/^\/net\/deck\/(ch\d+)$/)?.[1] ?? null;
    const updates = {
      ch1: {
        date: '2026-12-15T15:20:41.000Z',
        author: 'SaltGardenia',
        authorUrl: 'https://github.com/SaltGardenia',
        records: [],
      },
    };

    const once = injectChapterUpdateTimes(html, updates, resolve);
    expect(once.match(/class="chapter-updated"/g)).toHaveLength(1);
    expect(once).toContain('<span class="chapter-updated-summary">');
    expect(once).toContain('<time class="chapter-update-time" datetime="2026-12-15T15:20:41.000Z">更新于 ');
    expect(once).toContain('<span class="chapter-update-author">更新人 SaltGardenia</span>');
    expect(once).not.toContain('<a class="course-update-link');
    expect(once).toContain('<a href="/net/deck/ch1">正文里的普通链接</a>');
    expect(once).toContain('<a class="card" href="/net/deck/missing"><h3>无数据章节</h3></a>');
    expect(injectChapterUpdateTimes(once, updates, resolve)).toBe(once);
  });
});
