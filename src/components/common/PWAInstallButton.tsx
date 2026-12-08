import React, { useState, useEffect } from 'react';
import { Download, Smartphone, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'compact';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
  onAfterClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  // Automatically suppress button once running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onAfterClick?.();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Cài đặt ứng dụng về điện thoại / máy tính để dùng Offline"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Cài ứng dụng</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer text-left flex items-center justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold leading-tight truncate">
                {isInstallable ? 'Cài ứng dụng (Offline)' : 'Cài ra màn hình chính'}
              </div>
              <div className="text-[11px] text-blue-100 leading-tight truncate">
                Tra từ &amp; 151 bài Toán không cần mạng
              </div>
            </div>
          </div>
          <Download className="w-3.5 h-3.5 shrink-0" />
        </button>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setShowGuideModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div
            className="w-full max-w-md max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-3.5 h-3.5" />
                </div>
                <h3
                  id="pwa-install-guide-title"
                  className="text-sm font-bold text-slate-900 dark:text-white"
                >
                  Cài đặt MathLexicon dùng Offline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                aria-label="Đóng hướng dẫn cài đặt"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <p className="text-slate-600 dark:text-slate-400">
                Cài ứng dụng trực tiếp lên màn hình chính điện thoại, máy tính bảng hoặc máy tính để mở toàn màn hình và tra cứu <strong>Từ điển Toán học + trọn bộ 151 bài Toán THCS Lớp 6–9</strong> ngay cả khi không có Internet.
              </p>

              {isIOS ? (
                <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-2">
                  <div className="font-bold text-blue-900 dark:text-blue-200">
                    Hướng dẫn trên iPhone / iPad (Safari):
                  </div>
                  <ol className="space-y-1.5 list-decimal list-inside">
                    <li>
                      Chạm biểu tượng <Share className="w-3.5 h-3.5 inline-block mx-0.5 text-blue-600" />{' '}
                      <strong>Chia sẻ (Share)</strong> ở thanh công cụ Safari.
                    </li>
                    <li>
                      Kéo xuống và chọn <PlusSquare className="w-3.5 h-3.5 inline-block mx-0.5 text-blue-600" />{' '}
                      <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      Bấm <strong>Thêm (Add)</strong> ở góc phải trên để hoàn tất.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Trên điện thoại Android (Chrome / Edge):
                    </div>
                    <p>
                      Mở trang bằng trình duyệt Chrome → chạm nút <strong>⋮</strong> (góc trên bên phải) → chọn{' '}
                      <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào màn hình chính</strong>.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Trên iPhone / iPad (Safari):
                    </div>
                    <p>
                      Mở bằng Safari → bấm nút <strong>Chia sẻ (Share)</strong> → chọn{' '}
                      <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Trên máy tính (Chrome / Edge):
                    </div>
                    <p>
                      Bấm biểu tượng <strong>Cài đặt</strong> ở góc phải thanh địa chỉ trình duyệt để ghim như phần mềm độc lập.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 text-[11px] text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Dữ liệu từ điển, 151 bài Toán THCS và công thức LaTeX tự động lưu bộ nhớ đệm ngoại tuyến ngay sau lần mở đầu tiên.
                </span>
              </div>
            </div>

            <div className="shrink-0 px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
