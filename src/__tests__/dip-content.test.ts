/** 数字图像处理课程内容契约：9 讲章节完整、目录 id 与正文一致、首页卡片可用 */
import { describe, expect, it } from 'vitest';
import { dipSpec } from '../content/courses/dip';
import { catalog } from '../content/catalog';
import { courses } from '../courses/registry';

const ENTITY_RE = /&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/;

describe('数字图像处理（大三上）', () => {
  it('注册表与课程目录条目一致', () => {
    const entry = courses.find((c) => c.base === dipSpec.base);
    expect(entry).toBeDefined();
    expect(entry!.name).toBe('数字图像处理');
    expect(entry!.semester).toBe('大三上');
    expect(entry!.base).toBe('/dip');
    expect(entry!.ready).toBe(true);
    expect(catalog.some((c) => c.name === '数字图像处理' && c.semester === '大三上')).toBe(true);
  });

  it('9 讲按 deck1～deck9 排列，讲次顺序为严格顺序，试题未收录', () => {
    expect(dipSpec.chapters).toHaveLength(9);
    expect(dipSpec.chapters.map((c) => c.id)).toEqual(
      Array.from({ length: 9 }, (_, i) => `deck${i + 1}`),
    );
    expect(dipSpec.chapters.map((c) => c.no)).toEqual(
      Array.from({ length: 9 }, (_, i) => `第${i + 1}讲`),
    );
    expect(dipSpec.chapters.map((c) => c.title)).toEqual([
      '绪论：图像与数字图像处理',
      '图像与视觉基础',
      '空域增强技术：点映射、直方图变换与滤波',
      '图像分割',
      '图像特征提取',
      '图像压缩',
      '二维傅里叶变换',
      '频域图像增强',
      '图像复原',
    ]);
    expect(dipSpec.papers).toHaveLength(0);
  });

  it('每讲有导语、目录与正文，目录 id 与 section 对应', () => {
    for (const ch of dipSpec.chapters) {
      expect(ch.lede.length, `${ch.id} lede`).toBeGreaterThan(20);
      expect(ch.toc.length, `${ch.id} toc`).toBeGreaterThan(0);
      expect(ch.sections.length, `${ch.id} sections`).toBeGreaterThan(0);
      const ids = new Set(ch.sections.map((s) => s.id));
      for (const t of ch.toc) expect(ids.has(t.id), `${ch.id} toc ${t.id}`).toBe(true);
      for (const s of ch.sections) {
        expect(s.blocks.length, `${ch.id}/${s.id}`).toBeGreaterThan(0);
        for (const b of s.blocks) {
          if (b.type === 'html') expect(b.html.trim().length, `${ch.id}/${s.id}`).toBeGreaterThan(10);
        }
      }
    }
  });

  it('纯文本字段不残留 HTML 实体', () => {
    const plain: string[] = [dipSpec.name];
    for (const ch of dipSpec.chapters) {
      plain.push(ch.title, ch.subtitle, ...ch.toc.map((t) => t.text), ...ch.sections.map((s) => s.heading));
    }
    expect(plain.filter((v) => ENTITY_RE.test(v))).toEqual([]);
  });
});
