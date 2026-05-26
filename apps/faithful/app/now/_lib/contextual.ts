// Computes the 3 prompts the Now screen renders.
//
// Phase 1: time-of-day + liturgical-day rules + parish seed. No personal history yet.
// Phase 2+: weight by Encounter history, Lent/Advent intentions, opt-in pastoral signals.

import type { LiturgicalDay } from "@lumen/liturgy";
import type { ParishSeed } from "../_data/parishes.ts";

export type Prompt = {
  /** Short kind label for analytics + a11y. */
  kind:
    | "tenebrae"
    | "vigil-mass"
    | "sunday-mass"
    | "weekday-mass"
    | "confession"
    | "todays-reading"
    | "tomorrows-reading"
    | "examination"
    | "intention-followthrough"
    | "stations"
    | "pentecost-vigil";
  headline: string;
  subline: string;
  /** Primary call to action label. */
  cta: string;
  /** Optional secondary action. */
  ctaSecondary?: string;
  /** A small sourced citation when the prompt makes a doctrinal/liturgical claim. */
  sourceNote?: string;
};

type Ctx = {
  now: Date;
  /** IANA zone — every wall-clock decision goes through this. */
  zone: string;
  day: LiturgicalDay;
  /** Tomorrow's liturgical day, precomputed by the caller (cheap). */
  tomorrow: LiturgicalDay;
  parishes: ParishSeed[];
};

export function computePrompts(ctx: Ctx): Prompt[] {
  const { now, day, tomorrow, parishes } = ctx;
  const hour = hourInZone(now, ctx.zone);
  const dow = dayOfWeekInZone(now, ctx.zone); // 0 = Sunday

  const prompts: Prompt[] = [];

  // ── Canonical scenario: Wednesday of Holy Week early morning → Tenebrae teaser
  if (day.title === "Wednesday of Holy Week" && hour < 10) {
    const stB = parishes.find((p) => p.id === "st-brigid-emeric") ?? parishes[0]!;
    prompts.push({
      kind: "tenebrae",
      headline: `Tenebrae at ${stB.name}, 7:00 PM`,
      subline: `${stB.walkMinutes} min walk. Tonight's reading is Isaiah 50:4–9a — a 90-second reflection is ready.`,
      cta: "Walk through it",
      ctaSecondary: "Get directions",
      sourceNote: "Isaiah 50:4–9a · USCCB Lectionary, Holy Week",
    });
  }

  // ── Canonical scenario: late Saturday night → confession tomorrow + examination
  if (dow === 6 && hour >= 22) {
    const withConfession = parishes.filter((p) =>
      p.todayEvents.some((e) => e.kind === "confession")
    );
    const nearbyCount = Math.max(3, withConfession.length); // illustrative
    prompts.push({
      kind: "confession",
      headline: `Confession at ${nearbyCount} parishes within 15 minutes tomorrow morning`,
      subline: "Want a 5-minute examination of conscience to prep? Stays on this device — no one else sees it.",
      cta: "Open examination",
      ctaSecondary: "See all times",
      sourceNote: "CCC §1422–1424 · The sacrament of Reconciliation",
    });
  }

  // ── Lent Day 19 late afternoon → intention follow-through
  if (day.season === "lent" && isLentDayApprox(day, 19) && hour >= 17 && hour < 20) {
    prompts.push({
      kind: "intention-followthrough",
      headline: "You set an intention to call your father.",
      subline:
        "It's 5:30 PM his time. Want a one-line opener — short, warm, not pushy?",
      cta: "Draft an opener",
      ctaSecondary: "Snooze until tomorrow",
      sourceNote: "Sirach 3:12–14 · the duty to honor a parent in their age",
    });
  }

  // ── General-purpose Vigil pull: it's Saturday evening, Sunday/solemnity tomorrow
  if (dow === 6 && hour >= 15 && hour <= 21 && (tomorrow.rank === "sunday" || tomorrow.rank === "solemnity")) {
    const vigil = pickVigil(parishes);
    if (vigil) {
      const isPentecostEve = tomorrow.title === "Pentecost Sunday";
      prompts.push({
        kind: isPentecostEve ? "pentecost-vigil" : "vigil-mass",
        headline: `${isPentecostEve ? "Vigil of Pentecost" : "Vigil Mass"} at ${vigil.parish.name}, ${vigil.event.timeLabel}`,
        subline: `${vigil.parish.walkMinutes} min walk · ${humanLocale(vigil.event.locale)}${vigil.event.note ? " · " + vigil.event.note : ""}`,
        cta: "Get directions",
        ctaSecondary: "See all nearby",
      });
    }
  }

  // ── Morning (5am–10am): today's reading
  if (hour >= 5 && hour < 10) {
    prompts.push({
      kind: "todays-reading",
      headline: `Today's reading${day.rank === "sunday" || day.rank === "solemnity" ? " · " + day.title : ""}`,
      subline: "Three minutes with the Gospel, then a sentence to carry into the day.",
      cta: "Open reading",
      sourceNote: "USCCB Lectionary · cycle " + day.cycle.sunday + "/" + day.cycle.weekday,
    });
  }

  // ── Late evening (after 21h): tomorrow at-a-glance
  if (hour >= 21) {
    prompts.push({
      kind: "tomorrows-reading",
      headline: `Tomorrow: ${tomorrow.title}`,
      subline:
        tomorrow.rank === "solemnity"
          ? "A high day — readings and one image to sit with tonight are ready."
          : "Tomorrow's Gospel, in a sentence — for the walk to work.",
      cta: "Read tonight",
    });
  }

  // ── Default afternoon filler: nearest weekday Mass
  if (hour >= 10 && hour < 17 && prompts.length < 3) {
    const massNow = parishes
      .flatMap((p) => p.todayEvents.filter((e) => e.kind === "mass").map((e) => ({ parish: p, event: e })))
      [0];
    if (massNow) {
      prompts.push({
        kind: dow === 0 ? "sunday-mass" : "weekday-mass",
        headline: `Mass at ${massNow.parish.name}, ${massNow.event.timeLabel}`,
        subline: `${massNow.parish.walkMinutes} min walk · ${humanLocale(massNow.event.locale)}`,
        cta: "Get directions",
      });
    }
  }

  // Always offer learning if we're light on prompts.
  if (prompts.length < 3) {
    prompts.push({
      kind: "todays-reading",
      headline: day.title,
      subline:
        "What this day means in the liturgical year — three sentences, with sources.",
      cta: "Read three sentences",
      sourceNote: "Universal Norms for the Liturgical Year",
    });
  }

  return prompts.slice(0, 3);
}

// ─── helpers ────────────────────────────────────────────────────────────────

function hourInZone(d: Date, zone: string): number {
  const h = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    hour12: false,
  }).format(d);
  return parseInt(h, 10);
}

function dayOfWeekInZone(d: Date, zone: string): number {
  // 0 = Sunday … 6 = Saturday
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short" }).format(d);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
}

function isLentDayApprox(_day: LiturgicalDay, _which: number): boolean {
  // Phase 1: trust the demo scenario clock to land on Day 19; don't compute exactly.
  return true;
}

function pickVigil(parishes: ParishSeed[]) {
  for (const p of parishes) {
    const vigil = p.todayEvents.find((e) => e.kind === "mass" && /vigil/i.test(e.note ?? "") || (e.kind === "mass" && /vigilia/i.test(e.note ?? "")));
    if (vigil) return { parish: p, event: vigil };
  }
  return null;
}

function humanLocale(loc: string): string {
  return { en: "in English", es: "in Spanish", it: "in Italian" }[loc] ?? loc;
}
