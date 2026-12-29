export interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
  /** 这条提交涉及哪些章节；章节视图直接过滤课程 records。 */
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

export interface ChapterUpdateInfo {
  date: string;
  author: string;
  authorUrl?: string;
  records: CourseUpdate[];
}

export interface CourseHistoryEntry {
  records: CourseUpdate[];
  contributors: CourseContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

interface CourseHistoryManifest {
  generatedAt: string;
  courses: Record<string, CourseHistoryEntry>;
}

// 同一页面会话内复用静态数据请求；课程页、章节卡与章节页共享这一份数据。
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

export async function loadCourseHistory(base: string): Promise<CourseHistoryEntry> {
  const manifest = await loadManifest();
  return manifest.courses[base] ?? {
    records: [],
    contributors: [],
    contributorsIncomplete: false,
    unavailable: true,
  };
}

export function formatUpdateTimestamp(value: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

/** 从课程唯一的 records 列表派生出章节视图，不维护第二份历史清单。 */
export function chapterUpdatesFromHistory(
  history: CourseHistoryEntry,
): Record<string, ChapterUpdateInfo> {
  const chapters: Record<string, ChapterUpdateInfo> = {};
  for (const record of history.records) {
    for (const chapterId of record.chapters ?? []) {
      const existing = chapters[chapterId];
      if (existing) {
        existing.records.push(record);
      } else {
        chapters[chapterId] = {
          date: record.date,
          author: record.author,
          ...(record.authorUrl ? { authorUrl: record.authorUrl } : {}),
          records: [record],
        };
      }
    }
  }
  return chapters;
}
