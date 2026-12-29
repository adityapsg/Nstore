import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

// Answered by the running server on every request, never cached or prerendered.
export const dynamic = "force-dynamic";

// One ID per server process. It is kept on globalThis so hot reloads don't change it;
// stopping and starting the server does, which resets "Recently viewed".
const g = globalThis as unknown as { nstoreRunId?: string };

export function GET() {
  g.nstoreRunId ??= randomUUID();
  return NextResponse.json({ runId: g.nstoreRunId }, { headers: { "Cache-Control": "no-store" } });
}
