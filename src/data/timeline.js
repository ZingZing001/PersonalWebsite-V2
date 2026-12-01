// The recorder's time axis: Aug 2024 → Jan 2027. "Now" is the live end.
const START = Date.UTC(2024, 7, 1);
const END = Date.UTC(2027, 0, 1);
const x = (y, m) => ((Date.UTC(y, m - 1, 1) - START) / (END - START)) * 1000;
export const NOW_X = x(2026, 12) - 4;

// Each event is a deep link into the work log. `amp` is the spike height,
// `side` puts the label above or below the trace so close events don't collide.
// Logos are each organisation's own mark (public/logos), shown at badge size.
const LOGO = (name) => `${import.meta.env.BASE_URL}logos/${name}.png`;

// Labels read "Occupation, Company". `minor` events are promotions within a
// role: a small blip on the trace that links to the same work-log entry.
export const EVENTS = [
  { id: "iking", org: "Iking Tech", logo: LOGO("iking"), date: "2024-11", label: "Software Engineering Intern, Iking Tech", x: x(2024, 11), amp: 22, side: "down" },
  { id: "uoa", org: "University of Auckland", logo: LOGO("uoa"), date: "2024-12", ended: "Nov 2026", end: x(2026, 11), note: "Step I", label: "Graduate Teaching Assistant, University of Auckland", x: x(2024, 12), amp: 18, side: "up" },
  { id: "uoa", minor: true, org: "University of Auckland", logo: LOGO("uoa"), date: "2025", short: "II", label: "Graduate Teaching Assistant, Step II", x: x(2025, 1), amp: 9 },
  { id: "eroad-intern", org: "EROAD", logo: LOGO("eroad"), date: "2025-11", label: "AI Intern, EROAD", x: x(2025, 11), amp: 38, side: "up" },
  { id: "uoa", minor: true, org: "University of Auckland", logo: LOGO("uoa"), date: "2026", short: "III", label: "Graduate Teaching Assistant, Step III", x: x(2026, 1), amp: 9 },
  { id: "eroad-crash", org: "EROAD", logo: LOGO("eroad"), date: "2026-02", label: "Graduate Software Engineer, EROAD", x: x(2026, 2), amp: 70, side: "down", live: true },
  { id: "auss", org: "Auckland University Strength Society", logo: LOGO("auss"), date: "2026-02", label: "Product Owner, AUSS", x: x(2026, 3), amp: 24, side: "up" },
];

// Unique per event (promotions share their role's id).
export const eventKey = (e) => `${e.id}-${e.date}`;
