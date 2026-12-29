import { formatUpdateTimestamp, type ChapterUpdateInfo } from './courseHistory';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 为仍由静态 HTML 渲染的章节卡片补上小号更新时间。
 * 仅处理同时带 card 类、且链接能解析为当前课程章节的锚点，不改动正文中的普通链接。
 */
export function injectChapterUpdateTimes(
  html: string,
  updates: Record<string, ChapterUpdateInfo> | null,
  resolveChapterId: (href: string) => string | null,
): string {
  if (!updates || Object.keys(updates).length === 0) return html;
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (match, attrs: string, inner: string) => {
    if (inner.includes('chapter-updated')) return match;
    const className = attrs.match(/\bclass=(?:"([^"]*)"|'([^']*)')/i);
    const classes = (className?.[1] ?? className?.[2] ?? '').split(/\s+/);
    if (!classes.includes('card')) return match;
    const href = attrs.match(/\bhref=(?:"([^"]*)"|'([^']*)')/i);
    const chapterId = resolveChapterId(href?.[1] ?? href?.[2] ?? '');
    const update = chapterId ? updates[chapterId] : undefined;
    if (!update) return match;
    // 卡片外层本身就是 <a>，作者在这里只能是纯文本，不能嵌套链接。
    return `<a${attrs}>${inner}<span class="chapter-updated"><span class="chapter-updated-summary"><time class="chapter-update-time" datetime="${escapeHtml(update.date)}">更新于 ${formatUpdateTimestamp(update.date)}</time><span class="chapter-update-author">更新人 ${escapeHtml(update.author)}</span></span></span></a>`;
  });
}
