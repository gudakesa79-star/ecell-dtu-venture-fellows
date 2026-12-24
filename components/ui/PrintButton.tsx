"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="verify-print-btn"
    >
      Print / Save PDF
    </button>
  );
}
