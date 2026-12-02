import { findCourseByBase } from '../courses/registry';

export interface NavigationLocation {
  pathname: string;
  search?: string;
  hash?: string;
  state?: unknown;
  returnContext?: 'account-menu';
}

export const OPEN_ACCOUNT_MENU_EVENT = 'hfut:open-account-menu';

/**
 * 站点各课程使用统一的层级路由：章节、练习、附件和课程扩展页各有自己的父级。
 * 返回 null 表示站点首页没有父级。
 */
export function getHierarchicalParentPath(pathname: string): string | null {
  const parent = rawParentPath(pathname);
  // 纯附件课 / 单讲课程 / 无课件练习课的课程根只会重定向回子页面（如 /dscd → /dscd/attachments），
  // 指向它等于原地打转，因此这类课程的「上一级」直接落到站点首页。
  if (parent && parent !== '/' && findCourseByBase(parent)?.redirectsTo) return '/';
  return parent;
}

function rawParentPath(pathname: string): string | null {
  const path = pathname.split(/[?#]/, 1)[0] || '/';
  const segments = path.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  // 学习通题库：课程总览是背题、复习和错题本的共同父级。
  if (segments[0] === 'quiz') {
    return segments.length <= 2 ? '/' : '/quiz/' + segments[1];
  }

  // 未开放课程落地页。
  if (segments[0] === 'course') return '/';
  if (segments.length === 1) return '/';

  const courseBase = '/' + segments[0];
  const section = segments[1];
  if (section === 'deck' || section === 'chapter' || section === 'attachments') return courseBase;
  if (section === 'practice') return segments.length === 2 ? courseBase : courseBase + '/practice';
  if (section === 'visual' || section === 'simulator') {
    return segments.length === 2 ? courseBase : courseBase + '/' + section;
  }

  // 其它课程扩展路由按最近一级路径回退。
  return '/' + segments.slice(0, -1).join('/');
}

/** 两个页面存在直接父子关系时，使用左上角的层级返回，不再额外显示上下文返回条。 */
export function isHierarchicalTransition(fromPath: string, toPath: string): boolean {
  return getHierarchicalParentPath(toPath) === fromPath ||
    getHierarchicalParentPath(fromPath) === toPath;
}

/**
 * 只为非层级跳转提供「返回刚才的界面」入口。
 * 搜索跳转是临时查阅，即使目标刚好是父级页面，也必须保留原页面返回入口。
 */
export function shouldShowContextualReturn(
  previous: NavigationLocation | null | undefined,
  current: NavigationLocation,
): boolean {
  if (!previous) return false;
  if (previous.pathname === current.pathname &&
      (previous.search ?? '') === (current.search ?? '') &&
      (previous.hash ?? '') === (current.hash ?? '')) return false;

  const state = current.state;
  const hasTemporaryOrigin = Boolean(state && typeof state === 'object' &&
    ((state as { searchOrigin?: unknown; resumeReading?: unknown }).searchOrigin ||
      (state as { searchOrigin?: unknown; resumeReading?: unknown }).resumeReading));
  return hasTemporaryOrigin || previous.returnContext === 'account-menu' ||
    !isHierarchicalTransition(previous.pathname, current.pathname);
}

/** 从导航标签中剔除误混入标题的 AI 操作按钮文案。 */
export function cleanNavigationLabel(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*问问\s*AI(?:\s*ChatGPT)?(?:\s*选择\s*AI\s*助手)?\s*$/i, '')
    .trim();
}
