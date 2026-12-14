import { useEffect, useId, useState } from 'react';
import { findCourseByBase } from '../courses/registry';
import './CourseUpdateHistory.css';

interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
}

interface CourseContributor {
  key: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  commits: number;
  lastDate: string;
}

interface HistoryResult {
  records: CourseUpdate[];
  contributors: CourseContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

interface CourseHistoryManifest {
  generatedAt: string;
  courses: Record<string, HistoryResult>;
}

// 同一页面会话内复用静态数据请求；不再向 GitHub API 发起浏览器端请求。
let manifestPromise: Promise<CourseHistoryManifest> | null = null;

function loadManifest(): Promise<CourseHistoryManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch(import.meta.env.BASE_URL + 'course-history.json', {
      cache: 'no-cache',
    }).then((response) => {
      if (!response.ok) {
        throw new Error('课程更新记录文件加载失败：HTTP ' + response.status);
      }
      return response.json() as Promise<CourseHistoryManifest>;
    }).catch((error) => {
      manifestPromise = null;
      throw error;
    });
  }
  return manifestPromise;
}

async function loadCourseHistory(base: string): Promise<HistoryResult> {
  const manifest = await loadManifest();
  return manifest.courses[base] ?? {
    records: [],
    contributors: [],
    contributorsIncomplete: false,
    unavailable: true,
  };
}

function contributorInitials(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length > 1) {
    return parts.slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase();
  }
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function CourseUpdateHistory({ base }: { base: string }) {
  const course = findCourseByBase(base);
  const listId = useId().replaceAll(':', '');
  const [expanded, setExpanded] = useState(false);
  const [state, setState] = useState<HistoryResult & { loading: boolean }>({
    records: [],
    contributors: [],
    contributorsIncomplete: false,
    unavailable: false,
    loading: true,
  });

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

  const latest = state.records[0];
  if (!course) return null;

  return (
    <div className="course-update" data-testid="course-update-history">
      <div className="course-update-summary">
        {state.loading ? (
          <span className="course-update-status" aria-live="polite">正在读取课程更新记录…</span>
        ) : latest ? (
          <>
            <span className="course-update-meta">
              <span className="course-update-label">最后更新</span>
              <time dateTime={latest.date}>{formatDate(latest.date)}</time>
            </span>
            <span className="course-update-meta">
              <span className="course-update-label">更新人</span>
              {latest.authorUrl ? (
                <a className="course-update-link" href={latest.authorUrl} target="_blank" rel="noreferrer">{latest.author}</a>
              ) : (
                <strong>{latest.author}</strong>
              )}
            </span>
            <button
              type="button"
              className="course-update-toggle"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? '收起更新记录' : '展开更新记录（' + state.records.length + '）'}
            </button>
          </>
        ) : (
          <span className="course-update-status">
            {state.unavailable ? '暂时无法读取课程更新记录' : '暂无课程更新记录'}
          </span>
        )}
      </div>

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

      {expanded && state.records.length > 0 && (
        <ol className="course-update-list" id={listId}>
          {state.records.map((record) => (
            <li className="course-update-item" key={record.sha}>
              <div className="course-update-item-meta">
                <time dateTime={record.date}>{formatDate(record.date)}</time>
                <span>{record.author}</span>
                <span className="course-update-source">{record.sources.join(' · ')}</span>
              </div>
              <a className="course-update-link" href={record.url} target="_blank" rel="noreferrer" title={record.message}>
                {record.message}
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
