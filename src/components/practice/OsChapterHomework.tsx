import { useEffect, useMemo, useState } from 'react';
import { OS_BASE } from '../../courses/registry';
import type { OsChapter } from '../../content/os';
import type { PracticeTag } from '../../content/practice';
import {
  getOsChapterHomeworkParts,
  type OsChapterExerciseConfig,
} from '../../content/os/homework';
import HtmlContent from '../HtmlContent';
import PracticeCard from './PracticeCard';

type HomeworkResult = 'right' | 'wrong' | 'revealed';
type HomeworkResults = Record<string, HomeworkResult>;

const STORE_KEY = 'os-chapter-homework-progress-v1';

function loadResults(): HomeworkResults {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as HomeworkResults
      : {};
  } catch {
    return {};
  }
}

/** 操作系统章节作业：复用全站 PracticeCard，不另造题卡 DOM 或视觉样式。 */
export default function OsChapterHomework({
  chapter,
  config,
}: {
  chapter: OsChapter;
  config: OsChapterExerciseConfig;
}) {
  const parts = useMemo(() => getOsChapterHomeworkParts(chapter, config), [chapter, config]);
  const [results, setResults] = useState<HomeworkResults>(loadResults);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(results));
    } catch {
      /* 存储不可用时不影响当前页面答题 */
    }
  }, [results]);

  const updateResult = (id: string, result: HomeworkResult | null) => {
    const key = chapter.id + ':' + id;
    setResults((previous) => {
      const next = { ...previous };
      if (result === null) delete next[key];
      else next[key] = result;
      return next;
    });
  };

  const tagNav = (tag: PracticeTag) => ({
    href: OS_BASE + '/chapter/ch' + tag.deck + '?s=' + tag.sec,
    tip: '跳转到 第 ' + tag.deck + ' 章 · ' + tag.text,
  });

  return (
    <>
      {parts.map((part) => {
        if (part.type === 'html') return <HtmlContent key={part.key} html={part.html} />;

        const resultKey = chapter.id + ':' + part.quiz.id;
        return (
          <PracticeCard
            key={part.key}
            quiz={part.quiz}
            label={part.label}
            result={results[resultKey]}
            onResult={(_id, result) => updateResult(part.quiz.id, result)}
            tagNav={tagNav}
            tagDeckKey={() => 'os'}
            essayOptions={{
              anchorId: part.quiz.id,
              revealLabel: '查看参考答案与解析',
              answerLabel: '参考答案与解析',
              statusLabels: { right: '已掌握', wrong: '需复习', revealed: '已看答案' },
              review: { onChange: (value) => updateResult(part.quiz.id, value) },
              onReset: () => updateResult(part.quiz.id, null),
            }}
          />
        );
      })}
    </>
  );
}
