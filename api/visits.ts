import type { ApiRequest, ApiResponse } from './_lib/httpTypes';
import { handleVisits } from './_lib/visitsHandler';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleVisits(req, res);
}
