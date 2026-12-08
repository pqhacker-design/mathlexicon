import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js';
import { handleTts } from '../_lib/geminiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTts(req, res);
}
