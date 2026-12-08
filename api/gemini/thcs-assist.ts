import type { ApiRequest, ApiResponse } from '../_lib/httpTypes';
import { handleThcsAssist } from '../_lib/geminiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleThcsAssist(req, res);
}
