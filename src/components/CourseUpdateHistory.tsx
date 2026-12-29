import { useEffect, useId, useState } from 'react';
import { findCourseByBase } from '../courses/registry';
import {
  formatUpdateTimestamp,
  loadCourseHistory,
  type CourseHistoryEntry,
} from '../lib/courseHistory';
import { useHistoryDisclosure } from '../lib/useHistoryDisclosure';
import { IconChevronDown } from './icons';
import UpdateHistoryList from './UpdateHistoryList';
import './CourseUpdateHistory.css';

function contributorInitials(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length > 1) {
    return parts.slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase();
  }
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}

export default function CourseUpdateHistory({ base }: { base: string }) {
  const course = findCourseByBase(base);
  const listId = useId().replaceAll(':', '');
  const [state, setState] = useState<CourseHistoryEntry & { loading: boolean }>({
    records: [],
    contributors: [],
    contributorsIncomplete: false,
    unavailable: false,
    loading: true,
  });
  const disclosure = useHistoryDisclosure(state.records.length, base);

  useEffect(() => {
    if (!course) {
      setState({
        records: [],
        contributors: [],
        contributorsIncomplete: true,
        unavailable: true,
        loading: false,
      });
      return;
    }

    let active = true;
    setState({
      records: [],
      contributors: [],
      contributorsIncomplete: false,
      unavailable: false,
      loading: true,
    });

    loadCourseHistory(course.base)
      .then((result) => {
        if (active) setState({ ...result, loading: false });
      })
      .catch(() => {
        if (active) {
          setState({
            records: [],
            contributors: [],
            contributorsIncomplete: true,
            unavailable: true,
            loading: false,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [course]);

  if (!course) return null;

  const latest = state.records[0];

  return (
    <div className="course-update" data-testid="course-update-history">
      <div className="course-update-summary">
        {state.loading ? (
          <span className="course-update-status" aria-live="polite">正在读取课程更新记录…</span>
        ) : latest ? (
          <>
            <span className="course-update-meta">
              <span className="course-update-label">最后更新</span>
              <time className="course-update-value" dateTime={latest.date}>{formatUpdateTimestamp(latest.date)}</time>
            </span>
            <span className="course-update-meta">
              <span className="course-update-label">更新人</span>
              {latest.authorUrl ? (
                <a className="course-update-link course-update-author" href={latest.authorUrl} target="_blank" rel="noreferrer">{latest.author}</a>
              ) : (
                <span className="course-update-author">{latest.author}</span>
              )}
            </span>
            <button
              type="button"
              className="course-update-toggle"
              aria-expanded={disclosure.expanded}
              aria-controls={listId}
              onClick={disclosure.toggle}
            >
              <span>{disclosure.label}</span>
              {disclosure.suffix && <span className="course-update-count">{disclosure.suffix}</span>}
              <IconChevronDown size={12} className="course-update-chevron" />
            </button>
          </>
        ) : (
          <span className="course-update-status">
            {state.unavailable ? '暂时无法读取课程更新记录' : '暂无课程更新记录'}
          </span>
        )}

        {!state.loading && state.contributors.length > 0 && (
          <div className="course-contributors" aria-label={'课程贡献者，共 ' + state.contributors.length + ' 人'}>
            <span className="course-contributors-label">
              课程贡献者 <span>{state.contributors.length}</span>
            </span>
            <div className="contrib-avatars">
              {state.contributors.map((contributor, index) => {
                const avatar = contributor.avatarUrl ? (
                  <img
                    src={contributor.avatarUrl}
                    alt=""
                    width={18}
                    height={18}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="course-contributor-initials" aria-hidden="true">
                    {contributorInitials(contributor.name)}
                  </span>
                );
                const title = contributor.name + ' · ' + contributor.commits + ' 次提交';
                return contributor.profileUrl ? (
                  <a
                    className="contrib-avatar"
                    key={contributor.key}
                    href={contributor.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    title={title}
                    aria-label={title}
                    style={{ zIndex: state.contributors.length - index }}
                  >
                    {avatar}
                  </a>
                ) : (
                  <span
                    className="contrib-avatar"
                    key={contributor.key}
                    title={title}
                    aria-label={title}
                    style={{ zIndex: state.contributors.length - index }}
                  >
                    {avatar}
                  </span>
                );
              })}
            </div>
            {state.contributorsIncomplete && (
              <span className="course-contributors-note" title="部分历史记录暂时无法读取">
                部分记录
              </span>
            )}
          </div>
        )}
      </div>

      {disclosure.expanded && state.records.length > 0 && (
        <UpdateHistoryList records={state.records.slice(0, disclosure.visibleCount)} id={listId} />
      )}
    </div>
  );
}
