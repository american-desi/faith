// Demo scenarios — the canonical moments from MASTER_PROMPT.md §3a.
// Each scenario hard-binds a clock + (optionally) overrides parish data for the verbatim demo.
//
// Usage: visit /now?demo=<id>. Without ?demo, the page uses the real wall clock in America/New_York.

export type DemoScenario = {
  id: string;
  label: string;
  /** ISO timestamp the page should pretend "now" is. */
  at: string;
  /** A short description shown in the chrome chip when active. */
  caption: string;
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "holy-wed-642",
    label: "Wednesday of Holy Week · 6:42 AM",
    at: "2026-04-01T06:42:00-04:00",
    caption: "Tenebrae tonight · reading is Isaiah 50",
  },
  {
    id: "saturday-1155",
    label: "Saturday · 11:55 PM",
    at: "2026-06-13T23:55:00-04:00",
    caption: "Confession at three parishes tomorrow morning",
  },
  {
    id: "lent-day-19",
    label: "Lent · Day 19 · 5:30 PM",
    at: "2026-03-08T17:30:00-05:00",
    caption: "You set an intention to call your father",
  },
  {
    id: "pentecost-vigil",
    label: "Vigil of Pentecost · 7:18 PM",
    at: "2026-05-23T19:18:00-04:00",
    caption: "Vigil Mass starts soon · readings ready",
  },
];

export function findScenario(id: string | undefined | null): DemoScenario | null {
  if (!id) return null;
  return DEMO_SCENARIOS.find((s) => s.id === id) ?? null;
}
