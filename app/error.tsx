"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        background: "radial-gradient(ellipse at top, #d5e6e7 0%, #f4f1ea 65%)",
        color: "#080a0d",
        textAlign: "center"
      }}
    >
      <div
        style={{
          maxWidth: 480,
          background: "#fbf9f4",
          border: "1px solid rgba(185, 28, 28, 0.25)",
          borderRadius: 24,
          padding: "2.5rem",
          boxShadow: "0 18px 46px rgba(21, 43, 59, 0.12)"
        }}
      >
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.14em", color: "#b91c1c", fontWeight: 700 }}>
          SOMETHING WENT WRONG
        </p>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.9rem", margin: "0.5rem 0 0.75rem" }}>
          Unexpected Error
        </h1>
        <p style={{ color: "#294a5b", marginBottom: "1.5rem", fontSize: "0.92rem" }}>
          {error.message || "We hit an issue loading this page."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 44,
              padding: "0.7rem 1.4rem",
              borderRadius: 999,
              background: "#e8a72c",
              color: "#080a0d",
              fontWeight: 700,
              border: "none",
              cursor: "pointer"
            }}
          >
            Try Again
          </button>
          <Link
            href="/"
            style={{
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              padding: "0.7rem 1.4rem",
              borderRadius: 999,
              border: "1px solid rgba(41, 74, 91, 0.3)",
              color: "#152b3b",
              textDecoration: "none",
              fontWeight: 600
            }}
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
