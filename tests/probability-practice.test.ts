import { describe, expect, it } from 'vitest';
import { probPapers } from '../src/content/prob/practice';
import { probConfig } from '../src/content/prob/config';

describe('probability question bank migration', () => {
  it('keeps all ten exam papers and eight practice sets', () => {
    expect(probPapers).toHaveLength(18);
    expect(probPapers.filter((paper) => paper.title.includes('学期 A 卷'))).toHaveLength(10);
    expect(probPapers.filter((paper) => paper.title.startsWith('练习集'))).toHaveLength(8);
    expect(probPapers.reduce((total, paper) => total + paper.questions.length, 0)).toBe(181);
  });

  it('keeps unique IDs, valid section references, and mapped knowledge tags', () => {
    const ids = probPapers.flatMap((paper) => paper.questions.map((question) => question.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const paper of probPapers) {
      const questionIds = new Set(paper.questions.map((question) => question.id));
      for (const section of paper.sections) {
        for (const id of section.questionIds) expect(questionIds.has(id)).toBe(true);
      }
      for (const question of paper.questions) {
        expect(question.tags.length).toBeGreaterThan(0);
        for (const tag of question.tags) {
          expect(tag.deck).toBeGreaterThanOrEqual(1);
          expect(tag.deck).toBeLessThanOrEqual(6);
          expect(tag.sec).toMatch(/^sec-[1-6]-/);
          expect(probConfig.tagSections[tag.deck]?.[tag.sec]).toBeDefined();
        }
      }
    }
  });

  it('keeps source answers and presents blank questions as reveal-only', () => {
    const questions = probPapers.flatMap((paper) => paper.questions);
    expect(questions.some((question) => question.kind === 'single')).toBe(true);
    expect(questions.some((question) => question.kind === 'fill' && question.revealOnly)).toBe(true);
    expect(questions.some((question) => question.kind === 'essay')).toBe(true);
    for (const question of questions.filter((item) => item.kind === 'single')) {
      expect(question.options?.every((option) => !/^\s*[A-FＡ-Ｆ][.、．]\s*/.test(option))).toBe(true);
    }
  });
});
