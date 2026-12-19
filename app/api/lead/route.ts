import { handleLeadRequest } from "@/lib/tracking-ingest";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  return handleLeadRequest(request);
}
