# Frontier AI Atlas

A data-driven, static reference atlas for frontier AI engineering and adjacent technology systems. The site uses Vite and vanilla JavaScript modules; there is no backend, API credential, or server-side service.

## Run locally

```sh
npm ci
npm run dev
```

Vite prints a local URL. For a production build and local preview:

```sh
npm run build
npm run preview
```

## Protected deployment

Production runs on Cloudflare Workers Static Assets at `https://atlas.anmho.com/`. Cloudflare Access protects the full hostname with an owner-only allow policy. The Worker configuration disables the workers.dev subdomain and version preview URLs.

Build the protected owner edition with `ATLAS_OWNER_EDITION=1 npm run build`, then publish with `npx wrangler@4 deploy` from an authorized Cloudflare account. The owner build reads `.owner-edition/edition.json`, `career-opportunities.json`, `job-relevance.json`, `company-evaluations.json`, and `home.webp`; keep all five local and out of GitHub Pages or public build artifacts. Keep Cloudflare Access bound to the production hostname and check signed-out requests for an Access login redirect. GitHub Actions builds the public edition only.

## Content architecture

- `src/data/curriculum.js`: 15 learning domains and build milestones.
- `src/data/failures.js`: structured production failure patterns grouped by system domain.
- `src/data/ecosystem.js`: ecosystem layers, public company examples, skill maps, reading references.
- `src/data/diagrams.js`: diagram index and editorial caveats.
- `src/data/calculators.js`: formulas, editable assumptions, and learning roadmap.
- `src/data/learning-resources.js`: skill-linked textbooks, courses, code labs, official docs, research feeds, and frontier lab channels.
- `src/data/visualizations.js`: skill progression, role-to-skill coverage, and company adjacency graphs.
- `src/data/decision-lab.js` and `src/decision-lab.js`: a local-only SPADE decision protocol, professional goal and career tradeoff scoring, evidence checks, and a separate budget gate.
- `src/main.js`: reusable renderers, filtering, search, calculators, local checklist, theme, navigation.
- `src/style.css`: responsive editorial design system.

## Privacy and evidence

Private compensation, equity, employment terms, personal financial assumptions, employer-specific decision context, and confidential team initiatives from the source handoff are excluded from the public build. Calculator inputs are not saved. Theme, checklist, and any decision-lab entries are stored only in this browser's localStorage; nothing is uploaded or synced. Fonts are bundled locally, so the built site makes no third-party network calls at runtime. Outbound requests occur only if a visitor follows a source/company link.

Failure patterns are editorial syntheses and not allegations about specific company incidents. Company skill mappings are editorial. The funding and compensation sections link quantitative observations to their sources. Forecasts and qualitative assessments are labeled. Linked primary sources are intended for verification; implementation documentation can change.

## Funding research

The Funding & exits section reads the two CSV files in `public/data/`. The same files ship as downloads. Edit a row once to update the public table, company timeline and charts. Use USD millions for amounts and a separate USD-per-share field for security prices. Keep lower bounds in their dedicated columns. Blank cells indicate missing observations.

Event rows retain the original date precision, the published round or event type, and source links. The linked outcome columns describe what subsequently happened to the company as of the snapshot. A later outcome is repeated for lookup convenience. Count unique companies when measuring outcomes. The benchmark file records the observation window, population, denominator where available, unit and source. Include only public observations in these files.

## Equity and lifestyle planner

The planner at `#lifestyle` uses fictional example inputs from `src/data/lifestyle.js`. The budget and equity views share income assumptions in memory for the life of the tab. Housing percentages apply to rent and shared utilities. Deposits and down payments affect upfront cash. Enter car principal after any down payment. Annual allowances represent expenses outside the monthly inputs. The equity comparison uses pre-tax cash pay and option spreads, while the lifestyle comparison uses the editable take-home share.

The six original cut-paper illustrations in `src/assets/plan-*.webp` depict representative room layouts and vehicles. The apartment cutaways are illustrations of housing types, independent of specific properties.

### Closing thesis and protected editions

The closing thesis combines the dated research with figures computed by the lifestyle model. The final scenario commentary updates in the browser when the planner or career review changes. Running `npm run build` always produces the public, illustrative edition.

The owner edition reads local, Git-ignored files in `.owner-edition/` (`edition.json`, `career-opportunities.json`, `job-relevance.json`, `company-evaluations.json`, and `home.webp`). For the Access-protected custom domain, run `ATLAS_OWNER_EDITION=1 npm run build` followed by `npx wrangler@4 deploy`. Keep private builds out of GitHub Pages and public artifact uploads. Rebuild normally before using `dist` for a public preview.
