import { describe, expect, it } from 'vitest';
import {
  cleanNavigationLabel,
  getHierarchicalParentPath,
  isHierarchicalTransition,
  shouldShowContextualReturn,
} from '../lib/routeHierarchy';

const location = (pathname: string, state?: unknown) => ({
  pathname,
  search: '',
  hash: '',
  state,
});

describe('课程路由的层级返回', () => {
  it.each([
    ['/net', '/'],
    ['/net/deck/ch3', '/net'],
    ['/os/chapter/ch2', '/os'],
    ['/net/practice', '/net'],
    ['/net/practice/paper-2024', '/net/practice'],
    ['/net/practice/wrongbook', '/net/practice'],
    ['/net/practice/favorites', '/net/practice'],
    ['/net/attachments', '/net'],
    ['/ds/visual/quick-sort', '/ds/visual'],
    ['/ds/simulator/heap', '/ds/simulator'],
    ['/quiz/maogai', '/'],
    ['/quiz/maogai/quiz/learn', '/quiz/maogai'],
    ['/quiz/maogai/book/wrong', '/quiz/maogai'],
    ['/course/待建设课程', '/'],
  ])('%s 的父级是 %s', (path, parent) => {
    expect(getHierarchicalParentPath(path)).toBe(parent);
  });

  it('站点首页没有父级', () => {
    expect(getHierarchicalParentPath('/')).toBeNull();
  });

  it.each([
    // 课程根只会重定向回子页面：返回键必须直接回站点首页，否则点击后被 replace 回原页面
    ['/dscd/attachments', '/'],
    ['/ncd/attachments', '/'],
    ['/java/attachments', '/'],
    ['/ai/practice', '/'],
    ['/nlu/deck/nlu1', '/'],
    ['/bd/deck/bd1', '/'],
    ['/dscd', '/'],
  ])('课程根为重定向占位时 %s 的父级是站点首页 %s', (path, parent) => {
    expect(getHierarchicalParentPath(path)).toBe(parent);
  });
});

describe('上下文返回入口的显示规则', () => {
  it('课程首页进入章节、练习列表进入试卷时不重复显示父级返回条', () => {
    expect(shouldShowContextualReturn(location('/net'), location('/net/deck/ch1'))).toBe(false);
    expect(shouldShowContextualReturn(location('/net/practice'), location('/net/practice/paper-2024'))).toBe(false);
  });

  it('从子页面返回父级时不重复显示上下文返回条', () => {
    expect(shouldShowContextualReturn(location('/net/practice/paper-2024'), location('/net/practice'))).toBe(false);
    expect(shouldShowContextualReturn(location('/net/deck/ch1'), location('/net'))).toBe(false);
    expect(shouldShowContextualReturn(location('/quiz/maogai/quiz/learn'), location('/quiz/maogai'))).toBe(false);
  });

  it('试题与知识点、章节与练习、错题本与知识点之间显示上下文返回条', () => {
    expect(shouldShowContextualReturn(location('/net/practice/paper-2024'), location('/net/deck/ch1'))).toBe(true);
    expect(shouldShowContextualReturn(location('/net/deck/ch1'), location('/net/practice'))).toBe(true);
    expect(shouldShowContextualReturn(location('/net/practice/wrongbook'), location('/net/deck/ch1'))).toBe(true);
  });

  it('章节之间切换时保留返回上一章的入口', () => {
    expect(isHierarchicalTransition('/net/deck/ch1', '/net/deck/ch2')).toBe(false);
    expect(shouldShowContextualReturn(location('/net/deck/ch1'), location('/net/deck/ch2'))).toBe(true);
  });

  it('从账户面板跳到最近阅读或错题本时保留返回入口', () => {
    expect(shouldShowContextualReturn(
      { ...location('/net/practice'), returnContext: 'account-menu' },
      location('/net/practice/wrongbook'),
    )).toBe(true);
    expect(shouldShowContextualReturn(
      location('/net'),
      location('/net/deck/ch1', { resumeReading: { page: '/net/deck/ch1' } }),
    )).toBe(true);
  });

  it('搜索临时查阅即使跳到父级内容，也保留返回原页面的入口', () => {
    expect(shouldShowContextualReturn(
      location('/net'),
      location('/net/deck/ch1', { searchOrigin: { pathname: '/net', scrollY: 480 } }),
    )).toBe(true);
  });

  it('跨课程跳转时保留返回原课程的入口', () => {
    expect(shouldShowContextualReturn(location('/net'), location('/os'))).toBe(true);
  });

  it('相同页面的重复导航不显示返回条', () => {
    expect(shouldShowContextualReturn(location('/net/deck/ch1'), location('/net/deck/ch1'))).toBe(false);
  });
});

describe('上下文返回标签清理', () => {
  it('不把标题旁的问问 AI 和模型选择控件文案拼进返回标签', () => {
    expect(cleanNavigationLabel('层、实体、协议、接口与服务访问点的辨析问问 AIChatGPT选择 AI 助手'))
      .toBe('层、实体、协议、接口与服务访问点的辨析');
  });

  it('保留正常标题中的 AI 术语', () => {
    expect(cleanNavigationLabel('人工智能网络协议与服务')).toBe('人工智能网络协议与服务');
  });
});
