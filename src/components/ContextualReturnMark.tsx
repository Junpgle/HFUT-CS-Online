import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType, type Location } from 'react-router-dom';
import { IconArrowLeft } from './icons';
import { OPEN_ACCOUNT_MENU_EVENT, cleanNavigationLabel, shouldShowContextualReturn } from '../lib/routeHierarchy';
import { getSearchOrigin, rememberSearchOrigin } from '../lib/searchNavigation';

interface RouteSnapshot {
  key: string;
  pathname: string;
  search: string;
  hash: string;
  scrollY: number;
  label: string;
  returnContext?: 'account-menu';
}

function cleanText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function activeQuestionLabel(preferred?: HTMLElement | null): string {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.practice-q'));
  if (cards.length === 0) return '';

  // 点击题卡里的知识点标签时，优先使用被点击的那道题；否则按当前阅读位置判断。
  let active = preferred && preferred.matches('.practice-q') ? preferred : cards[0];
  if (!preferred) {
    for (const card of cards) {
      if (card.getBoundingClientRect().top <= 180) active = card;
      else break;
    }
  }
  const label = cleanText(active.querySelector<HTMLElement>('.pq-kind')?.textContent);
  if (!label) return '';
  return /题$/.test(label) ? label : label + '题';
}

function readHeadingLabel(heading: HTMLElement | null): string {
  if (!heading) return '';
  // 标题节点可能同时挂载「问问 AI」按钮和模型选择菜单；只读取真正的标题文本。
  const clone = heading.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(
    'button, [role="button"], [role="menu"], [role="menuitem"], [aria-haspopup], [hidden], [aria-hidden="true"], svg, [class*="ask-ai" i], [class*="askAi"], [class*="ai-assistant" i]',
  ).forEach((control) => control.remove());
  return cleanNavigationLabel(clone.textContent ?? '');
}

function activeSectionLabel(preferred?: Element | null): string {
  const preferredHeading = preferred?.querySelector<HTMLElement>('h2[id], h3[id]');
  const headings = Array.from(document.querySelectorAll<HTMLElement>('.page h2[id], .page h3[id]'));
  let active: HTMLElement | null = preferredHeading ?? null;
  if (!active) {
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= 170) active = heading;
      else break;
    }
  }
  if (!active) return '';

  const section = readHeadingLabel(active);
  const pageTitle = readHeadingLabel(document.querySelector<HTMLElement>('.page h1'));
  if (!section) return '';
  return pageTitle && pageTitle !== section ? pageTitle + ' · ' + section : section;
}

function fallbackRouteLabel(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'quiz' && parts[2] === 'quiz') return '背题学习';
  if (parts[0] === 'quiz' && parts[2] === 'book') return parts[3] === 'wrong' ? '错题本' : '收藏本';
  const last = parts[parts.length - 1] ?? '';
  const labels: Record<string, string> = {
    practice: '在线练习',
    wrongbook: '错题本',
    favorites: '收藏本',
    attachments: '附件资料',
    visual: '可视化目录',
    simulator: '算法模拟器',
  };
  return labels[last] ?? '上一个界面';
}

function describeCurrentView(pathname: string, preferredTarget?: EventTarget | null): string {
  if (/\/practice\/wrongbook\/?$/.test(pathname)) return '错题本';
  if (/\/practice\/favorites\/?$/.test(pathname)) return '收藏本';
  const element = preferredTarget instanceof Element ? preferredTarget : null;
  const preferredQuestion = element?.closest<HTMLElement>('.practice-q') ?? null;
  const preferredSection = element?.closest('section') ?? null;
  if (preferredQuestion) {
    const question = activeQuestionLabel(preferredQuestion);
    if (question) return question;
  }
  if (preferredSection) {
    const section = activeSectionLabel(preferredSection);
    if (section) return section;
  }
  if (pathname.includes('/practice/')) {
    const question = activeQuestionLabel();
    if (question) return question;
  }
  const section = activeSectionLabel();
  if (section) return section;
  const question = activeQuestionLabel();
  if (question) return question;

  const heading = cleanText(document.querySelector<HTMLElement>(
    '.page h1, .hub-stub h1, .hub-hero h1, .mq-shell h1, main h1, h1',
  )?.textContent);
  if (heading) return heading;

  const courseTitle = cleanText(document.querySelector<HTMLElement>('.topbar-title, .hub-brand')?.textContent);
  return courseTitle || fallbackRouteLabel(pathname);
}

function createSnapshot(location: Location, preferredTarget?: EventTarget | null): RouteSnapshot {
  const element = preferredTarget instanceof Element ? preferredTarget : null;
  const fromAccountMenu = Boolean(element?.closest('.account-menu'));
  return {
    key: location.key,
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
    scrollY: Math.max(0, window.scrollY || 0),
    label: fromAccountMenu ? '账户数据面板' : describeCurrentView(location.pathname, preferredTarget),
    returnContext: fromAccountMenu ? 'account-menu' : undefined,
  };
}

/**
 * 全站上下文返回：
 * - 左上角仍负责回到路由层级中的父页面；
 * - 从试题跳知识点、知识点跳试卷、错题本跳讲义等非层级跳转，
 *   在右下角提供返回刚才界面的快捷入口；
 * - 通过 POP 返回时恢复原历史条目的滚动位置。
 */
export default function ContextualReturnMark() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const [target, setTarget] = useState<RouteSnapshot | null>(null);
  const targetRef = useRef<RouteSnapshot | null>(null);
  const currentRef = useRef<RouteSnapshot | null>(null);
  const locationRef = useRef(location);
  const pendingReturnRef = useRef<RouteSnapshot | null>(null);
  const refreshTimersRef = useRef<number[]>([]);
  const restoreCleanupRef = useRef<(() => void) | null>(null);

  const setTargetValue = (next: RouteSnapshot | null) => {
    targetRef.current = next;
    setTarget(next);
  };

  const refreshCurrent = (preferredTarget?: EventTarget | null) => {
    const currentLocation = locationRef.current;
    if (!currentLocation || currentRef.current?.key !== currentLocation.key) return;
    const next = createSnapshot(currentLocation, preferredTarget);
    if (!preferredTarget && currentRef.current.returnContext === 'account-menu' &&
        document.querySelector('.account-menu')) {
      next.label = '账户数据面板';
      next.returnContext = 'account-menu';
    }
    currentRef.current = next;
  };

  const scheduleRefresh = (key: string) => {
    refreshTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    refreshTimersRef.current = [0, 180, 420].map((delay) => window.setTimeout(() => {
      if (locationRef.current.key === key) refreshCurrent();
    }, delay));
  };

  const restoreScroll = (snapshot: RouteSnapshot) => {
    restoreCleanupRef.current?.();
    let cancelled = false;
    const timers: number[] = [];
    const cancel = () => {
      if (cancelled) return;
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('keydown', cancel);
      restoreCleanupRef.current = null;
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = (finalCorrection = false) => {
      if (cancelled) return;
      const distance = Math.abs(window.scrollY - snapshot.scrollY);
      if (finalCorrection && distance <= 2) return;
      // 正常返回使用平滑滚动；尊重系统的减少动态效果设置。
      // 仅在页面内容加载导致目标位置明显偏移时，最后再做一次平滑校正。
      window.scrollTo({
        top: snapshot.scrollY,
        behavior: reducedMotion ? 'instant' : 'smooth',
      });
    };

    window.addEventListener('wheel', cancel, { once: true, passive: true });
    window.addEventListener('touchstart', cancel, { once: true, passive: true });
    window.addEventListener('pointerdown', cancel, { once: true, passive: true });
    window.addEventListener('keydown', cancel, { once: true });
    requestAnimationFrame(() => {
      if (cancelled) return;
      requestAnimationFrame(() => apply());
      // 等首轮滚动动画完成后再检查位置，避免反复触发 scrollTo 重启动画。
      timers.push(
        window.setTimeout(() => {
          if (Math.abs(window.scrollY - snapshot.scrollY) > 24) apply(true);
        }, 720),
        window.setTimeout(cancel, 1450),
      );
    });
    restoreCleanupRef.current = cancel;
  };

  useEffect(() => {
    locationRef.current = location;
    const previous = currentRef.current;

    if (previous && previous.key !== location.key) {
      if (navigationType === 'PUSH') {
        setTargetValue(shouldShowContextualReturn(previous, location) ? previous : null);
      } else if (navigationType === 'POP') {
        setTargetValue(null);
        const pending = pendingReturnRef.current;
        pendingReturnRef.current = null;
        if (pending?.key === location.key) {
          restoreScroll(pending);
          if (pending.returnContext === 'account-menu') {
            window.setTimeout(() => window.dispatchEvent(new Event(OPEN_ACCOUNT_MENU_EVENT)), 240);
          }
        } else restoreCleanupRef.current?.();
      }
    }

    currentRef.current = createSnapshot(location);
    scheduleRefresh(location.key);
  }, [location.key, location.pathname, location.search, location.hash, location.state, navigationType]);

  // 滚动时更新题目 / 知识点标签；按下链接前再刷新一次，保证返回提示指向当时正在看的位置。
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        refreshCurrent();
      });
    };
    const onPointerDown = (event: PointerEvent) => refreshCurrent(event.target);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') refreshCurrent(event.target);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => () => {
    refreshTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    restoreCleanupRef.current?.();
  }, []);

  const returnToPrevious = () => {
    const destination = targetRef.current;
    if (!destination) return;
    pendingReturnRef.current = destination;
    const searchOrigin = getSearchOrigin(location.state);
    if (searchOrigin) rememberSearchOrigin(searchOrigin);
    setTargetValue(null);
    navigate(-1);
  };

  if (!target) return null;

  return (
    <button
      type="button"
      className="contextual-return-mark"
      onClick={returnToPrevious}
      title={'返回' + target.label}
      aria-label={'返回上一界面：' + target.label}
    >
      <IconArrowLeft size={15} />
      <span>{'返回 ' + target.label}</span>
    </button>
  );
}