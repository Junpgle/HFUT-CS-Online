import { useEffect, useState } from 'react';
import {
  chapterUpdatesFromHistory,
  loadCourseHistory,
  type ChapterUpdateInfo,
} from './courseHistory';

/** 读取某门课各章节的更新时间；与课程级历史共用一次静态文件请求。 */
export function useChapterUpdates(base: string): Record<string, ChapterUpdateInfo> | null {
  const [chapters, setChapters] = useState<Record<string, ChapterUpdateInfo> | null>(null);

  useEffect(() => {
    let active = true;
    setChapters(null);
    loadCourseHistory(base)
      .then((history) => {
        if (active) setChapters(chapterUpdatesFromHistory(history));
      })
      .catch(() => {
        if (active) setChapters({});
      });
    return () => {
      active = false;
    };
  }, [base]);

  return chapters;
}
