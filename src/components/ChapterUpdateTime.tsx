import { useId } from 'react';
import { formatUpdateTimestamp } from '../lib/courseHistory';
import { useChapterUpdates } from '../lib/useChapterUpdates';
import { useHistoryDisclosure } from '../lib/useHistoryDisclosure';
import { IconChevronDown } from './icons';
import UpdateHistoryList from './UpdateHistoryList';
import './ChapterUpdateTime.css';

interface Props {
  base: string;
  chapterId: string;
  label?: string;
  /** 章节卡片整张都是链接，只展示最新时间和作者，不嵌套按钮或作者链接。 */
  inCard?: boolean;
}

/** 章节级更新信息：具体到分钟、展示更新人；章节页可展开本章的最近提交记录。 */
export default function ChapterUpdateTime({ base, chapterId, label = '更新于', inCard = false }: Props) {
  const updates = useChapterUpdates(base);
  const update = updates?.[chapterId];
  const listId = useId().replaceAll(':', '');
  const records = update?.records ?? [];
  const disclosure = useHistoryDisclosure(records.length, `${base}:${chapterId}`);

  if (!update) return null;
  const showHistory = !inCard && records.length > 0;

  return (
    <div className="chapter-updated">
      <div className="chapter-updated-summary">
        <time className="chapter-update-time" dateTime={update.date} title={'更新于 ' + formatUpdateTimestamp(update.date)}>
          {label} {formatUpdateTimestamp(update.date)}
        </time>
        <span className="chapter-update-author">
          更新人{' '}
          {!inCard && update.authorUrl ? (
            <a
              className="course-update-link chapter-update-author-link"
              href={update.authorUrl}
              target="_blank"
              rel="noreferrer"
            >
              {update.author}
            </a>
          ) : (
            update.author
          )}
        </span>
        {showHistory && (
          <button
            type="button"
            className="chapter-updated-toggle"
            aria-expanded={disclosure.expanded}
            aria-controls={listId}
            onClick={disclosure.toggle}
          >
            <span>{disclosure.label}</span>
            {disclosure.suffix && <span className="chapter-updated-count">{disclosure.suffix}</span>}
            <IconChevronDown size={11} className="chapter-updated-chevron" />
          </button>
        )}
      </div>

      {showHistory && disclosure.expanded && (
        <UpdateHistoryList records={records.slice(0, disclosure.visibleCount)} id={listId} showSources={false} />
      )}
    </div>
  );
}
