import { useEffect, useState } from 'react';
import type { PracticeQuestion } from '../../content/practice';
import { MathBlock } from './MathContent';
import './ProbabilityStudy.css';

export interface PracticeExportItem {
  quiz: PracticeQuestion;
  paper?: string;
  label?: string;
}

type PrintMode = 'answers' | 'questions' | null;
const kindNames: Record<string, string> = {
  single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', essay: '解答题',
};

function htmlToMarkdown(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]*>/g, '').trim();
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const render = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof Element)) return '';
    const children = Array.from(node.childNodes).map(render).join('');
    switch (node.tagName.toLowerCase()) {
      case 'br': return '\n';
      case 'strong':
      case 'b': return '**' + children + '**';
      case 'em':
      case 'i': return '*' + children + '*';
      case 'code': return String.fromCharCode(96) + children + String.fromCharCode(96);
      case 'li': return '- ' + children.trim() + '\n';
      case 'p':
      case 'div':
      case 'section':
      case 'blockquote': return children.trim() + '\n\n';
      case 'h1': return '# ' + children.trim() + '\n\n';
      case 'h2': return '## ' + children.trim() + '\n\n';
      case 'h3': return '### ' + children.trim() + '\n\n';
      case 'sup': return '^{' + children + '}';
      case 'sub': return '_{' + children + '}';
      case 'tr': return children.trim() + '\n';
      case 'th':
      case 'td': return children.trim() + ' | ';
      default: return children;
    }
  };
  return render(doc.body).replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function toMarkdown(items: PracticeExportItem[], title: string): string {
  const sections = items.map(({ quiz, paper, label }, index) => {
    const options = (quiz.options ?? []).map((option, optionIndex) =>
      String.fromCharCode(65 + optionIndex) + '. ' + htmlToMarkdown(option)).join('\n\n');
    const meta = [
      paper, label || quiz.label || kindNames[quiz.kind],
      kindNames[quiz.kind] || quiz.kind, quiz.tags.map((tag) => tag.text).join('、'),
    ].filter(Boolean).join(' · ');
    const answer = htmlToMarkdown(quiz.answer);
    const explanation = htmlToMarkdown(quiz.explanation);
    return [
      '## 第 ' + (index + 1) + ' 题', '**' + meta + '**',
      htmlToMarkdown(quiz.question), options, '### 参考答案', answer,
      explanation ? '### 解析 / 解题技巧\n\n' + explanation : '',
    ].filter(Boolean).join('\n\n');
  });
  return '# ' + title + '\n\n' + sections.join('\n\n---\n\n') + '\n';
}

function safeFilename(value: string): string {
  return value.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '-').slice(0, 72) || '练习题';
}

export default function PracticeExportActions({
  items, title, math = false,
}: {
  items: PracticeExportItem[];
  title: string;
  math?: boolean;
}) {
  const [printMode, setPrintMode] = useState<PrintMode>(null);

  useEffect(() => {
    if (!printMode) return;
    const finish = () => setPrintMode(null);
    window.addEventListener('afterprint', finish);
    const timer = window.setTimeout(() => {
      void document.fonts.ready.then(() => {
        if (typeof window.print === 'function') window.print();
        else finish();
      });
    }, 100);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', finish);
    };
  }, [printMode]);

  if (!items.length) return null;

  const exportMarkdown = () => {
    const blob = new Blob([toMarkdown(items, title)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename(title) + '.md';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <>
      <div className="practice-export-actions" aria-label="题目导出">
        <button type="button" className="btn" onClick={exportMarkdown}>导出 Markdown</button>
        <button type="button" className="btn" onClick={() => setPrintMode('answers')}>打印 / 保存 PDF</button>
        <button type="button" className="btn" onClick={() => setPrintMode('questions')}>打印答题版</button>
      </div>
      <div className="practice-print-root" aria-hidden={!printMode}>
        <h1>{title}{printMode === 'questions' ? ' · 答题版' : ''}</h1>
        {items.map(({ quiz, paper, label }, index) => (
          <section className="practice-print-question" key={quiz.id}>
            <h2>第 {index + 1} 题</h2>
            <p className="practice-print-meta">
              {[paper, label || quiz.label || kindNames[quiz.kind], kindNames[quiz.kind], quiz.tags.map((tag) => tag.text).join('、')]
                .filter(Boolean).join(' · ')}
            </p>
            <MathBlock html={quiz.question} enabled={math} />
            {quiz.options?.length ? (
              <ol className="practice-print-options" type="A">
                {quiz.options.map((option, optionIndex) => (
                  <li key={optionIndex}><MathBlock html={option} enabled={math} /></li>
                ))}
              </ol>
            ) : null}
            {printMode === 'answers' && (
              <>
                <h3>参考答案</h3>
                <MathBlock html={quiz.answer} enabled={math} />
                {quiz.explanation.trim() && (
                  <>
                    <h3>解析 / 解题技巧</h3>
                    <MathBlock html={quiz.explanation} enabled={math} />
                  </>
                )}
              </>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
