import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useHistoryDisclosure } from '../lib/useHistoryDisclosure';

function Harness({ total, resetKey = 'same' }: { total: number; resetKey?: string }) {
  const disclosure = useHistoryDisclosure(total, resetKey);
  return (
    <>
      <button type="button" onClick={disclosure.toggle}>
        {disclosure.label}{disclosure.suffix}
      </button>
      <output data-testid="visible">{disclosure.visibleCount}</output>
      <output data-testid="expanded">{String(disclosure.expanded)}</output>
    </>
  );
}

afterEach(cleanup);

describe('更新记录分批展开', () => {
  it('首次显示 5 条，随后每次追加 5 条，全部显示后再点击才收起', () => {
    render(<Harness total={12} />);
    const visible = () => screen.getByTestId('visible').textContent;
    const expanded = () => screen.getByTestId('expanded').textContent;

    expect(screen.getByRole('button').textContent).toBe('展开更新记录（12）');
    expect(visible()).toBe('0');
    expect(expanded()).toBe('false');

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('再展开 5 条（剩余 7 条）');
    expect(visible()).toBe('5');
    expect(expanded()).toBe('true');

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('再展开 2 条');
    expect(visible()).toBe('10');

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('收起更新记录');
    expect(visible()).toBe('12');

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('展开更新记录（12）');
    expect(visible()).toBe('0');
    expect(expanded()).toBe('false');

    fireEvent.click(screen.getByRole('button'));
    expect(visible()).toBe('5');
  });

  it('不超过 5 条时一次展开全部，并在切换章节时自动收起', () => {
    const view = render(<Harness total={3} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('收起更新记录');
    expect(screen.getByTestId('visible').textContent).toBe('3');

    view.rerender(<Harness total={8} resetKey="another-chapter" />);
    expect(screen.getByRole('button').textContent).toBe('展开更新记录（8）');
    expect(screen.getByTestId('visible').textContent).toBe('0');
    expect(screen.getByTestId('expanded').textContent).toBe('false');
  });
});
