import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProbabilityFormulaBook from '../components/course/ProbabilityFormulaBook';
import { chapters } from '../content/prob/formulas';

const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockClear();
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  });
});

afterEach(() => cleanup());

describe('ProbabilityFormulaBook', () => {
  it('shows every topic and every formula page in one expanded document', () => {
    const { container } = render(<ProbabilityFormulaBook />);
    const expectedPages = chapters.reduce((total, chapter) => total + chapter.pages.length, 0);

    expect(container.querySelectorAll('.prob-formula-chapter')).toHaveLength(chapters.length);
    expect(container.querySelectorAll('.prob-formula-page')).toHaveLength(expectedPages);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(chapters.length);
    expect(container.querySelector('select')).toBeNull();
    expect(screen.queryByText('上一页')).toBeNull();
    expect(screen.queryByText('下一页')).toBeNull();
  });

  it('provides a left-side topic directory that scrolls to the selected chapter', () => {
    render(<ProbabilityFormulaBook />);
    const navigation = screen.getByRole('navigation', { name: '公式手册目录' });
    expect(within(navigation).getAllByRole('button')).toHaveLength(chapters.length);

    fireEvent.click(within(navigation).getByRole('button', { name: /八、假设检验/ }));

    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
  });
});
