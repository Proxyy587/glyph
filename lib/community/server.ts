import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { errorFields, log } from "@/lib/log";
import { isMissingSchemaError } from "./queries";

/** Current user id, or null for signed-out visitors. */
export async function viewerId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.id ?? null;
}

export function unauthorized() {
  return NextResponse.json({ error: "Sign in to do that." }, { status: 401 });
}

/** Map thrown errors to a response; a missing schema is a setup state, not a crash. */
export function failure(event: string, e: unknown) {
  if (isMissingSchemaError(e)) {
    return NextResponse.json(
      {
        error:
          "The community tables are not set up yet. Run `npm run db:push`.",
        needsSetup: true,
      },
      { status: 503 },
    );
  }
  log.error(event, errorFields(e));
  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}

/**
 * CSRF defence in depth for cookie-authenticated mutations: browsers always send
 * Origin on cross-site POST/DELETE, so a mismatch is rejected. Non-browser
 * clients (no Origin) are allowed; they still need a valid session cookie.
 */
export function crossSiteBlocked(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    if (new URL(origin).host === host) return null;
  } catch {
    /* fall through */
  }
  return NextResponse.json(
    { error: "Cross-site request blocked." },
    { status: 403 },
  );
}
