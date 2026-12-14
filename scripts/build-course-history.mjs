/* 构建期聚合每门课程的 Git 提交历史，生成 public/course-history.json。
 * 浏览器只读取本站静态 JSON，不再直接请求 GitHub API。
 * GitHub API 仅在构建阶段使用 GITHUB_TOKEN；单个上游不可用时保留其他来源的结果。 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REGISTRY_FILE = join(ROOT, '..', 'src', 'courses', 'registry.ts');
const OUTPUT_FILE = join(ROOT, '..', 'public', 'course-history.json');
const PAGE_SIZE = 100;
const MAX_PAGES = 1000;
const CONCURRENCY = 4;

const SOURCE_REPOS = {
  self: { owner: 'SaltGardenia', repo: 'HFUT-CS-Online', branch: 'main' },
  sunmiao: { owner: 'sunmiao0301', repo: 'HFUT-CS', branch: 'main' },
  styitches: { owner: 'styitches', repo: 'HFUT-CS', branch: 'master' },
  mox: { owner: 'mox-hub', repo: 'hfut-cs', branch: 'master' },
  luna: { owner: 'Tuning-Luna', repo: 'HFUT_XC_Study_Things', branch: 'main' },
};

const HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'hfut-cs-online-course-history-builder',
  ...(process.env.GITHUB_TOKEN || process.env.GH_TOKEN
    ? { Authorization: 'Bearer ' + (process.env.GITHUB_TOKEN || process.env.GH_TOKEN) }
    : {}),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readCourses() {
  const source = readFileSync(REGISTRY_FILE, 'utf8');
  const pattern = /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*semester:\s*'([^']+)',\s*base:\s*'([^']+)'/g;
  const courses = [...source.matchAll(pattern)].map((match) => ({
    id: match[1],
    name: match[2],
    semester: match[3],
    base: match[4],
  }));

  if (courses.length === 0) {
    throw new Error('无法从 src/courses/registry.ts 读取课程注册表');
  }
  return courses;
}

function getContentPaths(base) {
  if (base === '/algo') {
    return [
      'src/content/home.ts',
      ...Array.from({ length: 8 }, (_, index) => 'src/content/deck' + (index + 1) + '.ts'),
      'src/content/practice',
    ].filter((path) => existsSync(join(ROOT, '..', path)));
  }

  const slug = base.replace(/^\//, '');
  return [
    'src/content/' + slug,
    'src/content/courses/' + slug,
  ].filter((path) => existsSync(join(ROOT, '..', path)));
}

function commonDirectory(paths) {
  const directories = paths
    .map((path) => posix.dirname(path.replace(/\\/g, '/').replace(/^\/+/, '')))
    .filter((path) => path && path !== '.')
    .map((path) => path.split('/'));

  if (directories.length === 0) return null;

  let length = 0;
  while (
    directories.every((parts) =>
      parts[length] !== undefined && parts[length] === directories[0][length],
    )
  ) {
    length += 1;
  }

  return length > 0 ? directories[0].slice(0, length).join('/') : null;
}

function readAttachmentSources(course) {
  const filename = course.semester + '__' + course.name + '.json';
  const manifestFile = join(ROOT, '..', 'public', 'attachments', filename);
  if (!existsSync(manifestFile)) return { sources: [], ok: true };

  try {
    const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
    if (!Array.isArray(manifest.cats)) return { sources: [], ok: false };

    const pathsByRepo = new Map();
    const walk = (nodes) => {
      for (const node of nodes || []) {
        if (Array.isArray(node.c) && node.c.length > 0) {
          walk(node.c);
        } else if (node.r && node.sp && Object.hasOwn(SOURCE_REPOS, node.r)) {
          const paths = pathsByRepo.get(node.r) || [];
          paths.push(node.sp);
          pathsByRepo.set(node.r, paths);
        }
      }
    };
    for (const category of manifest.cats) walk(category.tree || []);

    const sources = [];
    for (const [repoKey, paths] of pathsByRepo) {
      const path = commonDirectory(paths);
      if (path) sources.push({ repoKey, path });
    }
    return { sources, ok: true };
  } catch (error) {
    console.warn('[course-history] ' + filename + ': ' + error.message);
    return { sources: [], ok: false };
  }
}

function githubLoginFromEmail(email) {
  return email?.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i)?.[1];
}

export function toUpdate(commit, sourceLabels) {
  const date = commit.commit?.author?.date || commit.commit?.committer?.date || '';
  if (!commit.sha || !date || !commit.html_url) return null;
  const message = (commit.commit?.message || '').split(/\r?\n/, 1)[0].trim();
  const login = commit.author?.login || githubLoginFromEmail(commit.commit?.author?.email);
  return {
    sha: commit.sha,
    date,
    author: login || commit.commit?.author?.name || commit.commit?.committer?.name || '未知作者',
    authorUrl: commit.author?.html_url || (login ? 'https://github.com/' + login : undefined),
    message: message || '更新课程资料',
    url: commit.html_url,
    sources: sourceLabels,
  };
}

export function toContributorCommits(commit) {
  if (!commit.sha) return [];
  const date = commit.commit?.author?.date || commit.commit?.committer?.date || '';
  if (!date) return [];

  const primaryName = commit.commit?.author?.name
    || commit.author?.login
    || commit.commit?.committer?.name
    || '';
  const primaryLogin = commit.author?.login || githubLoginFromEmail(commit.commit?.author?.email);
  const contributors = primaryName
    ? [{
        sha: commit.sha,
        name: primaryName,
        login: primaryLogin || undefined,
        avatarUrl: commit.author?.avatar_url || (primaryLogin ? 'https://github.com/' + primaryLogin + '.png' : undefined),
        profileUrl: commit.author?.html_url || (primaryLogin ? 'https://github.com/' + primaryLogin : undefined),
        date,
      }]
    : [];

  const message = commit.commit?.message || '';
  const pattern = /^Co-authored-by:\s*(.*?)\s*<([^>]+)>/gim;
  for (const match of message.matchAll(pattern)) {
    const name = match[1]?.trim();
    const email = match[2]?.trim() || '';
    if (!name) continue;
    const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
    const login = noreply?.[1];
    contributors.push({
      sha: commit.sha,
      name,
      login,
      avatarUrl: login ? 'https://github.com/' + login + '.png' : undefined,
      profileUrl: login ? 'https://github.com/' + login : undefined,
      date,
    });
  }

  return contributors;
}

async function requestPage(url, sourceKey, page) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: HEADERS });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload)) return { ok: true, commits: payload };
        console.warn('[course-history] ' + sourceKey + ' 第 ' + page + ' 页返回了非数组数据');
        return { ok: false, commits: [] };
      }

      const remaining = response.headers.get('x-ratelimit-remaining');
      const retryAfter = Number(response.headers.get('retry-after') || 0);
      if (response.status === 403 && remaining === '0') {
        console.warn('[course-history] GitHub API 额度耗尽，停止读取 ' + sourceKey);
        return { ok: false, commits: [] };
      }
      if (response.status !== 429 && response.status !== 403 && response.status < 500) {
        console.warn('[course-history] ' + sourceKey + ' HTTP ' + response.status);
        return { ok: false, commits: [] };
      }
      if (attempt === 3) {
        console.warn('[course-history] ' + sourceKey + ' HTTP ' + response.status + '，重试耗尽');
        return { ok: false, commits: [] };
      }
      await sleep(Math.max(retryAfter * 1000, attempt * 1000));
    } catch (error) {
      if (attempt === 3) {
        console.warn('[course-history] ' + sourceKey + ': ' + error.message);
        return { ok: false, commits: [] };
      }
      await sleep(attempt * 1000);
    }
  }
  return { ok: false, commits: [] };
}

async function fetchSourceHistory(source) {
  const repo = SOURCE_REPOS[source.repoKey];
  const records = [];
  const contributions = [];
  let page = 1;

  while (page <= MAX_PAGES) {
    const params = new URLSearchParams({
      sha: repo.branch,
      path: source.path,
      per_page: String(PAGE_SIZE),
      page: String(page),
    });
    const url = 'https://api.github.com/repos/' + repo.owner + '/' + repo.repo
      + '/commits?' + params.toString();
    const response = await requestPage(url, source.key, page);
    if (!response.ok) {
      return { records, contributions, ok: page > 1, complete: false };
    }

    const commits = response.commits;
    if (page === 1) {
      records.push(
        ...commits.slice(0, 8)
          .map((commit) => toUpdate(commit, [...source.labels]))
          .filter(Boolean),
      );
    }
    contributions.push(...commits.flatMap(toContributorCommits));

    if (commits.length < PAGE_SIZE) {
      return { records, contributions, ok: true, complete: true };
    }
    page += 1;
  }

  console.warn('[course-history] ' + source.key + ' 超过 ' + MAX_PAGES + ' 页，贡献者统计可能不完整');
  return { records, contributions, ok: true, complete: false };
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

export function mergeUpdates(updates) {
  const merged = new Map();
  for (const update of updates) {
    const existing = merged.get(update.sha);
    if (!existing) {
      merged.set(update.sha, { ...update, sources: [...update.sources] });
    } else {
      existing.sources = [...new Set([...existing.sources, ...update.sources])];
    }
  }
  return [...merged.values()]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 12);
}

export function mergeContributors(contributions) {
  const byCommit = new Map();
  for (const contribution of contributions) {
    const identity = contribution.login
      ? 'login:' + contribution.login.toLowerCase()
      : 'name:' + contribution.name.trim().toLocaleLowerCase();
    const key = contribution.sha + ':' + identity;
    const existing = byCommit.get(key);
    if (!existing || (!existing.login && contribution.login)) byCommit.set(key, contribution);
  }

  const byContributor = new Map();
  for (const contribution of byCommit.values()) {
    const key = contribution.login
      ? 'login:' + contribution.login.toLowerCase()
      : 'name:' + contribution.name.trim().toLocaleLowerCase();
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

/** 将多个 Git 路径的结果合并，并明确标记部分失败，避免把不完整数据伪装成完整统计。 */
export function summarizeCourseHistory(results, manifestOk = true) {
  const successfulSources = results.filter((result) => result.ok).length;
  return {
    records: mergeUpdates(results.flatMap((result) => result.records)),
    contributors: mergeContributors(results.flatMap((result) => result.contributions)),
    contributorsIncomplete: !manifestOk || results.some((result) => !result.complete),
    unavailable: results.length === 0 || successfulSources === 0,
  };
}

async function main() {
  const hasToken = Boolean(process.env.GITHUB_TOKEN || process.env.GH_TOKEN);
  if (process.argv.includes('--if-token') && !hasToken) {
    console.warn('[course-history] 本地未设置 GITHUB_TOKEN，跳过历史数据生成；需要时可设置 token 后运行 npm run course-history');
    return;
  }
  if (!hasToken) {
    console.warn('[course-history] 未设置 GITHUB_TOKEN，使用 GitHub 匿名 API 额度；建议配置只读 token');
  }

  const courses = readCourses();
  const courseSources = new Map();
  const sourceMap = new Map();

  function addSource(repoKey, path, label, courseKeys) {
    const key = repoKey + ':' + path;
    let source = sourceMap.get(key);
    if (!source) {
      source = { key, repoKey, path, labels: new Set(), courseKeys: new Set() };
      sourceMap.set(key, source);
    }
    source.labels.add(label);
    for (const courseKey of courseKeys) source.courseKeys.add(courseKey);
  }

  for (const course of courses) {
    const courseKey = course.base;
    const sourceKeys = [];
    for (const path of getContentPaths(course.base)) {
      const key = 'self:' + path;
      sourceKeys.push(key);
      addSource('self', path, '课程内容', [courseKey]);
    }

    const attachment = readAttachmentSources(course);
    for (const source of attachment.sources) {
      const key = source.repoKey + ':' + source.path;
      sourceKeys.push(key);
      const label = source.repoKey === 'self'
        ? '本站附件'
        : '附件 · ' + SOURCE_REPOS[source.repoKey].owner;
      addSource(source.repoKey, source.path, label, [courseKey]);
    }

    courseSources.set(courseKey, {
      course,
      sourceKeys: [...new Set(sourceKeys)],
      manifestOk: attachment.ok,
    });
  }

  const sources = [...sourceMap.values()];
  console.log('[course-history] ' + courses.length + ' 门课程，' + sources.length + ' 个唯一 Git 路径');
  const fetched = await mapLimit(sources, CONCURRENCY, fetchSourceHistory);
  const sourceResults = new Map(sources.map((source, index) => [source.key, fetched[index]]));

  const outputCourses = {};
  let availableCount = 0;
  let contributorCount = 0;

  for (const [courseKey, entry] of courseSources) {
    const results = entry.sourceKeys.map((key) => sourceResults.get(key)).filter(Boolean);
    const summary = summarizeCourseHistory(results, entry.manifestOk);

    outputCourses[courseKey] = {
      id: entry.course.id,
      name: entry.course.name,
      ...summary,
    };

    if (!summary.unavailable) availableCount += 1;
    contributorCount += summary.contributors.length;
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: 'GitHub commit history (build-time)',
    courses: outputCourses,
  };

  mkdirSync(dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(
    '[course-history] 已生成 ' + OUTPUT_FILE
      + '；可用课程 ' + availableCount + '/' + courses.length
      + '；贡献者条目合计 ' + contributorCount,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error('[course-history] 构建失败：' + error.stack);
    process.exitCode = 1;
  });
}
