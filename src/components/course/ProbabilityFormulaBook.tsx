import { useState } from 'react';
import { chapters } from '../../content/prob/formulas';
import { MathBlock } from '../practice/MathContent';
import './ProbabilityFormulaBook.css';

export default function ProbabilityFormulaBook() {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const chapter = chapters[chapterIndex];

  const changeChapter = (value: number) => {
    setChapterIndex(value);
    setPageIndex(0);
  };

  return (
    <div className="page prob-formula-book">
      <header className="prob-formula-heading">
        <h1>概率论公式手册</h1>
        <p className="lede">按章节查阅常用公式、常见分布、数字特征与抽样分布。点击公式即可复制 LaTeX。</p>
      </header>
      <div className="prob-formula-controls material">
        <label>
          <span>章节</span>
          <select value={chapterIndex} onChange={(event) => changeChapter(Number(event.target.value))}>
            {chapters.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
          </select>
        </label>
        <div className="prob-formula-pagination">
          <button className="btn" type="button" disabled={pageIndex === 0} onClick={() => setPageIndex((value) => value - 1)}>
            上一页
          </button>
          <span>{pageIndex + 1} / {chapter.pages.length} 页</span>
          <button className="btn" type="button" disabled={pageIndex === chapter.pages.length - 1} onClick={() => setPageIndex((value) => value + 1)}>
            下一页
          </button>
        </div>
      </div>
      <MathBlock html={chapter.pages[pageIndex]} className="prob-formula-page material" />
    </div>
  );
}
