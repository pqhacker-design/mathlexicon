import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handleTranslate } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTranslate(req, res);
}
