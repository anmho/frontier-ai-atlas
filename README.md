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

## GitHub Pages deployment

1. Create a public GitHub repository and place this project at its root.
2. Push the `main` branch.
3. In **Settings → Pages**, set the source to **GitHub Actions**.
4. The included `.github/workflows/deploy-pages.yml` builds the site and publishes `dist` on pushes to `main` (or via workflow dispatch).
5. The project Pages URL is `https://<owner>.github.io/<repository>/`.

The workflow sets `BASE_PATH` from the repository name. For a local project-path build, set `BASE_PATH=/repository-name/`; for a user/organization site at the domain root, set `BASE_PATH=/`. The Vite base path applies to generated assets. Anchored navigation is path-independent.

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
