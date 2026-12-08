import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handleTts } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTts(req, res);
}
