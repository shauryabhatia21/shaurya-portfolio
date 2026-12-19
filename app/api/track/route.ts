import { after } from "next/server";
import { handleTrackRequest } from "@/lib/tracking-ingest";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  return handleTrackRequest(request, {
    scheduleAfter: (task) => {
      try {
        after(task);
      } catch {
        void Promise.resolve().then(task);
      }
    },
  });
}
