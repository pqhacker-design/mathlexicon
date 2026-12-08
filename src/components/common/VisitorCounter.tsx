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
  const [isLoading, setIsLoading] = useState<boolean>(() => loadCachedStats() === null);

  useEffect(() => {
    let cancelled = false;

    const fetchVisitStats = async (method: 'GET' | 'POST') => {
      const res = await fetch('/api/visits', {
        method,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Non-JSON response');
      }
      return (await res.json()) as {
        totalVisits?: number;
        todayVisits?: number;
        persistent?: boolean;
      };
    };

    const syncVisits = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      let alreadyCounted = false;
      try {
        alreadyCounted = sessionStorage.getItem(SESSION_COUNTED_KEY) === '1';
      } catch {
        alreadyCounted = true;
      }

      const method: 'GET' | 'POST' = alreadyCounted ? 'GET' : 'POST';

      let data: { totalVisits?: number; todayVisits?: number; persistent?: boolean } | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          data = await fetchVisitStats(method);
          break;
        } catch {
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 800));
          }
        }
      }

      if (cancelled) return;

      if (data && typeof data.totalVisits === 'number') {
        const cached = loadCachedStats();
        const serverTotal = Math.max(0, data.totalVisits);
        const serverToday = typeof data.todayVisits === 'number' ? Math.max(0, data.todayVisits) : 0;

        // When persistent storage (Upstash Redis / local store) is active, always trust server truth.
        // When running on ephemeral serverless memory prior to linking Redis, avoid jumping backward on cold starts.
        const nextStats: VisitStats =
          data.persistent === false && cached
            ? {
                totalVisits: Math.max(serverTotal, cached.totalVisits + (alreadyCounted ? 0 : 1)),
                todayVisits: Math.max(serverToday, cached.todayVisits + (alreadyCounted ? 0 : 1)),
              }
            : {
                totalVisits: serverTotal,
                todayVisits: serverToday,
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

      setIsLoading(false);
    };

    syncVisits();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
      title="Thống kê lượt truy cập (mỗi phiên duyệt chỉ tính 1 lần)"
    >
      <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
      <span>
        Lượt truy cập:{' '}
        <strong className="font-semibold text-slate-800 dark:text-slate-100">
          {stats ? stats.totalVisits.toLocaleString('vi-VN') : isLoading ? '…' : '—'}
        </strong>
      </span>
      {stats && stats.todayVisits > 0 && (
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
