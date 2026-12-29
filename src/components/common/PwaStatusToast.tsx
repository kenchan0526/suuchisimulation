import React, { useEffect, useState } from 'react';
import { CheckCircle2, WifiOff, X } from 'lucide-react';
import { PWA_OFFLINE_READY_EVENT } from '../../config/siteConfig';

/**
 * PWA オフライン準備完了通知 ＆ ネットワーク切断インジケーター
 */
export const PwaStatusToast: React.FC = () => {
  const [showOfflineReady, setShowOfflineReady] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOfflineReady = () => setShowOfflineReady(true);
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener(PWA_OFFLINE_READY_EVENT, handleOfflineReady);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener(PWA_OFFLINE_READY_EVENT, handleOfflineReady);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!showOfflineReady) return;
    const timer = window.setTimeout(() => setShowOfflineReady(false), 5000);
    return () => window.clearTimeout(timer);
  }, [showOfflineReady]);

  if (!showOfflineReady && !isOffline) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)] print:hidden">
      {isOffline && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-navy-800/95 text-white text-xs font-semibold shadow-lg border border-navy-700"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>オフライン動作中（キャッシュ済みデータを表示）</span>
        </div>
      )}

      {showOfflineReady && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>オフライン学習の準備が完了しました</span>
          <button
            type="button"
            onClick={() => setShowOfflineReady(false)}
            aria-label="通知を閉じる"
            className="ml-1 text-emerald-100 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
