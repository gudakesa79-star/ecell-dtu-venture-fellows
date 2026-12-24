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
        background: "#071426",
        color: "#c8d5e0",
        fontFamily: "var(--font-mono)",
        fontSize: "0.85rem",
        letterSpacing: "0.12em"
      }}
    >
      LOADING...
    </main>
  );
}
