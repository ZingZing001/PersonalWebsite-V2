// The recorder's time axis: Aug 2024 → Jan 2027. "Now" is the live end.
const START = Date.UTC(2024, 7, 1);
const END = Date.UTC(2027, 0, 1);
const x = (y, m) => ((Date.UTC(y, m - 1, 1) - START) / (END - START)) * 1000;
export const NOW_X = x(2026, 12) - 4;

// Each event is a deep link into the work log. `amp` is the spike height,
// `side` puts the label above or below the trace so close events don't collide.
// Logos are each organisation's own mark (public/logos), shown at badge size.
const LOGO = (name) => `${import.meta.env.BASE_URL}logos/${name}.png`;

export const EVENTS = [
  { id: "iking", org: "Iking Tech", logo: LOGO("iking"), date: "2024-11", label: "Intern, Iking Tech", x: x(2024, 11), amp: 22, side: "down" },
  { id: "uoa", org: "University of Auckland", logo: LOGO("uoa"), date: "2024-12", label: "Teaching assistant, UoA", x: x(2024, 12), amp: 18, side: "up" },
  { id: "eroad-intern", org: "EROAD", logo: LOGO("eroad"), date: "2025-11", label: "AI intern, EROAD", x: x(2025, 11), amp: 38, side: "up" },
  { id: "eroad-tax", org: "EROAD", logo: LOGO("eroad"), date: "2026-02", label: "Graduate engineer, Tax", x: x(2026, 2), amp: 46, side: "down" },
  { id: "auss", org: "Auckland University Strength Society", logo: LOGO("auss"), date: "2026-02", label: "Product Owner, AUSS", x: x(2026, 3), amp: 24, side: "up" },
  { id: "eroad-crash", org: "EROAD", logo: LOGO("eroad"), date: "2026-09", label: "Crash detection", x: x(2026, 9), amp: 70, side: "down", live: true },
];
