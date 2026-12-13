import type { OsChapter, OsPaper, OsQuizKind } from '../content/os/types';

export type OsExamHeatLevel = 'high' | 'medium' | 'occasional';

export interface OsExamHeatQuestion {
  id: string;
  label: string;
  kind: OsQuizKind;
}

export interface OsExamHeatPaper {
  id: string;
  title: string;
  label: string;
  questions: OsExamHeatQuestion[];
}

export interface OsExamHeatStat {
  deck: number;
  sec: string;
  heading: string;
  questionCount: number;
  examCount: number;
  totalPapers: number;
  coveragePercent: number;
  level: OsExamHeatLevel;
  levelLabel: string;
  byKind: Partial<Record<OsQuizKind, number>>;
  tagTexts: string[];
  papers: OsExamHeatPaper[];
}

export interface OsExamHeatData {
  totalPapers: number;
  totalQuestions: number;
  byAnchor: Map<string, OsExamHeatStat>;
  bySection: Map<string, OsExamHeatStat>;
}

interface MutablePaper {
  id: string;
  title: string;
  label: string;
  questions: OsExamHeatQuestion[];
}

interface MutableStat {
  deck: number;
  sec: string;
  heading: string;
  questionCount: number;
  papers: Map<string, MutablePaper>;
  byKind: Partial<Record<OsQuizKind, number>>;
  tagTexts: Set<string>;
}

interface Target {
  deck: number;
  sec: string;
  texts: Set<string>;
}

export function osExamHeatKey(deck: number, sec: string): string {
  return deck + ':' + sec;
}

function questionLabel(id: string, kind: OsQuizKind, kindLabel: Record<OsQuizKind, string>): string {
  const match = id.match(/^[a-z]\d+-[a-z](\d+)(?:-(\d+))?$/);
  const number = match ? match[1] + (match[2] ? '-' + match[2] : '') : id;
  return kindLabel[kind] + ' ' + number;
}

function paperLabel(title: string): string {
  const year = title.match(/20\d{2}(?:-20\d{2})?/);
  const exam = title.match(/试卷\s*([A-Z])/i);
  const campus = title.includes('宣城校区') ? '宣城校区' : '';
  return [year ? year[0] : title, campus, exam ? exam[1] + '卷' : ''].filter(Boolean).join(' · ');
}

function createMutable(deck: number, sec: string, heading: string): MutableStat {
  return {
    deck,
    sec,
    heading,
    questionCount: 0,
    papers: new Map(),
    byKind: {},
    tagTexts: new Set(),
  };
}

function addQuestion(
  stat: MutableStat,
  paper: OsPaper,
  question: OsPaper['questions'][number],
  tagTexts: Iterable<string>,
  kindLabel: Record<OsQuizKind, string>,
) {
  stat.questionCount += 1;
  stat.byKind[question.kind] = (stat.byKind[question.kind] ?? 0) + 1;
  for (const text of tagTexts) stat.tagTexts.add(text);

  let paperStat = stat.papers.get(paper.id);
  if (!paperStat) {
    paperStat = {
      id: paper.id,
      title: paper.title,
      label: paperLabel(paper.title),
      questions: [],
    };
    stat.papers.set(paper.id, paperStat);
  }
  paperStat.questions.push({
    id: question.id,
    kind: question.kind,
    label: questionLabel(question.id, question.kind, kindLabel),
  });
}

function finishStats(
  source: Map<string, MutableStat>,
  totalPapers: number,
): Map<string, OsExamHeatStat> {
  const result = new Map<string, OsExamHeatStat>();
  for (const [key, stat] of source) {
    const examCount = stat.papers.size;
    const coveragePercent = totalPapers ? Math.round((examCount / totalPapers) * 100) : 0;
    const level: OsExamHeatLevel =
      coveragePercent >= 75 ? 'high' : coveragePercent >= 50 ? 'medium' : 'occasional';
    const levelLabel = level === 'high' ? '高频' : level === 'medium' ? '中频' : '偶考';
    result.set(key, {
      deck: stat.deck,
      sec: stat.sec,
      heading: stat.heading,
      questionCount: stat.questionCount,
      examCount,
      totalPapers,
      coveragePercent,
      level,
      levelLabel,
      byKind: { ...stat.byKind },
      tagTexts: [...stat.tagTexts].sort((a, b) => a.localeCompare(b, 'zh')),
      papers: [...stat.papers.values()].map((paper) => ({
        ...paper,
        questions: [...paper.questions],
      })),
    });
  }
  return result;
}

/**
 * 按稳定的章节锚点聚合考频：
 * - 知识点级：deck + sec；同一道题对同一锚点只计一次。
 * - 本节级：将 h2 下属 h3 的考点归并；同一道题即使命中本节多个小点也只计一次。
 * - 考试覆盖率按出现过的正式试卷数计算，不按题目标签条数计算。
 */
export function buildOsExamHeat(
  papers: readonly OsPaper[],
  chapters: readonly OsChapter[],
  kindLabel: Record<OsQuizKind, string>,
): OsExamHeatData {
  const anchorToSection = new Map<string, string>();
  const anchorHeadings = new Map<string, string>();
  const sectionHeadings = new Map<string, string>();

  for (const chapter of chapters) {
    const deck = Number(chapter.id.replace(/^ch/, ''));
    let currentSection = '';
    for (const entry of chapter.toc) {
      const key = osExamHeatKey(deck, entry.id);
      anchorHeadings.set(key, entry.text);
      if (entry.level === 2) {
        currentSection = entry.id;
        anchorToSection.set(key, entry.id);
        const section = chapter.sections.find((item) => item.id === entry.id);
        sectionHeadings.set(key, section?.heading ?? entry.text);
      } else if (currentSection) {
        anchorToSection.set(key, currentSection);
      }
    }
    for (const section of chapter.sections) {
      const key = osExamHeatKey(deck, section.id);
      anchorToSection.set(key, section.id);
      sectionHeadings.set(key, section.heading);
    }
  }

  const anchorStats = new Map<string, MutableStat>();
  const sectionStats = new Map<string, MutableStat>();
  const totalQuestions = papers.reduce((sum, paper) => sum + paper.questions.length, 0);

  for (const paper of papers) {
    for (const question of paper.questions) {
      const anchorTargets = new Map<string, Target>();
      const sectionTargets = new Map<string, Target>();

      for (const tag of question.tags) {
        const anchorKey = osExamHeatKey(tag.deck, tag.sec);
        let anchorTarget = anchorTargets.get(anchorKey);
        if (!anchorTarget) {
          anchorTarget = { deck: tag.deck, sec: tag.sec, texts: new Set() };
          anchorTargets.set(anchorKey, anchorTarget);
        }
        anchorTarget.texts.add(tag.text);

        const sectionId = anchorToSection.get(anchorKey) ?? tag.sec;
        const sectionKey = osExamHeatKey(tag.deck, sectionId);
        let sectionTarget = sectionTargets.get(sectionKey);
        if (!sectionTarget) {
          sectionTarget = { deck: tag.deck, sec: sectionId, texts: new Set() };
          sectionTargets.set(sectionKey, sectionTarget);
        }
        sectionTarget.texts.add(tag.text);
      }

      for (const [key, target] of anchorTargets) {
        let stat = anchorStats.get(key);
        if (!stat) {
          stat = createMutable(
            target.deck,
            target.sec,
            anchorHeadings.get(key) ?? [...target.texts][0] ?? target.sec,
          );
          anchorStats.set(key, stat);
        }
        addQuestion(stat, paper, question, target.texts, kindLabel);
      }

      for (const [key, target] of sectionTargets) {
        let stat = sectionStats.get(key);
        if (!stat) {
          stat = createMutable(
            target.deck,
            target.sec,
            sectionHeadings.get(key) ?? [...target.texts][0] ?? target.sec,
          );
          sectionStats.set(key, stat);
        }
        addQuestion(stat, paper, question, target.texts, kindLabel);
      }
    }
  }

  return {
    totalPapers: papers.length,
    totalQuestions,
    byAnchor: finishStats(anchorStats, papers.length),
    bySection: finishStats(sectionStats, papers.length),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 生成章节正文中使用的紧凑考频折叠卡；原题链接通过 HashRouter 深链打开。 */
export function renderOsExamHeatHtml(
  stat: OsExamHeatStat,
  scope: '本节' | '知识点',
  kindLabel: Record<OsQuizKind, string>,
): string {
  const kindSummary = Object.entries(stat.byKind)
    .filter((entry) => (entry[1] ?? 0) > 0)
    .map((entry) => (kindLabel[entry[0] as OsQuizKind] ?? entry[0]) + ' ' + entry[1])
    .join(' · ');

  const paperRows = stat.papers
    .map((paper) => {
      const links = paper.questions
        .map((question) => {
          const href =
            '#/os/practice/' + encodeURIComponent(paper.id) + '?s=' + encodeURIComponent(question.id);
          return (
            '<a href="' +
            escapeHtml(href) +
            '" title="' +
            escapeHtml(paper.title + ' · ' + question.label) +
            '">' +
            escapeHtml(question.label) +
            '</a>'
          );
        })
        .join('');
      return (
        '<li class="os-exam-heat-paper"><span class="os-exam-heat-paper-name" title="' +
        escapeHtml(paper.title) +
        '">' +
        escapeHtml(paper.label) +
        '</span><span class="os-exam-heat-questions">' +
        links +
        '</span></li>'
      );
    })
    .join('');

  const tagNote =
    scope === '知识点' && stat.tagTexts.length > 1
      ? '<p class="os-exam-heat-tags">题目标注：' +
        stat.tagTexts.map(escapeHtml).join('、') +
        '</p>'
      : '';

  return (
    '<div class="os-exam-heat" data-level="' +
    stat.level +
    '"><details><summary>' +
    '<span class="os-exam-heat-scope">' +
    scope +
    '考频</span>' +
    '<span class="os-exam-heat-level">' +
    stat.levelLabel +
    '</span>' +
    '<strong class="os-exam-heat-count">' +
    stat.examCount +
    '/' +
    stat.totalPapers +
    ' 份试卷</strong>' +
    '<span class="os-exam-heat-questions-count">' +
    stat.questionCount +
    ' 道题</span>' +
    '<span class="os-exam-heat-track" role="img" aria-label="覆盖率 ' +
    stat.coveragePercent +
    '%"><i style="width:' +
    stat.coveragePercent +
    '%"></i></span>' +
    '<span class="os-exam-heat-action">查看考查记录</span>' +
    '</summary><div class="os-exam-heat-body">' +
    '<p class="os-exam-heat-meta">覆盖率 ' +
    stat.coveragePercent +
    '%' +
    (kindSummary ? ' · 题型：' + escapeHtml(kindSummary) : '') +
    '</p>' +
    tagNote +
    '<ul class="os-exam-heat-list">' +
    paperRows +
    '</ul></div></details></div>'
  );
}

/** 在每个 h3 知识点标题后插入单点考频，并在本节正文开头插入 h2 汇总。 */
export function injectOsExamHeatHtml(
  html: string,
  deck: number,
  sectionId: string,
  data: OsExamHeatData,
  includeSectionSummary: boolean,
  kindLabel: Record<OsQuizKind, string>,
): string {
  let result = html.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi, (heading, attributes: string) => {
    const match = attributes.match(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const id = match?.[1] ?? match?.[2];
    if (!id) return heading;
    const stat = data.byAnchor.get(osExamHeatKey(deck, id));
    return stat ? heading + renderOsExamHeatHtml(stat, '知识点', kindLabel) : heading;
  });

  if (includeSectionSummary) {
    const sectionStat = data.bySection.get(osExamHeatKey(deck, sectionId));
    if (sectionStat) result = renderOsExamHeatHtml(sectionStat, '本节', kindLabel) + result;
  }
  return result;
}
