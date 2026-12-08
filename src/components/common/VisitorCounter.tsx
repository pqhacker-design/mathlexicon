import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

interface VisitStats {
  totalVisits: number;
  todayVisits: number;
}

const SESSION_COUNTED_KEY = 'mathlexicon_visit_counted_v1';
const CACHED_VISITS_KEY = 'mathlexicon_cached_visit_stats_v1';

function loadCachedStats(): VisitStats | null {
  try {
    const raw = localStorage.getItem(CACHED_VISITS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.totalVisits === 'number' &&
      typeof parsed.todayVisits === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export const VisitorCounter: React.FC = () => {
  const [stats, setStats] = useState<VisitStats | null>(() => loadCachedStats());

  useEffect(() => {
    let cancelled = false;

    const syncVisits = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }

      let alreadyCounted = false;
      try {
        alreadyCounted = sessionStorage.getItem(SESSION_COUNTED_KEY) === '1';
      } catch {
        // Fallback to GET if sessionStorage is unavailable
        alreadyCounted = true;
      }

      try {
        const res = await fetch('/api/visits', {
          method: alreadyCounted ? 'GET' : 'POST',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;

        const data = (await res.json()) as {
          totalVisits?: number;
          todayVisits?: number;
        };

        if (typeof data.totalVisits === 'number' && !cancelled) {
          const nextStats: VisitStats = {
            totalVisits: data.totalVisits,
            todayVisits: typeof data.todayVisits === 'number' ? data.todayVisits : 0,
          };
          setStats(nextStats);
          try {
            if (!alreadyCounted) {
              sessionStorage.setItem(SESSION_COUNTED_KEY, '1');
            }
            localStorage.setItem(CACHED_VISITS_KEY, JSON.stringify(nextStats));
          } catch {
            // Ignore storage write errors
          }
        }
      } catch {
        // Silently retain cached value when offline
      }
    };

    syncVisits();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return null;
  }

  return (
    <div
      className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
      title="Thống kê lượt truy cập (mỗi phiên duyệt chỉ tính 1 lần)"
    >
      <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
      <span>
        Lượt truy cập:{' '}
        <strong className="font-semibold text-slate-800 dark:text-slate-100">
          {stats.totalVisits.toLocaleString('vi-VN')}
        </strong>
      </span>
      {stats.todayVisits > 0 && (
        <>
          <span aria-hidden="true">·</span>
          <span>
            Hôm nay:{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              {stats.todayVisits.toLocaleString('vi-VN')}
            </strong>
          </span>
        </>
      )}
    </div>
  );
};
