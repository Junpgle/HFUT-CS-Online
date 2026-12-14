import { useEffect, useId, useState } from 'react';
import { findCourseByBase } from '../courses/registry';
import './CourseUpdateHistory.css';

type RepoKey = 'self' | 'sunmiao' | 'styitches' | 'mox' | 'luna';

interface SourceRepo {
  owner: string;
  repo: string;
  branch: string;
}

const SOURCE_REPOS: Record<RepoKey, SourceRepo> = {
  self: { owner: 'SaltGardenia', repo: 'HFUT-CS-Online', branch: 'main' },
  sunmiao: { owner: 'sunmiao0301', repo: 'HFUT-CS', branch: 'main' },
  styitches: { owner: 'styitches', repo: 'HFUT-CS', branch: 'master' },
  mox: { owner: 'mox-hub', repo: 'hfut-cs', branch: 'master' },
  luna: { owner: 'Tuning-Luna', repo: 'HFUT_XC_Study_Things', branch: 'main' },
};

interface ManifestNode {
  r?: string;
  sp?: string;
  c?: ManifestNode[];
}

interface GitHubCommit {
  sha: string;
  html_url: string;
  author?: { login?: string; html_url?: string; avatar_url?: string } | null;
  commit?: {
    author?: { name?: string; date?: string } | null;
    committer?: { name?: string; date?: string } | null;
    message?: string;
  };
}

interface ContributorCommit {
  sha: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  date: string;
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

interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
}

interface HistoryResult {
  records: CourseUpdate[];
  contributors: CourseContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

interface CachedHistory extends HistoryResult {
  savedAt: number;
}

const CACHE_TTL = 15 * 60 * 1000;
const CACHE_PREFIX = 'course-update-history-v2:';
const memoryCache = new Map<string, CachedHistory>();

/** 课程正文的 Git 路径。附件路径从每门课自己的 manifest 中读取，避免维护重复清单。 */
const CONTENT_DIRS = new Set([
  'ai', 'aie', 'asm', 'bd', 'ca', 'cap', 'cm', 'db', 'dm', 'ds', 'eda', 'ee',
  'hd', 'la', 'math', 'net', 'nlu', 'os', 'pat', 'pd', 'phys', 'physlab',
  'prob', 'py', 'res', 'sa', 'se', 'sec', 'st',
]);
const D2X_CONTENT_DIRS = new Set(['comp', 'co', 'emb', 'ml', 'ste', 'comb']);

const ALGORITHM_CONTENT_PATHS = [
  'src/content/home.ts',
  ...Array.from({ length: 8 }, (_, index) => `src/content/deck${index + 1}.ts`),
  'src/content/practice',
];

function getContentPaths(base: string): string[] {
  if (base === '/algo') return ALGORITHM_CONTENT_PATHS;
  const slug = base.replace(/^\//, '');
  if (D2X_CONTENT_DIRS.has(slug)) return [`src/content/courses/${slug}`];
  if (CONTENT_DIRS.has(slug)) return [`src/content/${slug}`];
  return [];
}

function commonDirectory(paths: string[]): string | null {
  const directories = paths
    .map((path) => path.split('/').filter(Boolean).slice(0, -1))
    .filter((parts) => parts.length > 0);
  if (!directories.length) return null;

  let length = 0;
  while (
    directories.every((parts) => parts[length] !== undefined && parts[length] === directories[0][length])
  ) {
    length += 1;
  }
  if (!length) return null;
  return directories[0].slice(0, length).join('/');
}

function collectManifestSources(cats: Array<{ tree?: ManifestNode[] }>): Array<{
  repoKey: RepoKey;
  path: string;
}> {
  const pathsByRepo = new Map<RepoKey, string[]>();
  const walk = (nodes: ManifestNode[]) => {
    for (const node of nodes) {
      if (node.c) {
        walk(node.c);
      } else if (node.r && node.sp && node.r in SOURCE_REPOS) {
        const key = node.r as RepoKey;
        const paths = pathsByRepo.get(key) ?? [];
        paths.push(node.sp);
        pathsByRepo.set(key, paths);
      }
    }
  };
  cats.forEach((cat) => walk(cat.tree ?? []));

  return [...pathsByRepo.entries()]
    .map(([repoKey, paths]) => ({ repoKey, path: commonDirectory(paths) }))
    .filter((source): source is { repoKey: RepoKey; path: string } => !!source.path);
}

function toUpdate(commit: GitHubCommit, source: string): CourseUpdate | null {
  const date = commit.commit?.author?.date ?? commit.commit?.committer?.date ?? '';
  if (!commit.sha || !date || !commit.html_url) return null;
  const message = (commit.commit?.message ?? '').split(/\r?\n/, 1)[0].trim();
  return {
    sha: commit.sha,
    date,
    author: commit.author?.login ?? commit.commit?.author?.name ?? commit.commit?.committer?.name ?? '未知作者',
    authorUrl: commit.author?.html_url ?? undefined,
    message: message || '更新课程资料',
    url: commit.html_url,
    sources: [source],
  };
}

function toContributorCommits(commit: GitHubCommit): ContributorCommit[] {
  if (!commit.sha) return [];
  const date = commit.commit?.author?.date ?? commit.commit?.committer?.date ?? '';
  if (!date) return [];

  const primaryName = commit.commit?.author?.name
    ?? commit.author?.login
    ?? commit.commit?.committer?.name
    ?? '';
  const contributors: ContributorCommit[] = primaryName
    ? [{
        sha: commit.sha,
        name: primaryName,
        login: commit.author?.login,
        avatarUrl: commit.author?.avatar_url,
        profileUrl: commit.author?.html_url,
        date,
      }]
    : [];

  // Git trailers can list co-authors who are not the primary commit author.
  const message = commit.commit?.message ?? '';
  const coAuthorPattern = /^Co-authored-by:\s*(.*?)\s*<([^>]+)>/gim;
  for (const match of message.matchAll(coAuthorPattern)) {
    const name = match[1]?.trim();
    const email = match[2]?.trim() ?? '';
    if (!name) continue;
    const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
    const login = noreply?.[1];
    contributors.push({
      sha: commit.sha,
      name,
      login,
      profileUrl: login ? `https://github.com/${login}` : undefined,
      date,
    });
  }

  return contributors;
}

/** 逐页读取课程路径的完整提交历史，最近更新仍只保留每个来源的前 8 条。 */
async function fetchCommitHistory(
  repo: SourceRepo,
  path: string,
  sourceLabel: string,
  signal: AbortSignal,
): Promise<{
  records: CourseUpdate[];
  contributions: ContributorCommit[];
  ok: boolean;
  complete: boolean;
}> {
  const records: CourseUpdate[] = [];
  const contributions: ContributorCommit[] = [];
  let page = 1;
  let ok = false;

  try {
    while (!signal.aborted) {
      const params = new URLSearchParams({
        sha: repo.branch,
        path,
        per_page: '100',
        page: String(page),
      });
      const url = `https://api.github.com/repos/${repo.owner}/${repo.repo}/commits?${params.toString()}`;
      const response = await fetch(url, { signal });
      if (!response.ok) {
        return { records, contributions, ok, complete: false };
      }

      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) {
        return { records, contributions, ok, complete: false };
      }

      ok = true;
      const commits = payload as GitHubCommit[];
      if (page === 1) {
        records.push(
          ...commits
            .slice(0, 8)
            .map((commit) => toUpdate(commit, sourceLabel))
            .filter((record): record is CourseUpdate => record !== null),
        );
      }
      contributions.push(...commits.flatMap(toContributorCommits));

      if (commits.length < 100) {
        return { records, contributions, ok: true, complete: true };
      }
      page += 1;
    }
  } catch {
    return { records, contributions, ok, complete: false };
  }

  return { records, contributions, ok, complete: false };
}

async function fetchAttachmentSources(
  semester: string,
  name: string,
  signal: AbortSignal,
): Promise<{ sources: Array<{ repoKey: RepoKey; path: string }>; ok: boolean }> {
  const filename = encodeURIComponent(`${semester}__${name}.json`);
  const url = `${import.meta.env.BASE_URL}attachments/${filename}`;
  try {
    const response = await fetch(url, { signal });
    // 有些课程没有附件清单；这不影响从课程正文目录读取贡献者。
    if (response.status === 404) return { sources: [], ok: true };
    if (!response.ok) return { sources: [], ok: false };
    const manifest = (await response.json()) as { cats?: Array<{ tree?: ManifestNode[] }> };
    if (!Array.isArray(manifest.cats)) return { sources: [], ok: false };
    return { sources: collectManifestSources(manifest.cats), ok: true };
  } catch {
    return { sources: [], ok: false };
  }
}

function mergeUpdates(updates: CourseUpdate[]): CourseUpdate[] {
  const merged = new Map<string, CourseUpdate>();
  for (const update of updates) {
    const existing = merged.get(update.sha);
    if (!existing) {
      merged.set(update.sha, update);
      continue;
    }
    existing.sources = [...new Set([...existing.sources, ...update.sources])];
  }
  return [...merged.values()]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 12);
}

function mergeContributors(contributions: ContributorCommit[]): CourseContributor[] {
  // 同一提交可能同时改动课程正文和附件目录，只计一次；保留该提交的联合作者。
  const byCommit = new Map<string, ContributorCommit>();
  for (const contribution of contributions) {
    const identity = contribution.login
      ? `login:${contribution.login.toLowerCase()}`
      : `name:${contribution.name.trim().toLocaleLowerCase()}`;
    const key = `${contribution.sha}:${identity}`;
    const existing = byCommit.get(key);
    if (!existing || (!existing.login && contribution.login)) {
      byCommit.set(key, contribution);
    }
  }

  const byContributor = new Map<string, CourseContributor>();
  for (const contribution of byCommit.values()) {
    const key = contribution.login
      ? `login:${contribution.login.toLowerCase()}`
      : `name:${contribution.name.trim().toLocaleLowerCase()}`;
    const existing = byContributor.get(key);
    if (!existing) {
      byContributor.set(key, {
        key,
        name: contribution.name,
        login: contribution.login,
        avatarUrl: contribution.avatarUrl,
        profileUrl: contribution.profileUrl,
        commits: 1,
        lastDate: contribution.date,
      });
      continue;
    }

    existing.commits += 1;
    if (Date.parse(contribution.date) > Date.parse(existing.lastDate)) {
      existing.lastDate = contribution.date;
    }
    if (!existing.avatarUrl && contribution.avatarUrl) existing.avatarUrl = contribution.avatarUrl;
    if (!existing.profileUrl && contribution.profileUrl) existing.profileUrl = contribution.profileUrl;
  }

  return [...byContributor.values()].sort(
    (a, b) => b.commits - a.commits || Date.parse(b.lastDate) - Date.parse(a.lastDate),
  );
}

function contributorInitials(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length > 1) return parts.slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase();
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}

function readCache(key: string): CachedHistory | null {
  const memory = memoryCache.get(key);
  if (memory && Date.now() - memory.savedAt < CACHE_TTL) return memory;

  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedHistory;
    if (Date.now() - cached.savedAt >= CACHE_TTL) return null;
    memoryCache.set(key, cached);
    return cached;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: CachedHistory): void {
  memoryCache.set(key, value);
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    // 浏览器禁用存储时仍保留当前页面生命周期内的内存缓存。
  }
}

async function loadCourseHistory(
  base: string,
  semester: string,
  name: string,
  signal: AbortSignal,
): Promise<HistoryResult> {
  const cacheKey = base;
  const cached = readCache(cacheKey);
  if (cached) {
    return {
      records: cached.records,
      contributors: cached.contributors,
      contributorsIncomplete: cached.contributorsIncomplete,
      unavailable: cached.unavailable,
    };
  }

  const contentPaths = getContentPaths(base);
  const attachmentResult = await fetchAttachmentSources(semester, name, signal);
  if (signal.aborted) return { records: [], contributors: [], contributorsIncomplete: true, unavailable: true };

  const requests: Array<Promise<{
    records: CourseUpdate[];
    contributions: ContributorCommit[];
    ok: boolean;
    complete: boolean;
  }>> = [
    ...contentPaths.map((path) =>
      fetchCommitHistory(
        SOURCE_REPOS.self,
        path,
        '课程内容',
        signal,
      ),
    ),
    ...attachmentResult.sources.map(({ repoKey, path }) => {
      const repo = SOURCE_REPOS[repoKey];
      const label = repoKey === 'self' ? '本站附件' : `附件 · ${repo.owner}`;
      return fetchCommitHistory(repo, path, label, signal);
    }),
  ];

  const results = await Promise.all(requests);
  if (signal.aborted) return { records: [], contributors: [], contributorsIncomplete: true, unavailable: true };

  const records = mergeUpdates(results.flatMap((result) => result.records));
  const contributors = mergeContributors(results.flatMap((result) => result.contributions));
  const successfulSources = results.filter((result) => result.ok).length;
  const result: HistoryResult = {
    records,
    contributors,
    contributorsIncomplete: results.some((source) => !source.complete) || !attachmentResult.ok,
    unavailable: requests.length > 0 ? successfulSources === 0 : !attachmentResult.ok,
  };
  writeCache(cacheKey, { ...result, savedAt: Date.now() });
  return result;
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
    const controller = new AbortController();
    let active = true;
    setState({
      records: [],
      contributors: [],
      contributorsIncomplete: false,
      unavailable: false,
      loading: true,
    });
    loadCourseHistory(course.base, course.semester, course.name, controller.signal)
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
      controller.abort();
    };
  }, [course]);

  const latest = state.records[0];
  if (!course) return null;

  return (
    <div className="course-update" data-testid="course-update-history">
      <div className="course-update-summary">
        {state.loading ? (
          <span className="course-update-status" aria-live="polite">正在读取 Git 更新记录…</span>
        ) : latest ? (
          <>
            <span className="course-update-meta">
              <span className="course-update-label">最后更新</span>
              <time dateTime={latest.date}>{formatDate(latest.date)}</time>
            </span>
            <span className="course-update-meta">
              <span className="course-update-label">更新人</span>
              {latest.authorUrl ? (
                <a href={latest.authorUrl} target="_blank" rel="noreferrer">{latest.author}</a>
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
              {expanded ? '收起更新记录' : `展开更新记录（${state.records.length}）`}
            </button>
          </>
        ) : (
          <span className="course-update-status">
            {state.unavailable ? '暂时无法读取 Git 更新记录' : '暂无 Git 更新记录'}
          </span>
        )}
      </div>

      {!state.loading && state.contributors.length > 0 && (
        <div className="course-contributors" aria-label={`课程贡献者，共 ${state.contributors.length} 人`}>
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
              const title = `${contributor.name} · ${contributor.commits} 次提交`;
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
              <a href={record.url} target="_blank" rel="noreferrer" title={record.message}>
                {record.message}
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
