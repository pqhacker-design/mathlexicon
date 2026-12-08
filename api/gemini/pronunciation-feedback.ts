import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js';
import { handlePronunciationFeedback } from '../_lib/geminiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handlePronunciationFeedback(req, res);
}
