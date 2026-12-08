import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 max-w-xs sm:max-w-sm flex items-center gap-2 rounded-xl bg-amber-600 text-white px-3.5 py-2 text-xs font-semibold shadow-lg border border-amber-500/50"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        Chế độ Ngoại tuyến — Từ điển &amp; 151 bài Toán THCS vẫn hoạt động đầy đủ.
      </span>
    </div>
  );
};
