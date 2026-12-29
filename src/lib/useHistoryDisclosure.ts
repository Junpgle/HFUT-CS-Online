import { useState } from 'react';

export const HISTORY_BATCH_SIZE = 5;

/**
 * 更新记录的分批展开状态，课程与章节共用。
 * 收起 → 显示最新 5 条 → 每次继续追加 5 条 → 全部显示后再次点击收起。
 */
export function useHistoryDisclosure(total: number, resetKey?: unknown) {
  const [disclosure, setDisclosure] = useState<{ key: unknown; visible: number }>({
    key: resetKey,
    visible: 0,
  });
  const storedVisible = Object.is(disclosure.key, resetKey) ? disclosure.visible : 0;
  const count = Math.max(0, total);
  const visibleCount = Math.min(storedVisible, count);
  const expanded = visibleCount > 0;
  const remaining = count - visibleCount;

  let label = '展开更新记录';
  let suffix = count > 0 ? `（${count}）` : '';
  if (expanded && remaining > 0) {
    label = `再展开 ${Math.min(HISTORY_BATCH_SIZE, remaining)} 条`;
    suffix = remaining > HISTORY_BATCH_SIZE ? `（剩余 ${remaining} 条）` : '';
  } else if (expanded) {
    label = '收起更新记录';
    suffix = '';
  }

  const toggle = () => {
    if (count === 0) return;
    setDisclosure((previous) => {
      const visible = Object.is(previous.key, resetKey) ? Math.min(previous.visible, count) : 0;
      if (visible === 0) {
        return { key: resetKey, visible: Math.min(HISTORY_BATCH_SIZE, count) };
      }
      if (visible < count) {
        return { key: resetKey, visible: Math.min(count, visible + HISTORY_BATCH_SIZE) };
      }
      return { key: resetKey, visible: 0 };
    });
  };

  return { expanded, visibleCount, label, suffix, toggle };
}
