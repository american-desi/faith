# LUMEN

> *Lumen Gentium* — light of the nations.

The operating system for the global Catholic Church. A three-layer platform sharing one data model:

- **`apps/faithful`** — consumer (parishioners, lapsed, seekers, the curious)
- **`apps/parish`** — priest + staff co-pilot
- **`apps/diocese`** — bishop + chancery dashboard
- **`apps/api`** — Hono on Cloudflare Workers

Source of truth for product and engineering decisions: [`docs/MASTER_PROMPT.md`](./docs/MASTER_PROMPT.md). Read it before any non-trivial change.

Founding principles (non-negotiable): [`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md).
AI guardrails (code-level, not policy): [`docs/AI_GUARDRAILS.md`](./docs/AI_GUARDRAILS.md).

## Quick start

```bash
pnpm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY when ready
pnpm dev:faithful            # http://localhost:3000
```

## Layout

```
apps/{faithful,parish,diocese,api}
packages/{ui,liturgy,catechism-rag,charity-graph,vitality,i18n,schema,auth}
infra/cloudflare
docs/
```

## Status

Phase 1, in progress. The Faithful **Now** screen is the lighthouse demo — start there.
