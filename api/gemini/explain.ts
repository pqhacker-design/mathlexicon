import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handleExplain } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleExplain(req, res);
}
