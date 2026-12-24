import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        background: "#071426",
        color: "#f4f8fb",
        textAlign: "center"
      }}
    >
      <div
        style={{
          maxWidth: 480,
          background: "#0e243f",
          border: "1px solid rgba(244, 189, 67, 0.3)",
          borderRadius: 20,
          padding: "2.5rem"
        }}
      >
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.14em", color: "#f4bd43" }}>
          404 &middot; BEYOND THE HORIZON
        </p>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", margin: "0.5rem 0 0.75rem" }}>
          Page Not Found
        </h1>
        <p style={{ color: "#c8d5e0", marginBottom: "1.5rem" }}>
          This route does not exist yet. Head back to the E-Cell DTU Venture Fellows program.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.75rem 1.5rem",
            borderRadius: 999,
            background: "#f4bd43",
            color: "#071426",
            fontWeight: 700,
            textDecoration: "none"
          }}
        >
          Back to Home →
        </Link>
      </div>
    </main>
  );
}
