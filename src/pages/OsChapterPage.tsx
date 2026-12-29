import { useEffect, useRef } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { OS_BASE } from '../courses/registry';
import { osChapters, osHistoricalPapers, OS_KIND_LABEL } from '../content/os';
import { osChapterExerciseLinks } from '../content/os/homework';
import type { OsChapter, Section } from '../content/os';
import { useToc } from '../lib/toc';
import { decodeEntities } from '../lib/text';
import ChapterUpdateTime from '../components/ChapterUpdateTime';
import HtmlContent from '../components/HtmlContent';
import Sections from '../components/Sections';
import SectionCapsule from '../components/SectionCapsule';
import OsChapterHomework from '../components/practice/OsChapterHomework';
import { scrollToId } from '../lib/scroll';
import { useScrollSpy } from '../lib/scrollspy';
import { buildOsExamHeat, injectOsExamHeatHtml } from '../lib/os-exam-heat';

const OS_EXAM_HEAT = buildOsExamHeat(osHistoricalPapers, osChapters, OS_KIND_LABEL);

export default function OsChapterPage() {
  const { chapterId } = useParams();
  const chapter = osChapters.find((c) => c.id === chapterId);
  if (!chapter) return <Navigate to={OS_BASE} replace />;
  return <ChapterInner key={chapter.id} chapter={chapter} />;
}

function ChapterInner({ chapter }: { chapter: OsChapter }) {
  const navigate = useNavigate();
  const toc = useToc();
  const [params] = useSearchParams();
  const section = params.get('s');
  const sectionRef = useRef(section);
  sectionRef.current = section;
  const pageRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const exerciseConfig = osChapterExerciseLinks[chapter.id];
  const injectedSectionSummaries = new Set<string>();
  const chapterNo = Number(chapter.id.replace(/^ch/, ''));

  const transformHtml = (currentSection: Section, html: string) => {
    if (currentSection.id === exerciseConfig?.sectionId) return '';
    const includeSectionSummary = !injectedSectionSummaries.has(currentSection.id);
    injectedSectionSummaries.add(currentSection.id);
    return injectOsExamHeatHtml(
      html,
      chapterNo,
      currentSection.id,
      OS_EXAM_HEAT,
      includeSectionSummary,
      OS_KIND_LABEL,
    );
  };

  const renderAfterSection = (currentSection: Section) =>
    currentSection.id === exerciseConfig?.sectionId && exerciseConfig
      ? <OsChapterHomework chapter={chapter} config={exerciseConfig} />
      : null;

  const jump = (id: string) => {
    scrollToId(id);
    toc.setActive(id); // 立即高亮，不等滚动事件
    // 用户主动跳转新建独立历史条目；重复点击当前锚点不制造空记录
    if (sectionRef.current !== id) navigate(`${OS_BASE}/chapter/${chapter.id}?s=${encodeURIComponent(id)}`);
  };

  // 上报目录到外壳侧栏
  useEffect(() => {
    toc.report(chapter.toc, jump);
    return () => toc.report([], () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id]);

  // ?s=sec-id 深链：首次直接定位，此后平滑滚动
  useEffect(() => {
    if (!section) return;
    const t = window.setTimeout(() => scrollToId(section, firstRender.current), 80);
    firstRender.current = false;
    return () => window.clearTimeout(t);
  }, [section]);

  // 精准 scroll-spy：与侧栏目录一一对应（含无二级目录的一级标题）
  useScrollSpy(pageRef, [chapter.id]);

  const level2 = chapter.toc.filter((e) => e.level === 2);

  return (
    <div className="page" ref={pageRef} data-chapter={chapter.id}>
      <h1>{decodeEntities(chapter.title)}</h1>
      <ChapterUpdateTime base={OS_BASE} chapterId={chapter.id} label="本章更新于" />
      <div className="lede">
        <HtmlContent html={chapter.lede} />
      </div>
      {/* 本章知识点导航卡：由目录数据生成的可点标签，先给全章一张「地图」 */}
      {level2.length > 1 && (
        <nav className="topic-map" aria-label="本章知识点导航">
          <span className="topic-map-label">本章脉络</span>
          {level2.map((e) => (
            <button key={e.id} type="button" className="topic-chip" onClick={() => jump(e.id)}>
              {decodeEntities(e.text)}
            </button>
          ))}
        </nav>
      )}
      <p className="os-exam-heat-note">
        历年考频基于 {OS_EXAM_HEAT.totalPapers} 份正式考试卷、{OS_EXAM_HEAT.totalQuestions} 道题统计；
        高频≥75%、中频50%～74%、偶考低于50%。展开考频条目可查看对应年份、题型和原题。
        统计仅反映现有样本，不代表未来命题概率。
      </p>
      <Sections
        sections={chapter.sections}
        transformHtml={transformHtml}
        renderAfterSection={renderAfterSection}
      />
      <SectionCapsule />
    </div>
  );
}
