import { createMotClient } from '../../../lib/mot.mjs';
import { errorResponse, json, rateLimit } from '../../../lib/http.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const mot = createMotClient();

export async function GET(request) {
  try {
    rateLimit(request, 'mot', 15, 60000);
    return json(await mot.lookup(new URL(request.url).searchParams.get('registration')));
  } catch (error) { return errorResponse(error); }
}
