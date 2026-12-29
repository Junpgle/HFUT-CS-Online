import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import CourseUpdateHistory from '../components/CourseUpdateHistory';

const manifest = {
  generatedAt: '2026-12-29T07:00:00.000Z',
  courses: {
    '/os': {
      records: [
        {
          sha: 'new-sha',
          date: '2026-12-15T15:20:41.000Z',
          author: 'SaltGardenia',
          authorUrl: 'https://github.com/SaltGardenia',
          message: 'chore(os): 课件目录「2025变体」更名为「2025」 (#223)',
          url: 'https://github.com/SaltGardenia/HFUT-CS-Online/commit/new-sha',
          sources: ['课程内容'],
        },
        {
          sha: 'old-sha',
          date: '2026-12-10T13:48:38.000Z',
          author: 'Junpgle',
          authorUrl: 'https://github.com/Junpgle',
          message: 'docs(os): expand course materials',
          url: 'https://github.com/SaltGardenia/HFUT-CS-Online/commit/old-sha',
          sources: ['课程内容', '附件 · sunmiao0301'],
        },
      ],
      contributors: [
        {
          key: 'login:saltgardenia',
          name: 'Yaze Li',
          login: 'SaltGardenia',
          avatarUrl: 'https://github.com/SaltGardenia.png',
          profileUrl: 'https://github.com/SaltGardenia',
          commits: 3,
          lastDate: '2026-12-15T15:20:41.000Z',
        },
        {
          key: 'name:anonymous helper',
          name: 'Anonymous Helper',
          commits: 1,
          lastDate: '2026-12-10T13:48:38.000Z',
        },
      ],
      contributorsIncomplete: true,
      unavailable: false,
    },
  },
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('课程页更新信息', () => {
  it('读取失败时只给出简短提示，不渲染展开入口与贡献者', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    render(<CourseUpdateHistory base="/os" />);
    expect(screen.getByText('正在读取课程更新记录…')).toBeTruthy();
    expect(await screen.findByText('暂时无法读取课程更新记录')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByLabelText(/课程贡献者/)).toBeNull();
  });

  it('展示最后更新、更新人、更新记录与课程贡献者，并可展开、收起记录', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => manifest,
    }));

    const view = render(<CourseUpdateHistory base="/os" />);
    const toggle = await screen.findByRole('button', { name: '展开更新记录（2）' });

    expect(screen.getByText('最后更新')).toBeTruthy();
    expect(screen.getByText('更新人')).toBeTruthy();
    expect(view.container.querySelector('time')?.getAttribute('dateTime'))
      .toBe('2026-12-15T15:20:41.000Z');
    const author = screen.getByRole('link', { name: 'SaltGardenia' }) as HTMLAnchorElement;
    expect(author.href).toBe('https://github.com/SaltGardenia');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('list')).toBeNull();

    const contributors = screen.getByLabelText('课程贡献者，共 2 人');
    expect(contributors.textContent).toContain('课程贡献者 2');
    const avatar = within(contributors).getByRole('link', { name: 'Yaze Li · 3 次提交' });
    expect(avatar.getAttribute('href')).toBe('https://github.com/SaltGardenia');
    expect(within(contributors).getByText('AH').textContent).toBe('AH');
    expect(within(contributors).getByText('部分记录')).toBeTruthy();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toContain('收起更新记录');
    const list = screen.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('SaltGardenia');
    expect(items[0].textContent).toContain('课程内容');
    expect(items[1].textContent).toContain('附件 · sunmiao0301');
    expect((within(list).getByRole('link', {
      name: 'docs(os): expand course materials',
    }) as HTMLAnchorElement).href).toBe('https://github.com/SaltGardenia/HFUT-CS-Online/commit/old-sha');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toContain('展开更新记录');
    expect(screen.queryByRole('list')).toBeNull();

    view.unmount();
    render(<CourseUpdateHistory base="/net" />);
    expect(await screen.findByText('暂时无法读取课程更新记录')).toBeTruthy();
  });
});
