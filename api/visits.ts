import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js';
import { handleVisits } from './_lib/visitsHandler.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleVisits(req, res);
}
