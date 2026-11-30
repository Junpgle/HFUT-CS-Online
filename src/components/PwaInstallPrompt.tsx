import { useEffect, useState } from 'react';
import './pwa-install.css';

interface DeferredInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'hfut-pwa-install-dismissed-until';
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000;

function isStandalone(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return (
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches) ||
    navigatorWithStandalone.standalone === true
  );
}

function wasRecentlyDismissed(): boolean {
  try {
    return Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now();
  } catch {
    return false;
  }
}

export default function PwaInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<DeferredInstallPrompt | null>(null);

  useEffect(() => {
    if (isStandalone() || wasRecentlyDismissed()) return;

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as DeferredInstallPrompt);
    };
    const handleInstalled = () => setInstallPrompt(null);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!installPrompt) return null;

  const install = async () => {
    const pendingPrompt = installPrompt;
    setInstallPrompt(null);
    try {
      await pendingPrompt.prompt();
      await pendingPrompt.userChoice;
    } catch {
      // 安装流程由浏览器接管；取消或浏览器不支持时不打断正常使用。
    }
  };

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DURATION));
    } catch {
      // 无本地存储权限时，仅在当前页面关闭提示。
    }
    setInstallPrompt(null);
  };

  return (
    <aside className="pwa-install-card" aria-label="安装 HFUT-CS-Online">
      <img
        className="pwa-install-icon"
        src={import.meta.env.BASE_URL + 'icons/icon-192.png'}
        alt=""
        aria-hidden="true"
      />
      <div className="pwa-install-copy">
        <strong>安装到设备</strong>
        <span>添加到主屏幕，离线查阅已缓存的课程内容</span>
      </div>
      <button className="pwa-install-action" type="button" onClick={() => void install()}>
        安装
      </button>
      <button
        className="pwa-install-dismiss"
        type="button"
        onClick={dismiss}
        aria-label="暂不安装"
        title="暂不安装"
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
    </aside>
  );
}
