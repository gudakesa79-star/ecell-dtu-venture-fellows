import Link from "next/link";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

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
        background: "radial-gradient(ellipse at top, #d5e6e7 0%, #f4f1ea 62%, #d8c18e55 100%)",
        color: "#080a0d",
        textAlign: "center"
      }}
    >
      <ScrollReveal immediate distance={24}>
        <div
          style={{
            maxWidth: 480,
            background: "#fbf9f4",
            border: "1px solid rgba(41, 74, 91, 0.2)",
            borderRadius: 24,
            padding: "2.5rem",
            boxShadow: "0 18px 46px rgba(21, 43, 59, 0.12)"
          }}
        >
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.14em", color: "#1551a0", fontWeight: 700 }}>
          404 &middot; BEYOND THE HORIZON
        </p>
        <h1 style={{ fontFamily: "var(--font-poster)", fontWeight: 900, fontSize: "2.4rem", textTransform: "uppercase", letterSpacing: "-0.03em", margin: "0.5rem 0 0.75rem" }}>
          Page Not Found
        </h1>
        <p style={{ color: "#294a5b", marginBottom: "1.5rem" }}>
          This route does not exist yet. Head back to the E-Cell DTU Venture Fellows program.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 44,
            padding: "0.75rem 1.5rem",
            borderRadius: 999,
            background: "#e8a72c",
            color: "#080a0d",
            fontWeight: 700,
            textDecoration: "none"
          }}
        >
          Back to Home →
        </Link>
        </div>
      </ScrollReveal>
    </main>
  );
}
