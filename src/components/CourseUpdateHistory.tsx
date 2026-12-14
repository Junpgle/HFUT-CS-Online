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
  author?: { login?: string; html_url?: string } | null;
  commit?: {
    author?: { name?: string; date?: string } | null;
    committer?: { name?: string; date?: string } | null;
    message?: string;
  };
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
  unavailable: boolean;
}

interface CachedHistory extends HistoryResult {
  savedAt: number;
}

const CACHE_TTL = 15 * 60 * 1000;
const CACHE_PREFIX = 'course-update-history-v1:';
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
    .map((path) => path.replaceAll('\\\\', '/').split('/').filter(Boolean).slice(0, -1))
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

async function fetchCommitHistory(
  repo: SourceRepo,
  path: string,
  sourceLabel: string,
  signal: AbortSignal,
): Promise<{ records: CourseUpdate[]; ok: boolean }> {
  const params = new URLSearchParams({
    sha: repo.branch,
    path,
    per_page: '8',
  });
  const url = `https://api.github.com/repos/${repo.owner}/${repo.repo}/commits?${params.toString()}`;

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) return { records: [], ok: false };
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return { records: [], ok: false };
    return {
      records: (payload as GitHubCommit[])
        .map((commit) => toUpdate(commit, sourceLabel))
        .filter((record): record is CourseUpdate => record !== null),
      ok: true,
    };
  } catch {
    return { records: [], ok: false };
  }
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
  if (cached) return { records: cached.records, unavailable: cached.unavailable };

  const contentPaths = getContentPaths(base);
  const attachmentResult = await fetchAttachmentSources(semester, name, signal);
  if (signal.aborted) return { records: [], unavailable: true };

  const requests: Array<Promise<{ records: CourseUpdate[]; ok: boolean }>> = [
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
  if (signal.aborted) return { records: [], unavailable: true };

  const records = mergeUpdates(results.flatMap((result) => result.records));
  const successfulSources = results.filter((result) => result.ok).length;
  const result: HistoryResult = {
    records,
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
    unavailable: false,
    loading: true,
  });

  useEffect(() => {
    if (!course) {
      setState({ records: [], unavailable: true, loading: false });
      return;
    }
    const controller = new AbortController();
    let active = true;
    setState({ records: [], unavailable: false, loading: true });
    loadCourseHistory(course.base, course.semester, course.name, controller.signal)
      .then((result) => {
        if (active) setState({ ...result, loading: false });
      })
      .catch(() => {
        if (active) setState({ records: [], unavailable: true, loading: false });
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
