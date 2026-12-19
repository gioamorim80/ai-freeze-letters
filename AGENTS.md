# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Kiro) and humans working in this repo.

## What this is

A free web app that writes letters, in the user's own name, to every official who can act on frontier AI risk. Every letter makes the same three demands:

1. An immediate legal freeze on frontier AI development at American labs.
2. A complete ban on recursive self-improvement.
3. Caps on data center capacity.

Every letter also asks for US coordination with China and other countries. Users within 10 miles of a data center get a local-impact paragraph. Spec: `docs/spec.md`. Architecture decision: `docs/adr/0001-modular-monolith.md`.

## Commands

```bash
npm install
GEO_FAKE=true npm run dev     # offline: every address resolves to Trenton, NJ
npm run dev                   # real Census geocoder (needs internet)
npm run check                 # tsc + eslint + module boundaries + tests. Must pass before a PR.
npm test                      # vitest only
npm run boundaries            # dependency-cruiser module rules only
npm run data                  # rebuild data snapshots (see "Data" below)
```

## Architecture rules (enforced by `npm run boundaries`)

Modular monolith, one Next.js app. Modules live in `src/modules/<name>/` and are named by capability:

| Module | Owns | Public entry |
|---|---|---|
| `geo` | address to coordinates and districts | `locate()` |
| `officials-directory` | `data/` snapshots, curated lists, Cicero adapter | `findRecipients()` |
| `datacenters` | `data/us-sites.json` | `nearbySites()` |
| `letters` | paragraph variants, composition (pure, runs in browser) | `composeLetter()`, `letterAsText()` |
| `delivery` | channel choice, mailto links | `channelFor()`, `mailtoHref()` |
| `petitions` | sign-on statements | `listStatements()` |

- Import another module only through `@/modules/<name>` (its `index.ts`). Never import its `core/`, `adapters/` or `data/`.
- `src/app/` is wiring only: no business logic.
- `src/shared/` is technical only (logging, flags, resilient fetch). It imports no module.
- External services sit behind an interface with a fake: `Geocoder` (census, fake), `LocalOfficialsSource` (cicero).
- Every external call goes through `resilientFetch` (timeout, bounded retries with backoff and jitter) and has a degraded result.
- Logs go through `log(module, ...)`. Never log a user's name, address or email.

## Product rules

- Never send anything for the user. Email opens in their own mail app; print letters are signed and mailed by them; petitions are signed by them. No auto-submission of forms, no CWC/SCWC submission without vendor approval.
- The sender's name and email stay in the browser. Only the street address goes to the server, and only to geocode it.
- Every `DEMANDS` variant in `src/modules/letters/core/paragraphs.ts` must name all three demands. A test enforces this.
- No statistics in letter text unless the source is cited in `docs/spec.md`.
- Letters are written the way a person writes: plain, no hype, em-dashes sparingly.

## Branch and merge rules (enforced)

- `main` only changes through pull requests. Direct pushes, force pushes and branch deletion are blocked by GitHub rulesets.
- A PR merges only when the `check` workflow passes and the code owner (@gioamorim80, see `.github/CODEOWNERS`) has approved it.
- Agents never merge. `.claude/hooks/guard-main.mjs` blocks `gh pr merge`, merges through the API, pushes to `main` and force pushes. Open the PR and ask the owner.

## Change rules

- One logical change per PR. Reproduce a bug with a failing test before fixing it.
- Tests cover the branch you changed and its mirror case.
- Docstrings on every function and class; comments explain why, not what.
- New features that make sense to switch on or off go behind a flag in `src/shared/index.ts` with a name that describes the behaviour. Fixes ship without a flag.
- Secrets only in `.env.local` (see `.env.example`). Never commit keys. An exposed key gets rotated, not just deleted.
- PR description format, nothing more:
  - **Summary**: two sentences.
  - **Changes**: one bullet per commit.
  - **Risks**: at most two.
  - **Checks**: one line (e.g. `npm run check` passed; NJ address run).

## Data

Snapshots in `src/modules/officials-directory/data/` and `src/modules/datacenters/data/` are generated, not hand-edited. To rebuild:

```bash
mkdir -p raw && cd raw
curl -sO https://raw.githubusercontent.com/unitedstates/congress-legislators/main/legislators-current.yaml
git clone --depth 1 --filter=blob:none --sparse https://github.com/openstates/people openstates-people
(cd openstates-people && git sparse-checkout set data)
git clone --depth 1 https://github.com/ringmast4r/global-data-center-map dcmap
git clone --depth 1 https://github.com/Georgeingebretsen/datacenter-opposition-tracker dc-opposition
cd .. && pip install pyyaml && npm run data
```

`.github/workflows/refresh-data.yml` runs this rebuild monthly (or on demand from the Actions tab) and opens a PR when the data changed; it never merges. For it to open PRs, the repo setting "Allow GitHub Actions to create and approve pull requests" (Settings → Actions → General) must be on.

`raw/` is git-ignored. Planned data center sites come from the opposition tracker's `site/data/fights.json` (CC BY 4.0, credit in README). Curated recipients (executive branch, international, caucus) are in `src/modules/officials-directory/core/curated.ts` and are reviewed by hand.
