export interface CourseContribution {
  sha: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  date: string;
}

export interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
  /** 这条提交涉及哪些章节；章节视图直接从课程 records 过滤，不另存清单。 */
  chapters?: string[];
}

export interface CourseContributor {
  key: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  commits: number;
  lastDate: string;
}

export interface CourseSourceResult {
  records: CourseUpdate[];
  contributions: CourseContribution[];
  ok: boolean;
  complete: boolean;
}

export interface CourseHistorySummary {
  records: CourseUpdate[];
  contributors: CourseContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

export interface CourseHistoryCacheOptions {
  now?: number;
  maxAgeMs?: number;
  hasToken?: boolean;
  expectedBases?: string[];
}

export interface CourseHistoryManifest {
  version?: number;
  generatedAt: string;
  source?: string;
  anonymous?: boolean;
  complete?: boolean;
  chaptersComplete?: boolean;
  courses: Record<string, CourseHistorySummary>;
}

export interface GitHubCommit {
  sha?: string;
  html_url?: string;
  commit?: {
    author?: { date?: string; name?: string; email?: string };
    committer?: { date?: string; name?: string };
    message?: string;
  };
  author?: { login?: string; avatar_url?: string; html_url?: string } | null;
}

export function toUpdate(commit: GitHubCommit, sourceLabels: string[]): CourseUpdate | null;
export function toContributorCommits(commit: GitHubCommit): CourseContribution[];
export function mergeUpdates(updates: CourseUpdate[]): CourseUpdate[];
export function mergeCourseRecords(
  baseUpdates: CourseUpdate[],
  chapterEntries: { chapterId: string; records: Omit<CourseUpdate, 'sources' | 'chapters'>[] }[],
): CourseUpdate[];
export function mergeContributors(contributions: CourseContribution[]): CourseContributor[];
export function summarizeCourseHistory(
  results: CourseSourceResult[],
  manifestOk?: boolean,
): CourseHistorySummary;
export function canReuseCourseHistory(
  manifest: unknown,
  options?: CourseHistoryCacheOptions,
): boolean;
export function collectChapterSourcePaths(): Record<string, Record<string, string>>;
