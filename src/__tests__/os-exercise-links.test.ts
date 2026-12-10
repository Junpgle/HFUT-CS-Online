import { describe, expect, it } from 'vitest';
import { osChapters } from '../content/os';
import {
  getOsChapterHomeworkParts,
  osChapterExerciseLinks,
  type OsChapterHomeworkPart,
} from '../content/os/homework';

function isQuestion(part: OsChapterHomeworkPart): part is Extract<OsChapterHomeworkPart, { type: 'question' }> {
  return part.type === 'question';
}

function questionById(chapterId: string, questionId: string) {
  const chapter = osChapters.find((item) => item.id === chapterId);
  const config = osChapterExerciseLinks[chapterId];
  if (!chapter || !config) throw new Error('Missing OS chapter/config: ' + chapterId);
  return getOsChapterHomeworkParts(chapter, config).filter(isQuestion).find((part) => part.quiz.id === questionId);
}

describe('操作系统章节作业使用共享 PracticeCard 数据', () => {
  it('第 1～7 章所有已录入作业题均转换为简答题卡，并关联有效知识点', () => {
    expect(Object.keys(osChapterExerciseLinks).sort()).toEqual(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7']);

    for (const [chapterId, config] of Object.entries(osChapterExerciseLinks)) {
      const chapter = osChapters.find((item) => item.id === chapterId);
      expect(chapter, chapterId).toBeDefined();
      if (!chapter) continue;

      const parts = getOsChapterHomeworkParts(chapter, config);
      const questions = parts.filter(isQuestion);
      expect(questions.map((part) => part.quiz.id), chapterId + ' 题目顺序')
        .toEqual(config.items.map((item) => item.id));

      for (const part of questions) {
        expect(part.quiz.kind, part.quiz.id).toBe('essay');
        expect(part.quiz.question.trim(), part.quiz.id + ' 题干').not.toBe('');
        expect(part.quiz.answer.trim(), part.quiz.id + ' 答案').not.toBe('');
        expect(part.quiz.tags.length, part.quiz.id + ' 知识点标签').toBeGreaterThan(0);
        for (const tag of part.quiz.tags) {
          expect(chapter.toc.some((entry) => entry.id === tag.sec), part.quiz.id + ' → ' + tag.sec).toBe(true);
          expect(tag.deck).toBe(Number(chapterId.replace(/\D/g, '')));
        }
      }
    }
  });

  it('把题目附带的代码、题目数据和访问序列保留在题干，而不是藏进答案', () => {
    const q2 = questionById('ch2', 'os-exercise-ch2-01');
    expect(q2?.quiz.question).toContain('S1: a = x + y');
    expect(q2?.quiz.answer).toContain('前趋关系为');
    expect(q2?.quiz.answer).toContain('S1 → S3');

    const banker = questionById('ch3', 'os-exercise-ch3-06');
    expect(banker?.quiz.question).toContain('题目数据');
    expect(banker?.quiz.question).toContain('Request2 = (1,2,2,2)');
    expect(banker?.quiz.answer).toContain('安全序列');
    expect(banker?.quiz.answer).toContain('不能立即满足请求');
    expect(banker?.quiz.answer).not.toContain('（2）若 P2 请求 Request2');

    const fifo = questionById('ch4', 'os-exercise-ch4-10');
    expect(fifo?.quiz.question).toContain('页面访问序列');
    expect(fifo?.quiz.answer).toContain('缺页 9 次');

    const fat = questionById('ch6', 'os-exercise-ch6-03');
    expect(fat?.quiz.question).toContain('文件 A 占用簇 11、12、16、14');
    expect(fat?.quiz.answer).toContain('EOF（文件结束）');

    const inode = questionById('ch6', 'os-exercise-ch6-05');
    expect(inode?.quiz.question).toContain('磁盘块大小为 1 KiB');
    expect(inode?.quiz.answer).toContain('逻辑块 410');
  });

  it('保留习题前的复习材料、课程作业来源和 P152/P177 等分组标题', () => {
    const chapter4 = osChapters.find((item) => item.id === 'ch4');
    const config4 = osChapterExerciseLinks.ch4;
    if (!chapter4) throw new Error('Missing ch4');
    const html4 = getOsChapterHomeworkParts(chapter4, config4)
      .filter((part) => part.type === 'html')
      .map((part) => part.html)
      .join('\n');
    expect(html4).toContain('课程实际布置作业一：P152');
    expect(html4).toContain('课程实际布置作业二：P177');

    const chapter5 = osChapters.find((item) => item.id === 'ch5');
    const config5 = osChapterExerciseLinks.ch5;
    if (!chapter5) throw new Error('Missing ch5');
    const html5 = getOsChapterHomeworkParts(chapter5, config5)
      .filter((part) => part.type === 'html')
      .map((part) => part.html)
      .join('\n');
    expect(html5).toContain('本章知识主线');
    expect(html5).toContain('高频对比辨析');
  });
});
