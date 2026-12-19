# Forking for another country

This app is built so a team in another country can reuse most of it and swap only what is local. This guide says what stays, what changes, and walks through Brazil as an example.

## What stays as it is

- **Module boundaries.** Six modules in `src/modules/` (`geo`, `officials-directory`, `datacenters`, `letters`, `delivery`, `petitions`) talk only through their `index.ts`. `npm run boundaries` enforces this. Keep the same public functions and you can swap everything behind them.
- **Delivery.** Emails open in the user's own mail app through a `mailto:` link; offices without email get a one-page printed letter. Nothing is sent from the server, and the user's name and email never leave the browser.
- **Print view and postage selection.** Letters are grouped by priority, each with a checkbox and a stamp cost.
- **Tests and CI.** `npm run check` runs types, lint, module boundaries and tests. Keep it green.
- **Branch rules.** Set up the same two rulesets on your fork's `main`: pull requests only with a passing `check`, and code owner approval. See AGENTS.md.

## What each module needs for a new country

| Module | Swap | Keep |
|---|---|---|
| `geo` | A new adapter behind the `Geocoder` interface that turns an address or postal code into a location and the districts or state that decide representation. | `locate()` and the `Location` shape (rename fields if they do not fit, then update the callers). |
| `officials-directory` | Data sources and `scripts/build_data.py`; `select.ts` rules for who represents an address; curated national and international recipients. | `findRecipients()` and the `Recipient` type. |
| `letters` | Translate every paragraph variant in `core/paragraphs.ts`. Every `DEMANDS` variant must still name all three demands: an immediate freeze on frontier AI development, a complete ban on recursive self-improvement, and caps on data center capacity. The test in `letters/tests` checks for them; translate its keywords too. | Composition, variation and signature logic. |
| `delivery` | Stamp prices and the "abroad" rule in `core/postage.ts`, with the date and source of each price. | Channel choice, mailto, grouping. |
| `datacenters` | A dataset of sites for your country, or leave it empty: the local paragraph is then never added. | `nearbySites()`. |
| `petitions` | Sign-on statements that fit your country. The FLI Statement on Superintelligence is international and can stay. | The rule that users sign themselves. |

## Worked example: Brazil

Status: the sources below were found on official or well-known sites on 2026-12-19, but their field-level details (for example, whether an email field is present) were **not verified**. Check each one before building on it.

**Address lookup.** A Brazilian address starts from its CEP (postal code). ViaCEP is a free CEP lookup service at [viacep.com.br](https://viacep.com.br/) that returns the street, city and state. Unverified here: rate limits and exact fields. Write a `viacepGeocoder` adapter that returns the state (UF) and municipality.

**Who represents an address.** Federal deputies are elected statewide by proportional vote, not by district. So one user writes to every federal deputy of their state (São Paulo has 70) and to its three senators. Consider letting users pick a subset, or sorting deputies by party or committee, since 70 letters is a lot.

**Federal deputies.** The Câmara dos Deputados publishes open data: [portal](https://dadosabertos.camara.leg.br/) and the [CamaraDosDeputados/dados-abertos](https://github.com/CamaraDosDeputados/dados-abertos) repository on GitHub. Unverified here: the deputies endpoint's state filter and email field.

**Senators.** The Senado Federal publishes a list of senators in office: [senadores em exercício](https://www12.senado.leg.br/dados-abertos/legislativo/parlamentares/senadores-em-exercicio). Unverified here: email and office address fields.

**State deputies and governors.** Each of the 26 state assemblies and the Federal District's Câmara Legislativa publishes its own members; there is no single national source that this guide could confirm. Open States, which this app uses for US state legislators, does not cover Brazil. Governors (27) can be a curated list in `curated.ts`, addressed by title.

**Letters.** Translate `paragraphs.ts` into Portuguese, keeping the three demands in every `DEMANDS` variant and the coordination paragraph. Have a native speaker review the tone; a letter to a deputado reads more formally than one to a US representative.

**Postage.** Correios lists national letter prices on its [tariffs page](https://www.correios.com.br/enviar/correspondencia/tarifas). Unverified here: the current price of a simple national letter. Put it in `postage.ts` with the date you checked it.

**International recipients.** The UN and OECD entries stay. From Brazil both need international postage, so set `abroad: true` on both.

## Getting started

```bash
git clone https://github.com/<you>/<your-fork>
cd <your-fork>
npm install
GEO_FAKE=true npm run dev
```

Then swap one module at a time, keeping `npm run check` green after each change. Open a pull request per module so each change is easy to review.
