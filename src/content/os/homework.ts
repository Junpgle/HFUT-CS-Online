import type { PracticeQuestion, PracticeTag } from '../practice/types';
import type { OsChapter } from './types';

export interface OsChapterExerciseItem {
  id: string;
  heading: string;
  /** 原题来源提示，仅用于核对题目归属；实际分组标题保留在章节 HTML 中。 */
  label: string;
  topics: string[];
  /** 题干附带材料结束位置；此标记及之后的内容放入答案区。 */
  answerStart?: string;
  /** 位于答案区中的补充小问，需要移回题干区。 */
  promptAlsoInclude?: string;
}

export interface OsChapterExerciseConfig {
  sectionId: string;
  items: OsChapterExerciseItem[];
}

export type OsChapterHomeworkPart =
  | { type: 'html'; key: string; html: string }
  | { type: 'question'; key: string; quiz: PracticeQuestion; label: string };

/**
 * 第 1～7 章已录入题干与解析的课程作业题—知识点关联。
 * 题目顺序、原题号和教材页码以讲义内容为准；不为尚未录入题干的题号臆造关联。
 */
export const osChapterExerciseLinks: Record<string, OsChapterExerciseConfig> = {
  ch1: {
    sectionId: 'sec-ch1-exercise',
    items: [
      { id: 'os-exercise-ch1-01', heading: '第 6 题：试说明推动分时系统形成和发展的主要动力是什么？', label: '第 6 题', topics: ['sec-ch1-history-h3'] },
      { id: 'os-exercise-ch1-02', heading: '第 14 题：是什么原因使得操作系统具有异步性特征？', label: '第 14 题', topics: ['sec-ch1-feature-h4'] },
      { id: 'os-exercise-ch1-03', heading: '第 20 题：什么是微内核 OS？', label: '第 20 题', topics: ['sec-ch1-struct-h4'] },
    ],
  },
  ch2: {
    sectionId: 'sec-ch2-exercise',
    items: [
      { id: 'os-exercise-ch2-01', heading: '第 2 题：试画出下面四条语句的前趋图', label: '第 2 题', topics: ['sec-ch2-concept-h1'], answerStart: '<p><strong>答案：</strong>' },
      { id: 'os-exercise-ch2-02', heading: '第 6 题：试从动态性、并发性和独立性上比较进程和线程', label: '第 6 题', topics: ['sec-ch2-concept-h4', 'sec-ch2-thread-h1', 'sec-ch2-thread-h4'] },
      { id: 'os-exercise-ch2-03', heading: '第 9 题：进程控制块的组织方式有哪几种？', label: '第 9 题', topics: ['sec-ch2-concept-h6'] },
      { id: 'os-exercise-ch2-04', heading: '第 11 题：试说明进程在三种基本状态之间转换的典型原因', label: '第 11 题', topics: ['sec-ch2-concept-h4', 'sec-ch2-control-h1'] },
      { id: 'os-exercise-ch2-05', heading: '第 19 题：为什么要在 OS 中引入线程？', label: '第 19 题', topics: ['sec-ch2-thread-h1'] },
      { id: 'os-exercise-ch2-06', heading: '第 20 题：试说明线程具有哪些属性', label: '第 20 题', topics: ['sec-ch2-thread-h1', 'sec-ch2-thread-h4'] },
      { id: 'os-exercise-ch2-07', heading: '第 23 题：何谓用户级线程和内核支持线程？', label: '第 23 题', topics: ['sec-ch2-thread-h5'] },
    ],
  },
  ch3: {
    sectionId: 'sec-ch3-exercise',
    items: [
      { id: 'os-exercise-ch3-01', heading: '第 8 题：在抢占调度中，抢占的原则是什么？', label: '第 8 题', topics: ['sec-ch3-algo-h2', 'sec-ch3-algo-h3', 'sec-ch3-algo-h5'] },
      { id: 'os-exercise-ch3-02', heading: '第 12 题：试比较 FCFS 和 SJF 两种进程调度算法', label: '第 12 题', topics: ['sec-ch3-algo-h1', 'sec-ch3-algo-h2'] },
      { id: 'os-exercise-ch3-03', heading: '第 13 题：在时间片轮转法中，应该如何确定时间片的大小？', label: '第 13 题', topics: ['sec-ch3-algo-h5'] },
      { id: 'os-exercise-ch3-04', heading: '第 23 题：何谓优先级倒置现象？采用什么方法来解决？', label: '第 23 题', topics: ['sec-ch3-realtime'] },
      { id: 'os-exercise-ch3-05', heading: '第 27 题：何谓死锁？产生死锁的原因和必要条件是什么？', label: '第 27 题', topics: ['sec-ch3-deadlock'] },
      {
        id: 'os-exercise-ch3-06',
        heading: '第 31 题：银行家算法——安全性判定与资源请求',
        label: '第 31 题',
        topics: ['sec-ch3-avoid-h2'],
        answerStart: '<p>初始化 Work = Available',
        promptAlsoInclude: '（2）若 P2 请求 Request2 = (1,2,2,2)，系统能否满足？',
      },
    ],
  },
  ch4: {
    sectionId: 'sec-ch4-exercise',
    items: [
      { id: 'os-exercise-ch4-01', heading: '第 7 题：为什么要引入动态重定位？如何实现？', label: 'P152 · 第 7 题', topics: ['sec-ch4-load-h2'] },
      { id: 'os-exercise-ch4-02', heading: '第 9 题：采用可变分区分配时，回收分区可能出现哪几种情况？如何处理？', label: 'P152 · 第 9 题', topics: ['sec-ch4-contig-h3', 'sec-ch4-contig-h7'] },
      { id: 'os-exercise-ch4-03', heading: '第 18 题：什么是页面？什么是物理块？页面大小如何确定？', label: 'P152 · 第 18 题', topics: ['sec-ch4-paging-h1'] },
      { id: 'os-exercise-ch4-04', heading: '第 20 题：为实现分页存储管理，需要哪些硬件支持？', label: 'P152 · 第 20 题', topics: ['sec-ch4-paging-h1', 'sec-ch4-paging-h2', 'sec-ch4-paging-h4'] },
      { id: 'os-exercise-ch4-05', heading: '第 21 题：在分页系统中如何实现地址变换？', label: 'P152 · 第 21 题', topics: ['sec-ch4-paging-h2', 'sec-ch4-paging-h4'] },
      { id: 'os-exercise-ch4-06', heading: '第 25 题：为什么分段系统比分页系统更容易实现信息共享和保护？', label: 'P152 · 第 25 题', topics: ['sec-ch4-segment-h3'] },
      { id: 'os-exercise-ch4-07', heading: '第 2 题：什么是程序运行时的时间局限性和空间局限性？', label: 'P177 · 第 2 题', topics: ['sec-ch4-vm-h1'] },
      { id: 'os-exercise-ch4-08', heading: '第 6 题：在请求分页系统中，页表项包含哪些数据项？各有什么作用？', label: 'P177 · 第 6 题', topics: ['sec-ch4-demand-h1'] },
      { id: 'os-exercise-ch4-09', heading: '第 9 题：何谓固定分配局部置换和可变分配全局置换？', label: 'P177 · 第 9 题', topics: ['sec-ch4-demand-h2'] },
      { id: 'os-exercise-ch4-10', heading: '第 13 题：FIFO 页面置换计算', label: 'P177 · 第 13 题', topics: ['sec-ch4-demand-h4', 'sec-ch4-demand-h6'], answerStart: '<p><strong>分配 3 个物理块：</strong></p>' },
      { id: 'os-exercise-ch4-11', heading: '第 18 题：在请求分页系统中，发生抖动的原因是什么？', label: 'P177 · 第 18 题', topics: ['sec-ch4-demand-h7'] },
      { id: 'os-exercise-ch4-12', heading: '第 24 题：说明请求分页系统中缺页中断的处理过程', label: 'P177 · 第 24 题', topics: ['sec-ch4-demand-h5'] },
    ],
  },
  ch5: {
    sectionId: 'sec-ch5-exercise',
    items: [
      { id: 'os-exercise-ch5-01', heading: '第 4 题：与设备无关性的基本含义是什么？为什么要设置逻辑设备名？', label: 'P220 · 第 4 题', topics: ['sec-ch5-alloc-h2'] },
      { id: 'os-exercise-ch5-02', heading: '第 18 题：为何要引入设备的无关性？如何实现设备的独立性？', label: 'P220 · 第 18 题', topics: ['sec-ch5-alloc-h2'] },
      { id: 'os-exercise-ch5-03', heading: '第 23 题：假脱机系统向用户提供共享打印机的基本思想是什么？', label: 'P220 · 第 23 题', topics: ['sec-ch5-alloc-h3'] },
      { id: 'os-exercise-ch5-04', heading: '第 30 题：磁盘访问时间由哪几部分组成？每部分时间如何计算？', label: 'P220 · 第 30 题', topics: ['sec-ch5-disk-h1'] },
    ],
  },
  ch6: {
    sectionId: 'sec-ch6-exercise',
    items: [
      { id: 'os-exercise-ch6-01', heading: '第 6 题：何谓文件的逻辑结构？何谓文件的物理结构？', label: 'P249 · 第 6 题', topics: ['sec-ch6-logic-h1', 'sec-ch6-alloc-h1', 'sec-ch6-alloc-h2', 'sec-ch6-alloc-h3'] },
      { id: 'os-exercise-ch6-02', heading: '第 20 题：说明在树形目录结构中查找指定文件的过程，并给出流程图', label: 'P249 · 第 20 题', topics: ['sec-ch6-dir-h2', 'sec-ch6-dir-h3'] },
      { id: 'os-exercise-ch6-03', heading: '第 7 题：FAT 链接分配——画出文件 A、B 的簇链', label: 'P276 · 第 7 题', topics: ['sec-ch6-alloc-h2'], answerStart: '<table class="tbl">' },
      { id: 'os-exercise-ch6-04', heading: '第 9 题：16 位 FAT、每簇 512 B 时，最大可管理容量是多少？能否管理 512 MB 磁盘？', label: 'P276 · 第 9 题', topics: ['sec-ch6-alloc-h2'] },
      { id: 'os-exercise-ch6-05', heading: '第 11 题：UNIX 多重索引地址转换', label: 'P276 · 第 11 题', topics: ['sec-ch6-alloc-h3'], answerStart: '<table class="tbl">' },
      { id: 'os-exercise-ch6-06', heading: '第 15 题：500 个磁盘块使用 32 位字长的位示图，需要多少个字？块号如何计算？', label: 'P276 · 第 15 题', topics: ['sec-ch6-space-h3'] },
      { id: 'os-exercise-ch6-07', heading: '第 20 题：什么是提前读？有什么作用？', label: 'P276 · 第 20 题', topics: ['sec-ch6-fs-h2'] },
    ],
  },
  ch7: {
    sectionId: 'sec-ch7-exercise',
    items: [
      { id: 'os-exercise-ch7-01', heading: '第 1 题：操作系统向用户提供哪些类型的接口？', label: '第 1 题', topics: ['sec-ch7-overview-h1'] },
      { id: 'os-exercise-ch7-02', heading: '第 16 题：比较一般过程调用和系统调用', label: '第 16 题', topics: ['sec-ch7-syscall-h4'] },
    ],
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function chapterNumber(chapter: OsChapter): number {
  return Number(chapter.id.replace(/\D/g, '')) || 0;
}

function topicLabel(text: string, level: number): string {
  return level === 2 ? text.replace(/^\s*\d+(?:\.\d+)*[.、．]?\s*/, '') : text;
}

function findExtraPrompt(html: string, marker: string): { html: string; start: number; end: number } | null {
  const markerIndex = html.indexOf(marker);
  if (markerIndex < 0) return null;
  const start = html.lastIndexOf('<p', markerIndex);
  const close = html.indexOf('</p>', markerIndex);
  if (start < 0 || close < 0) return null;
  return { html: html.slice(start, close + 4), start, end: close + 4 };
}

function nextAssignmentHeading(html: string, start: number, limit: number): number {
  const between = html.slice(start, limit);
  const match = /<h3\b[^>]*>[\s\S]*?课程实际布置作业[\s\S]*?<\/h3>/i.exec(between);
  return match ? start + match.index : limit;
}

/**
 * 把原章节 HTML 中已整理的作业题拆成共享 PracticeCard 数据。
 * 非题目导读、作业来源和分组标题仍以 HtmlContent 原样呈现；
 * 题干附带的数据/代码保留在题卡外侧，答案与解析由 PracticeCard 折叠展示。
 */
export function getOsChapterHomeworkParts(
  chapter: OsChapter,
  config: OsChapterExerciseConfig | undefined,
): OsChapterHomeworkPart[] {
  if (!config) return [];
  const section = chapter.sections.find((entry) => entry.id === config.sectionId);
  if (!section) return [];

  const html = section.blocks
    .filter((block): block is Extract<(typeof section.blocks)[number], { type: 'html' }> => block.type === 'html')
    .map((block) => block.html)
    .join('\n');

  const questionHeadings = [...html.matchAll(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi)]
    .map((match) => {
      const heading = plainText(match[1]);
      const item = config.items.find((candidate) => candidate.heading === heading);
      return item ? { match, item, start: match.index ?? 0, end: (match.index ?? 0) + match[0].length } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const parts: OsChapterHomeworkPart[] = [];
  let cursor = 0;

  questionHeadings.forEach((entry, index) => {
    const { item, match, start, end } = entry;
    const before = html.slice(cursor, start);
    if (before.trim()) parts.push({ type: 'html', key: 'html-' + index, html: before });

    const nextQuestionStart = questionHeadings[index + 1]?.start ?? html.length;
    const bodyEnd = nextAssignmentHeading(html, end, nextQuestionStart);
    const body = html.slice(end, bodyEnd);

    const answerOffset = item.answerStart ? body.indexOf(item.answerStart) : 0;
    const answerStart = answerOffset >= 0 ? answerOffset : 0;
    let promptHtml = body.slice(0, answerStart);
    let answerHtml = body.slice(answerStart);

    if (item.promptAlsoInclude) {
      const extraPrompt = findExtraPrompt(answerHtml, item.promptAlsoInclude);
      if (extraPrompt) {
        promptHtml += extraPrompt.html;
        answerHtml = answerHtml.slice(0, extraPrompt.start) + answerHtml.slice(extraPrompt.end);
      }
    }

    const headingText = plainText(match[1]).replace(/^第\s*\d+\s*题[：:]\s*/, '');
    const number = plainText(match[1]).match(/^第\s*(\d+)\s*题/)?.[1] ?? item.label;
    const tags: PracticeTag[] = item.topics.flatMap((topicId) => {
      const topic = chapter.toc.find((candidate) => candidate.id === topicId);
      return topic ? [{
        deck: chapterNumber(chapter),
        sec: topic.id,
        text: topicLabel(topic.text, topic.level),
      }] : [];
    });

    const quiz: PracticeQuestion = {
      id: item.id,
      kind: 'essay',
      question: '<p>' + escapeHtml(headingText) + '</p>' + promptHtml,
      answer: answerHtml.trim(),
      explanation: '',
      tags,
    };

    parts.push({
      type: 'question',
      key: item.id,
      quiz,
      label: '简答 ' + number,
    });
    cursor = bodyEnd;
  });

  const after = html.slice(cursor);
  if (after.trim()) parts.push({ type: 'html', key: 'html-after', html: after });
  return parts;
}
