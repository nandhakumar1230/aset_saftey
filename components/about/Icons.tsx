/** Line icons (24 × 24, stroked) for the career rows, library and hostel. */
const PATHS: Record<string, string> = {
  plane: "M2 13l7-1 5-8h2.5l-2.5 8 5 .5 2-2.5h2l-1.5 4 1.5 4h-2l-2-2.5-5 .5 2.5 8H14l-5-8-7-1z",
  helmet: "M3 17h18M5 17a7 7 0 0 1 14 0M12 6v4M9.5 7.2l1 3M14.5 7.2l-1 3M2 17v2h20v-2",
  ship: "M3 15l2 5h14l2-5zM6 15V9h12v6M9 9V5h6v4M2 21c2 1 4 1 5 0 1 1 3 1 5 0 1 1 3 1 5 0 1 1 3 1 5 0",
  chart: "M3 21h18M6 17V11M11 17V6M16 17v-8M20 6l-5 4-4-3-6 5",
  ledger: "M5 3h11l3 3v15H5zM9 8h7M9 12h7M9 16h4M16 3v3h3",
  cloche: "M2 18h20M4 18a8 8 0 0 1 16 0M12 7v3M10 7h4M7 21h10",
  book: "M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4zM12 5v16",
  monitor: "M3 4h18v12H3zM8 20h8M12 16v4M7 9l2 2-2 2M11 13h4",
  quiet: "M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0M3 3l18 18",
  bed: "M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6M7 11.5a1.5 1.5 0 1 0 0-.01",
  meal: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  medical: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  visitor: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 8h5M19.5 5.5v5",
  rules: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
};

export function CareerIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
