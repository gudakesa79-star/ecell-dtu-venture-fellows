export default function Loading() {
  return (
    <main
      id="main-content"
      aria-live="polite"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f4f1ea",
        color: "#294a5b",
        fontFamily: "var(--font-mono)",
        fontSize: "0.85rem",
        fontWeight: 600,
        letterSpacing: "0.14em"
      }}
    >
      LOADING...
    </main>
  );
}
