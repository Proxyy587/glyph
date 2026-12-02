import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Liveness + dependency check for uptime monitors.
 * Never exposes secrets: only booleans and latency.
 */
export async function GET() {
  const started = Date.now();
  let database = false;
  try {
    await db.execute(sql`select 1`);
    database = true;
  } catch {
    database = false;
  }

  let community = false;
  if (database) {
    try {
      await db.execute(sql`select 1 from community_post limit 1`);
      community = true;
    } catch {
      community = false;
    }
  }

  const checks = {
    database,
    communityTables: community,
    openrouterKey: Boolean(process.env.OPENROUTER_API_KEY),
    authSecret: Boolean(process.env.BETTER_AUTH_SECRET),
  };
  const ok = Object.values(checks).every(Boolean);

  return NextResponse.json(
    { ok, checks, latencyMs: Date.now() - started },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
