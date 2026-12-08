import fs from 'fs';
import path from 'path';
import { ApiRequest, ApiResponse, requireMethod } from './httpTypes.js';

const TOTAL_VISITS_KEY = 'mathlexicon:visits:total';

function getVietnamDateKey(): string {
  // Use Vietnam timezone (UTC+7) so "today" resets at midnight Vietnam time
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getVisitOffset(): number {
  const raw = Number(process.env.VISIT_COUNTER_OFFSET || '0');
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.floor(raw);
}

interface RedisConfig {
  url: string;
  token: string;
}

function getUpstashRedisConfig(): RedisConfig | null {
  const rawUrl = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();

  if (!rawUrl || !token) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    return {
      url: rawUrl.replace(/\/+$/, ''),
      token,
    };
  } catch {
    return null;
  }
}

async function runRedisPipeline(
  config: RedisConfig,
  commands: (string | number)[][]
): Promise<Array<{ result?: unknown; error?: string }>> {
  const res = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!res.ok) {
    throw new Error(`Redis pipeline failed with status ${res.status}`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('Unexpected Redis pipeline response');
  }
  return data;
}

// Local dev fallback store (safe fixed path inside project root; ignored by git)
interface LocalVisitStore {
  total: number;
  daily: Record<string, number>;
}

const memoryStore: LocalVisitStore = { total: 0, daily: {} };
const LOCAL_DATA_DIR = path.resolve(process.cwd(), '.local-data');
const LOCAL_STORE_FILE = path.resolve(LOCAL_DATA_DIR, 'visits.json');

function readLocalStore(): LocalVisitStore {
  if (process.env.VERCEL) {
    return memoryStore;
  }
  try {
    if (fs.existsSync(LOCAL_STORE_FILE)) {
      const raw = fs.readFileSync(LOCAL_STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.total === 'number' && parsed.daily && typeof parsed.daily === 'object') {
        return {
          total: Math.max(0, Math.floor(parsed.total)),
          daily: parsed.daily,
        };
      }
    }
  } catch {
    // Fall back to in-memory store
  }
  return memoryStore;
}

function writeLocalStore(store: LocalVisitStore): void {
  memoryStore.total = store.total;
  memoryStore.daily = store.daily;
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Read-only filesystem safe fallback
  }
}

export async function handleVisits(req: ApiRequest, res: ApiResponse) {
  if (!requireMethod(req, res, ['GET', 'POST'])) return;

  res.setHeader?.('Cache-Control', 'no-store, max-age=0');

  const isIncrement = (req.method || 'GET').toUpperCase() === 'POST';
  const todayKey = getVietnamDateKey();
  const dailyRedisKey = `mathlexicon:visits:day:${todayKey}`;
  const offset = getVisitOffset();

  const redis = getUpstashRedisConfig();
  if (redis) {
    try {
      if (isIncrement) {
        const results = await runRedisPipeline(redis, [
          ['INCR', TOTAL_VISITS_KEY],
          ['INCR', dailyRedisKey],
          ['EXPIRE', dailyRedisKey, 172800],
        ]);
        const totalRaw = Number(results[0]?.result ?? 0);
        const todayRaw = Number(results[1]?.result ?? 0);
        return res.status(200).json({
          totalVisits: Math.max(0, totalRaw) + offset,
          todayVisits: Math.max(0, todayRaw),
          persistent: true,
          storage: 'redis',
        });
      } else {
        const results = await runRedisPipeline(redis, [
          ['GET', TOTAL_VISITS_KEY],
          ['GET', dailyRedisKey],
        ]);
        const totalRaw = Number(results[0]?.result ?? 0);
        const todayRaw = Number(results[1]?.result ?? 0);
        return res.status(200).json({
          totalVisits: Math.max(0, totalRaw) + offset,
          todayVisits: Math.max(0, todayRaw),
          persistent: true,
          storage: 'redis',
        });
      }
    } catch {
      // Fall through cleanly if Redis is momentarily unreachable
    }
  }

  // Fallback: local JSON persistence in dev / in-memory on Vercel before Redis is linked
  const store = readLocalStore();
  if (isIncrement) {
    store.total += 1;
    store.daily[todayKey] = (store.daily[todayKey] || 0) + 1;
    // Prune older days to keep file compact
    const keys = Object.keys(store.daily).sort();
    if (keys.length > 7) {
      for (const oldKey of keys.slice(0, keys.length - 7)) {
        delete store.daily[oldKey];
      }
    }
    writeLocalStore(store);
  }

  return res.status(200).json({
    totalVisits: Math.max(0, store.total) + offset,
    todayVisits: Math.max(0, store.daily[todayKey] || 0),
    persistent: !process.env.VERCEL,
    storage: process.env.VERCEL ? 'memory' : 'local',
  });
}
