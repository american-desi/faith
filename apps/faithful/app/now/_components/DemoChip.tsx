"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import type { DemoScenario } from "../_data/scenarios.ts";

type Props = {
  scenarios: DemoScenario[];
  active: string | null;
  locale: "en" | "es";
};

export function DemoChip({ scenarios, active, locale }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  function apply(id: string | null) {
    const params = new URLSearchParams(sp?.toString());
    if (id) params.set("demo", id);
    else params.delete("demo");
    startTransition(() => {
      router.replace(`/now${params.toString() ? "?" + params.toString() : ""}`);
      setOpen(false);
    });
  }

  const activeScenario = scenarios.find((s) => s.id === active);

  return (
    <div className="relative ml-auto" data-chrome>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={[
          "rounded-full border px-3 py-1.5 text-xs tracking-wide transition-colors",
          activeScenario
            ? "border-[var(--color-brass-500)] bg-[var(--color-brass-300)]/30 text-[var(--fg)]"
            : "border-[var(--rule)] text-[var(--muted)] hover:text-[var(--fg)]",
        ].join(" ")}
        aria-expanded={open}
      >
        {activeScenario
          ? `${activeScenario.label}`
          : locale === "es"
          ? "Tiempo de demostración"
          : "Demo time"}
      </button>
      {open && (
        <div
          role="dialog"
          className="absolute bottom-full right-0 z-10 mb-2 w-80 max-w-[88vw] rounded-2xl border border-[var(--rule)] bg-[var(--bg)] p-2 shadow-xl"
        >
          <p className="px-3 pb-2 pt-1 text-[10px] uppercase tracking-widest text-[var(--muted)]">
            {locale === "es" ? "Saltar a un momento" : "Jump to a moment"}
          </p>
          <button
            type="button"
            onClick={() => apply(null)}
            className={[
              "w-full rounded-xl px-3 py-2 text-left text-sm transition-colors",
              !active ? "bg-[var(--color-parchment-200)] text-[var(--fg)]" : "hover:bg-[var(--color-parchment-100)]",
            ].join(" ")}
          >
            {locale === "es" ? "Volver al presente" : "Return to now"}
          </button>
          <hr className="my-1 border-[var(--rule)]" />
          {scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => apply(s.id)}
              className={[
                "block w-full rounded-xl px-3 py-2 text-left text-sm transition-colors",
                active === s.id
                  ? "bg-[var(--color-brass-300)]/30 text-[var(--fg)]"
                  : "hover:bg-[var(--color-parchment-100)]",
              ].join(" ")}
            >
              <span className="block font-medium">{s.label}</span>
              <span className="block text-xs text-[var(--muted)]">{s.caption}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
