import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handleVerifyKey } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleVerifyKey(req, res);
}
