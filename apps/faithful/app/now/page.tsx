import Link from "next/link";
import { liturgicalDay, todayInZone, type LiturgicalDay } from "@lumen/liturgy";
import { NYC_PARISHES } from "./_data/parishes.ts";
import { DEMO_SCENARIOS, findScenario } from "./_data/scenarios.ts";
import { computePrompts, type Prompt } from "./_lib/contextual.ts";
import { DemoChip } from "./_components/DemoChip.tsx";

const ZONE = "America/New_York"; // Phase 1 prototype is NYC-anchored

type SearchParams = Promise<{ demo?: string; locale?: string }>;

export default async function NowPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const scenario = findScenario(params.demo);
  const locale = params.locale === "es" ? "es" : "en";

  const now = scenario ? new Date(scenario.at) : new Date();
  const day = todayInZone(ZONE, now);
  const tomorrow = liturgicalDay(addDaysUTC(toUTCMidnightFromZone(now, ZONE), 1));

  const prompts = computePrompts({ now, zone: ZONE, day, tomorrow, parishes: NYC_PARISHES });
  const greeting = greetingForHour(hourInZone(now, ZONE), locale);
  const dateLine = formatDate(now, ZONE, locale);

  return (
    <main className="mx-auto max-w-2xl px-6 pt-10 pb-24 sm:px-8 sm:pt-16">
      {/* Top chrome — almost invisible */}
      <header
        data-chrome
        className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[var(--muted)]"
      >
        <span className="opacity-70">{t("nav.now", locale)}</span>
        <div className="flex items-center gap-3">
          <Link
            href={{ pathname: "/now", query: { ...(scenario ? { demo: scenario.id } : {}), locale: locale === "en" ? "es" : "en" } }}
            className="opacity-70 transition-opacity hover:opacity-100"
          >
            {locale === "en" ? "Español" : "English"}
          </Link>
        </div>
      </header>

      {/* Reverent hero */}
      <section className="mt-12 sm:mt-16 lumen-rise">
        <p className="text-sm tracking-wide text-[var(--muted)]">{dateLine}</p>
        <h1
          data-reverent
          className="mt-4 text-3xl font-medium leading-[1.15] text-[var(--fg)] sm:text-[2.6rem] sm:leading-[1.1]"
        >
          {day.title}
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          <LiturgicalDot color={day.color} />
          <span className="ml-2">
            {seasonNameFor(day.season, locale)} · cycle {day.cycle.sunday}/{day.cycle.weekday}
          </span>
        </p>
        <p className="mt-10 font-display text-xl text-[var(--muted)] sm:text-2xl">{greeting}.</p>
      </section>

      {/* Three prompts */}
      <section className="mt-12 space-y-px">
        {prompts.map((p, i) => (
          <PromptCard key={p.kind + i} prompt={p} index={i} />
        ))}
      </section>

      {/* Foot — talk to a person + demo time */}
      <footer className="mt-20 border-t border-[var(--rule)] pt-8 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="#talk"
            data-chrome
            className="text-[var(--fg)] underline decoration-[var(--color-brass-500)] decoration-2 underline-offset-4 transition-opacity hover:opacity-80"
          >
            {locale === "es" ? "Hablar con una persona" : "Talk to a person"}
          </Link>
          <DemoChip scenarios={DEMO_SCENARIOS} active={scenario?.id ?? null} locale={locale} />
        </div>
        <p className="mt-8 text-xs text-[var(--muted)] opacity-70">
          {locale === "es"
            ? "Datos de parroquias: Arquidiócesis de Nueva York (fuente pública). Horarios ilustrativos en el prototipo."
            : "Parish data: Archdiocese of New York (public source). Schedules illustrative in the prototype."}
        </p>
      </footer>
    </main>
  );
}

// ─── Subcomponents ──────────────────────────────────────────────────────────

function LiturgicalDot({ color }: { color: LiturgicalDay["color"] }) {
  const css = COLOR_CSS[color];
  return (
    <span
      aria-hidden
      className="inline-block h-2.5 w-2.5 translate-y-[1px] rounded-full ring-1 ring-black/10"
      style={{ background: css }}
    />
  );
}

function PromptCard({ prompt, index }: { prompt: Prompt; index: number }) {
  const riseClass = ["lumen-rise lumen-rise-delayed-1", "lumen-rise lumen-rise-delayed-2", "lumen-rise lumen-rise-delayed-3"][index];
  return (
    <article
      className={`group border-t border-[var(--rule)] py-8 transition-colors hover:bg-[var(--color-parchment-100)]/40 ${riseClass ?? ""}`}
    >
      <h2 className="text-balance text-xl font-medium text-[var(--fg)] sm:text-2xl">
        {prompt.headline}
      </h2>
      <p className="mt-3 text-[var(--muted)]">{prompt.subline}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm" data-chrome>
        <button
          type="button"
          className="rounded-full bg-[var(--color-sanctuary-700)] px-5 py-2.5 font-medium text-[var(--color-parchment-50)] shadow-sm transition-all duration-300 ease-[var(--ease-bell)] hover:bg-[var(--color-sanctuary-800)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brass-500)] focus:ring-offset-2 focus:ring-offset-[var(--bg)]"
        >
          {prompt.cta}
        </button>
        {prompt.ctaSecondary && (
          <button
            type="button"
            className="text-[var(--fg)] underline underline-offset-4 decoration-[var(--rule)] transition-colors hover:decoration-[var(--color-brass-500)]"
          >
            {prompt.ctaSecondary}
          </button>
        )}
        {prompt.sourceNote && (
          <span className="ml-auto text-xs italic text-[var(--muted)] opacity-80">
            {prompt.sourceNote}
          </span>
        )}
      </div>
    </article>
  );
}

// ─── Date / locale helpers (server-side) ────────────────────────────────────

const COLOR_CSS: Record<LiturgicalDay["color"], string> = {
  green: "var(--color-liturgical-green)",
  violet: "var(--color-liturgical-violet)",
  white: "var(--color-liturgical-white)",
  red: "var(--color-liturgical-red)",
  rose: "var(--color-liturgical-rose)",
  black: "var(--color-liturgical-black)",
  gold: "var(--color-liturgical-gold)",
};

function hourInZone(d: Date, zone: string): number {
  return parseInt(
    new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hour12: false }).format(d),
    10
  );
}

function toUTCMidnightFromZone(d: Date, zone: string): Date {
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  const [y, m, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, day!));
}

function addDaysUTC(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 86_400_000);
}

function greetingForHour(hour: number, locale: "en" | "es"): string {
  const en = {
    morning: "Good morning",
    afternoon: "Good afternoon",
    evening: "Good evening",
    night: "Peace tonight",
  };
  const es = {
    morning: "Buenos días",
    afternoon: "Buenas tardes",
    evening: "Buenas tardes",
    night: "Paz esta noche",
  };
  const t = locale === "es" ? es : en;
  if (hour < 5) return t.night;
  if (hour < 12) return t.morning;
  if (hour < 17) return t.afternoon;
  if (hour < 21) return t.evening;
  return t.night;
}

function formatDate(d: Date, zone: string, locale: "en" | "es"): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    timeZone: zone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function t(_key: string, locale: "en" | "es"): string {
  // Phase-1 inline dictionary — replace with @lumen/i18n + next-intl in Pass 4.
  const dict: Record<string, { en: string; es: string }> = {
    "nav.now": { en: "Now", es: "Ahora" },
  };
  return dict[_key]?.[locale] ?? _key;
}

function seasonNameFor(season: LiturgicalDay["season"], locale: "en" | "es"): string {
  const en: Record<LiturgicalDay["season"], string> = {
    advent: "Advent",
    christmas: "Christmas",
    ordinary_time: "Ordinary Time",
    lent: "Lent",
    triduum: "Sacred Paschal Triduum",
    easter: "Easter",
  };
  const es: Record<LiturgicalDay["season"], string> = {
    advent: "Adviento",
    christmas: "Navidad",
    ordinary_time: "Tiempo Ordinario",
    lent: "Cuaresma",
    triduum: "Triduo Pascual",
    easter: "Pascua",
  };
  return (locale === "es" ? es : en)[season];
}
