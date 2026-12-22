# Spec: Freeze Frontier AI letters

Status: v1 scaffold, December 19, 2026. Owner: Giovanna Fernandes.

## Goal

Make it take five minutes for any US resident to write, in their own name, to every official who can act on frontier AI, asking for the same three things:

1. An immediate legal freeze on frontier AI development at American labs.
2. A complete ban on recursive self-improvement.
3. Caps on data center capacity.

Every letter also asks for US coordination with China and other AI-developing countries on a verifiable agreement.

## Users and flow

1. The user enters full name, street, town, state, ZIP, email.
2. The app geocodes the address (US Census geocoder, free) to coordinates and districts.
3. The app finds recipients and checks for data center sites within 10 miles.
4. The browser composes one letter per recipient from pre-written paragraph variants.
5. Delivery:
   - Recipient publishes an email: "Open in mail" opens the user's mail app with recipient, subject and body filled. The user presses send.
   - Otherwise: a print view with one letter per page (sender block, date, recipient address, letter, signature space). The user signs and mails. A web form link is shown when one exists.
6. The user can open public sign-on statements and sign them themselves.

## Acceptance criteria

- WHEN a valid US address is entered THE SYSTEM SHALL list both US senators, the House member for the district, the governor, the state legislators for the upper and lower districts, the mayor when the town is in the snapshot, the three AI Safety and Innovation Caucus co-chairs, the President, the Secretaries of State and Commerce, the UN Secretary-General and the OECD Secretary-General.
- WHEN a recipient has a public email THE SYSTEM SHALL offer "Open in mail"; otherwise it SHALL include the recipient in the print view with a postal address.
- Every letter SHALL contain the three demands and the international coordination paragraph.
- WHEN at least one data center site is within 10 miles THE SYSTEM SHALL add the local-impact paragraph; otherwise it SHALL NOT.
- Each printed letter SHALL fit on one US Letter page.
- Printed letters SHALL be grouped in priority order (Congress, state, local, caucus, White House and cabinet, international), each selectable, all selected by default.
- THE SYSTEM SHALL show the stamp count and postage cost per group and for the selection (Forever stamp for US addresses, Global Forever stamp abroad), and SHALL print only the selected letters.
- The server SHALL NOT receive the sender's name or email, and SHALL NOT log the address.
- WHEN the address does not match THE SYSTEM SHALL say so and ask the user to check it; WHEN the geocoder is down it SHALL say the service is not responding.
- THE SYSTEM SHALL NOT send, submit or sign anything on the user's behalf.

## Data sources (all free)

| Data | Source | Notes |
|---|---|---|
| Congress | unitedstates/congress-legislators | DC office address, web contact form. Congress has no public member emails. |
| Governors, state legislators, big-city mayors | openstates/people | 7,300 of 7,424 legislators have email (Dec 2026 build). About 300 current mayors. |
| Districts | US Census geocoder | Layer names carry the Congress number and year; parser matches by suffix. |
| Data centers | ringmast4r/global-data-center-map | About 3,000 existing US sites with city-level coordinates. |
| Planned data centers | Georgeingebretsen/datacenter-opposition-tracker (CC BY 4.0) | 567 proposed or approved projects that met local opposition (Dec 2026 build), at jurisdiction-level coordinates. Projects without opposition are missing. |
| Local officials | Cicero (paid, behind flag) | Free trial: 1,000 credits, one per lookup. |

## Postage

Prices live in `src/modules/delivery/core/postage.ts` with the date they were checked: Forever stamp $0.82 (USPS, from July 12, 2026), Global Forever $1.75 (USPS store). Update them when USPS changes rates.

## Open items

1. **Planned data centers.** Planned sites come from the Data Center Opposition Tracker, so only contested projects are included. FracTracker's tracker (permitted and proposed, free for non-commercial use with credit) would widen coverage but has no download the build machine can reach. PNNL's projected sites are modelled, not real projects, so they are not used.
2. **Cicero adapter is unverified.** The base URL and response fields follow public docs; check them with the first trial key and record the result here.
3. **Congressional districts after January 3, 2027.** The Census layer is already the 120th Congress map. Until the new Congress is seated, members in states that redistricted may not match. Rebuild data after January 3.
4. **More international recipients.** G7 and G20 presidencies and AI safety institutes network were left out because no verified postal channel was found. Verify before adding.
5. **Congress delivery.** House CWC and Senate SCWC require vendor approval. Until then, printed letters plus the office web form.
6. **LLM personalisation** (`llm_letter_personalization`, not built). Needs an agent design note and a lethal-trifecta check before any code: it would read the user's address (private data) and produce outbound text.
7. **Funding.** Cicero credits and hosting after launch; a fundraiser is planned.

## Out of scope for v1

User accounts, storing any user data, sending email from the server, non-US users.

## Follow-up letter (second wave)

Behind `FEATURE_FOLLOW_UP_LETTER` (on unless set to `false`). The writer offers "First letter" or "Follow-up letter". The follow-up lists specific steps for each kind of office and always restates that the freeze and the ban on recursive self-improvement still stand. Sources for the steps, read December 19, 2026:

- Chip Security Act (H.R. 3447): https://www.cbo.gov/publication/62310
- AI Whistleblower Protection Act: https://www.coons.senate.gov/news/press-releases/senators-coons-grassley-introduce-ai-whistleblower-protection-act
- California SB 53: https://fpf.org/blog/californias-sb-53-the-first-frontier-ai-law-explained/
- New York RAISE Act: https://www.wiley.law/alert-New-York-Finalizes-RAISE-Act-for-Frontier-AI-Models-Law-Takes-Effect-January-1-2027
- International verification (IAEA-style inspections): https://www.rand.org/pubs/working_papers/WRA4077-1.html

## Why this matters (explainer)

Behind `FEATURE_WHY_THIS_MATTERS` (on unless set to `false`). Six short questions above the form, each with linked sources, read December 21, 2026. The draft and review notes live in the "Why this matters" doc; update both together.
