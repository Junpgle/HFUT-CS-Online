import { useEffect, useState } from 'react';
import './ProbabilityStudy.css';

type ReadingSize = 'small' | 'medium' | 'large';
type ReadingSpacing = 'compact' | 'normal' | 'relaxed';

function savedValue<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    if (value && allowed.includes(value as T)) return value as T;
  } catch {
    // Preferences still work for the current page when storage is unavailable.
  }
  return fallback;
}

/** 迁移原站字号、行距和全屏阅读设置；主题由本站全局主题切换器统一管理。 */
export default function ProbabilityReadingTools() {
  const [size, setSize] = useState<ReadingSize>(() =>
    savedValue('probability-web:reading-size', ['small', 'medium', 'large'], 'medium'));
  const [spacing, setSpacing] = useState<ReadingSpacing>(() =>
    savedValue('probability-web:reading-spacing', ['compact', 'normal', 'relaxed'], 'normal'));
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  const [error, setError] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.probReadingSize = size;
    root.dataset.probReadingSpacing = spacing;
    try {
      localStorage.setItem('probability-web:reading-size', size);
      localStorage.setItem('probability-web:reading-spacing', spacing);
    } catch {
      // Apply the setting for this session even if persistence is blocked.
    }
    return () => {
      delete root.dataset.probReadingSize;
      delete root.dataset.probReadingSpacing;
    };
  }, [size, spacing]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleFullscreen = async () => {
    setError('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError('当前浏览器未能进入全屏模式。');
    }
  };

  return (
    <div className="prob-reading-tools">
      <div className="topbar-ctl nav-pill prob-reading-settings">
        <button
          type="button"
          className="prob-reading-trigger"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
        >
          阅读设置
        </button>
        {open && (
          <section className="prob-reading-popover" role="dialog" aria-label="概率论阅读设置">
            <label>
              <span>字号</span>
              <select value={size} onChange={(event) => setSize(event.target.value as ReadingSize)}>
                <option value="small">小</option>
                <option value="medium">标准</option>
                <option value="large">大</option>
              </select>
            </label>
            <label>
              <span>行距</span>
              <select value={spacing} onChange={(event) => setSpacing(event.target.value as ReadingSpacing)}>
                <option value="compact">紧凑</option>
                <option value="normal">标准</option>
                <option value="relaxed">宽松</option>
              </select>
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="button" className="btn primary" onClick={() => setOpen(false)}>完成</button>
          </section>
        )}
      </div>
      {document.fullscreenEnabled && (
        <div className="topbar-ctl nav-pill">
          <button type="button" className="prob-reading-trigger" onClick={() => void toggleFullscreen()}>
            {fullscreen ? '退出全屏' : '全屏'}
          </button>
        </div>
      )}
    </div>
  );
}
