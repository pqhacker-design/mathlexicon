import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handlePronunciationFeedback } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handlePronunciationFeedback(req, res);
}
