import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js';
import { handleExplain } from '../_lib/geminiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleExplain(req, res);
}
