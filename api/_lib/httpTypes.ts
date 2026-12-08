// Minimal HTTP interfaces compatible with both Express and Vercel Serverless Functions

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(payload: unknown): void;
  setHeader?(name: string, value: string): unknown;
}

export function getHeaderValue(req: ApiRequest, headerName: string): string | undefined {
  const lower = headerName.toLowerCase();
  const raw = req.headers[lower] ?? req.headers[headerName];
  if (Array.isArray(raw)) return raw[0];
  if (typeof raw === 'string') return raw;
  return undefined;
}

export function getJsonBody(req: ApiRequest): Record<string, any> {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof req.body === 'object') {
    return req.body as Record<string, any>;
  }
  return {};
}

export function requireMethod(
  req: ApiRequest,
  res: ApiResponse,
  allowed: string[]
): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (!allowed.includes(method)) {
    res.setHeader?.('Allow', allowed.join(', '));
    res.status(405).json({ error: `Method ${method} not allowed.` });
    return false;
  }
  return true;
}
