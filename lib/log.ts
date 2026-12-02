/**
 * Minimal structured logger. One JSON line per event so any log drain
 * (Vercel, Datadog, Axiom, Sentry breadcrumbs) can index fields.
 * See docs/roadmap/01-foundation-scalability.md §3.5.
 */

export type LogFields = Record<string, unknown>;

export function newRequestId(): string {
  return crypto.randomUUID();
}

function emit(
  level: "info" | "warn" | "error",
  event: string,
  fields: LogFields,
) {
  const line = JSON.stringify({
    t: new Date().toISOString(),
    level,
    event,
    ...fields,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const log = {
  info: (event: string, fields: LogFields = {}) => emit("info", event, fields),
  warn: (event: string, fields: LogFields = {}) => emit("warn", event, fields),
  error: (event: string, fields: LogFields = {}) =>
    emit("error", event, fields),
};

export function errorFields(error: unknown): LogFields {
  if (error instanceof Error) {
    return { error: error.message, name: error.name };
  }
  return { error: String(error) };
}
