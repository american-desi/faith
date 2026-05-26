// Public-data seed: a handful of real Archdiocese of New York parishes.
// Mass / confession times are illustrative for the prototype, NOT live data.
// Phase 1+: replace with real schedules from the AONY directory + on-page scrape.

export type ParishSeed = {
  id: string;
  name: string;
  neighborhood: string;
  /** Walking minutes from a notional Lower-Manhattan demo location. */
  walkMinutes: number;
  languages: string[];
  /** Same-day events relevant to the Now screen — keep small, real-shape. */
  todayEvents: Array<{
    kind: "mass" | "confession" | "tenebrae" | "rosary" | "adoration";
    timeLabel: string; // e.g. "5:30 PM", "7:00 AM"
    locale: string;
    note?: string;
  }>;
};

export const NYC_PARISHES: ParishSeed[] = [
  {
    id: "st-brigid-emeric",
    name: "St. Brigid–St. Emeric",
    neighborhood: "East Village",
    walkMinutes: 4,
    languages: ["en", "es"],
    todayEvents: [
      { kind: "mass", timeLabel: "5:30 PM", locale: "en", note: "Vigil" },
      { kind: "confession", timeLabel: "4:30–5:15 PM", locale: "en" },
    ],
  },
  {
    id: "old-st-patricks",
    name: "Basilica of St. Patrick's Old Cathedral",
    neighborhood: "Nolita",
    walkMinutes: 11,
    languages: ["en", "es", "it"],
    todayEvents: [
      { kind: "mass", timeLabel: "5:30 PM", locale: "en", note: "Vigil" },
      { kind: "mass", timeLabel: "7:00 PM", locale: "es" },
    ],
  },
  {
    id: "st-joseph-greenwich",
    name: "St. Joseph's in Greenwich Village",
    neighborhood: "West Village",
    walkMinutes: 15,
    languages: ["en"],
    todayEvents: [{ kind: "mass", timeLabel: "5:30 PM", locale: "en", note: "Vigil" }],
  },
  {
    id: "ol-guadalupe-st-bernard",
    name: "Our Lady of Guadalupe at St. Bernard",
    neighborhood: "Chelsea",
    walkMinutes: 22,
    languages: ["en", "es"],
    todayEvents: [
      { kind: "mass", timeLabel: "7:00 PM", locale: "es", note: "Misa de vigilia" },
      { kind: "confession", timeLabel: "6:00–6:45 PM", locale: "es" },
    ],
  },
  {
    id: "st-patricks-cathedral",
    name: "St. Patrick's Cathedral",
    neighborhood: "Midtown",
    walkMinutes: 38,
    languages: ["en", "es"],
    todayEvents: [
      { kind: "mass", timeLabel: "5:30 PM", locale: "en", note: "Vigil" },
      { kind: "confession", timeLabel: "All day until 5:15 PM", locale: "en" },
    ],
  },
];
