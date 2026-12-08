import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js';
import { handleTranslate } from '../_lib/geminiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTranslate(req, res);
}
