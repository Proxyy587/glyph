"use client";

/** Last-resort boundary (root layout failed). Self-contained: no app components or tokens. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#0a0a0c",
          color: "#f4f4f5",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main
          style={{
            minHeight: "100dvh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            textAlign: "center",
          }}
        >
          <div>
            <h1 style={{ fontSize: 16, margin: 0 }}>
              Glyph hit an unexpected error
            </h1>
            <p style={{ fontSize: 12, color: "#a1a1aa", margin: "8px 0 20px" }}>
              Reload to continue.
            </p>
            <button
              onClick={reset}
              style={{
                background: "#f4f4f5",
                color: "#0a0a0c",
                border: 0,
                padding: "10px 16px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
