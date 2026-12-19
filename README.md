# Freeze Frontier AI: letters to everyone who can act

A free web app that writes letters, in your own name, to your members of Congress, governor, state legislators and mayor, plus the AI safety caucus, the White House and cabinet, and international bodies. Every letter asks for:

1. An immediate legal freeze on frontier AI development at American labs.
2. A complete ban on recursive self-improvement.
3. Caps on data center capacity.

Emails open in your own mail app, ready to send. Offices without a public email get a one-page printed letter to sign and mail. Nothing is sent for you, and your name and email never leave your browser.

## Run it

```bash
npm install
GEO_FAKE=true npm run dev   # offline demo, every address resolves to Trenton, NJ
npm run dev                 # real address lookup
```

Open http://localhost:3000.

## Contribute

Read [AGENTS.md](AGENTS.md) first (it applies to people and AI agents alike), then [docs/spec.md](docs/spec.md) for what's built and the open items. `npm run check` must pass before a pull request.

Adapting this to another country? See [docs/FORKING.md](docs/FORKING.md).

## Data credits

[congress-legislators](https://github.com/unitedstates/congress-legislators), [Open States](https://github.com/openstates/people), [US Census Geocoder](https://geocoding.geo.census.gov/), [Global Data Center Map](https://github.com/ringmast4r/global-data-center-map), [Data Center Opposition Tracker](https://github.com/Georgeingebretsen/datacenter-opposition-tracker) by Cam Acosta and George Ingebretsen (data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); we keep only local, named projects that are still going ahead).
