# ADR 0001: Modular monolith, static snapshots, no LLM in v1

Date: 2026-12-19. Status: accepted.

## Context

A small, unfunded team needs to ship a letter-writing tool fast, let volunteers contribute without breaking each other's work, and keep user data off the server.

## Decision

- One Next.js app, organised as modules with enforced boundaries (`geo`, `officials-directory`, `datacenters`, `letters`, `delivery`, `petitions`). dependency-cruiser fails the build on cross-module internal imports.
- Officials and data center data ship as JSON snapshots built from free GitHub-hosted sources, owned by their module. No database in v1.
- Letters are composed in the browser from pre-written paragraph variants chosen by a deterministic hash. No LLM.
- Delivery uses the user's own mail app (mailto) and printed letters. Nothing is sent from the server.

## Consequences

- Zero running cost beyond hosting; no API keys required to run.
- No lethal-trifecta exposure: no model reads private data, and nothing leaves the server.
- Data goes stale; it must be rebuilt (at least after each election and on January 3, 2027).
- Letters vary less than LLM-written ones. Add variants to `paragraphs.ts` to increase variety.
- A database becomes worthwhile only if we add accounts, tracking, or frequent data refresh; the repository interfaces make that a swap of adapters.
