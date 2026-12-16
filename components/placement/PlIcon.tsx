/** Line icons (24 × 24, stroked) for the placement pages. */
const PATHS: Record<string, string> = {
  briefcase: "M3 8h18v12H3zM8 8V5h8v3M3 13h18M11 12h2v2h-2z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  badge: "M4 7h16v13H4zM9 7V4h6v3M8 12h8M8 16h5",
  factory: "M3 21V10l6 4V10l6 4V6h6v15zM7 17h2M12 17h2M17 17h2",
  quote: "M5 11h4v7H4v-5c0-3 1-5 4-6M15 11h4v7h-5v-5c0-3 1-5 4-6",
  form: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  check: "M5 12l4 4 10-10",
  plane: "M2 13l7-1 5-8h2.5l-2.5 8 5 .5 2-2.5h2l-1.5 4 1.5 4h-2l-2-2.5-5 .5 2.5 8H14l-5-8-7-1z",
  ticket: "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10",
  truck: "M2 6h12v10H2zM14 9h4l3 3v4h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  ship: "M3 15l2 5h14l2-5zM6 15V9h12v6M9 9V5h6v4",
  helmet: "M3 17h18M5 17a7 7 0 0 1 14 0M12 6v4M2 17v2h20v-2",
  chart: "M3 21h18M6 17V11M11 17V6M16 17v-8M20 6l-5 4-4-3-6 5",
  rocket: "M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10zM12 9a1.5 1.5 0 1 0 0-.01M9 16l-3 4M15 16l3 4M12 17v4",
  tower: "M9 21l1-11h4l1 11M7 10h10l-1-4H8zM12 6V3M10 15h4",
  container: "M3 7h18v12H3zM7 7v12M11 7v12M15 7v12M19 7v12",
  user: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  chat: "M4 5h16v11H9l-5 4z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z",
  people: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M12 20a6 6 0 0 1 10 0",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  star: "M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z",
  puzzle: "M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z",
  tie: "M10 3h4l-1 3 2 11-3 4-3-4 2-11z",
  brain: "M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1",
  rise: "M3 17l6-6 4 4 8-8M15 7h6v6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5",
};

export function PlIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.check} />
    </svg>
  );
}
