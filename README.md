# Hindsight

How societies learned to live with new sciences, technologies, and
medicines.

This project tracks the impact of a scientific or technological innovation, to determine what
happens after a society acquires a new way of seeing, healing,
communicating, measuring, making, or organizing life, and what choices are made to adapt.

Cases are classified by the part of life a new thing changed: four domains
(the body; knowledge and communication; work and materials; power and order),
each split into a handful of themes. The Classification page narrows them
further by era and reach.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- Static local data (`data/cases.ts`) — no database, no auth, no external APIs at runtime
- [Three.js WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) for the Routes and Networks page's interactive 3D globe. It prefers WebGPU and automatically falls back to WebGL2 when WebGPU is unavailable. Land, borders and region labels come from the same historical GeoJSON snapshot in `public/data/historical/`. The globe uses a plain colored surface, with no live map tiles or external map API calls. It is loaded client-only (`next/dynamic` with `ssr: false`).

## Running the project

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Requires Node.js 20.9 or newer. The site's fonts are bundled in `app/fonts/`
with their licenses, so development and production builds do not need access
to Google Fonts.

Other useful commands:

```bash
npm run build   # production build + type check
npm run start   # run the production build
npm run lint    # ESLint
npx tsc --noEmit  # type check only
```

## Project structure

```
app/                    Routes (App Router)
  page.tsx               Home
  explore/                Explore page (filters, grouping, compare mode)
  map/                    Routes and Networks page
  case/[id]/              Case detail page (four phases: predevelopment, take-off, acceleration, stabilization)
  methodology/            Methodology page
  about/                  About page
components/              Reusable UI components
  WorldMap.tsx             The Routes and Networks page shell (sidebar, legend, selection state)
  Globe3D.tsx               Client-only globe lifecycle and route tooltip
  GlobeMarkers.tsx          Projected HTML markers and case chooser
  SocialAdjustmentMap.tsx   The six-stage adjustment path shown on each case
  WhatChangedPathway.tsx    The small interactive pathway on the home page
data/
  cases.ts                 257 cases (edit this to add/change a case): 6 originally hand-written, 242 built from the 1001-inventions seed list (239 from the automated notability pass, plus 3 Industrial Revolution cases added by hand afterward), and 9 from a triaged subset of the Haven seed list
  taxonomy.ts               Labels and guiding questions for the four domains and their themes
  haven-seed-candidates.json  Kendall Haven's 100-title list, used as a non-authoritative seed list; each entry now carries a final `candidateStatus` (`built`, `excluded-duplicate`, or `excluded-thin-social-narrative`) recording why it did or didn't become a case
  1001-inventions-seed-candidates.json  All 1,001 chapters of Jack Challoner's edited collection, extracted and read individually; the 239 entries flagged `notableForFullCase: true` are the ones built into cases
types/
  case.ts                   The Case data model (TypeScript types)
lib/
  filters.ts                 Filtering logic shared by the explore page
  globe-renderer.ts          Three.js renderer, camera controls, and route picking
  globe-geometry.ts          Spherical coordinates, routes, and graticules
  globe-view.ts              Camera projection interface shared with markers
public/data/
  historical/                Historical GeoJSON snapshots, manifest and license
```

Case data is intentionally kept separate from rendering logic: everything in
`data/` is plain data, and everything in `components/` and `app/` reads from
it. You should never need to touch a component to add a case.

## Editing case data

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full walkthrough of the
`Case` type and how to add a new case or edit an existing one.

## Adding sources

Every case has a `sources` array:

```ts
sources: [
  {
    citation: "Author or organization, \"Title.\"",
    url: "https://...", // optional
    note: "What this source supports or where to find it.", // optional
  },
]
```

If a claim has no source yet, use `"[Source to be added]"` as the
citation.

The globe renders land, coastlines and political boundaries from the selected
historical GeoJSON. Land fills share constrained triangulation with spherical
subdivision, and outlines are derived from the filled mesh's actual boundary
edges. This retains the source's fine islands and keeps coastlines aligned with
land. Region winding is normalized for spherical rendering, and prepared geometry
is built in a Web Worker and cached so returning to a loaded snapshot avoids
another triangulation. Geometry buffers transfer back to the render thread;
heavy triangulation runs off the main thread while timeline dragging and globe
controls remain available. Only borders crossfade over 200 ms when preparation
finishes; the land fill switches immediately and stays fully opaque. Reduced
motion uses immediate border swaps. A superseded
worker is terminated during rapid scrubbing.
Routes and related markers show the selected case by default; “Show routes for
all cases” restores the full network. Rendering pauses while the map is off screen
or the browser tab is hidden. Circular markers use fixed pixel hit areas and
use four stable geographic clustering tiers as you zoom, with only exact
location overlaps clustered at the closest tier. Clusters open a keyboard-accessible
case chooser. Hover or focus shows a preview and highlight.

The globe's canvas has a `data-renderer` attribute (`webgpu` or `webgl2`)
reporting the actual backend after initialization. Both backends use the same
scene and materials. Renderer initialization is asynchronous; a loading state
and retry control handle startup failures.

The timeline's center year also selects historical borders and region names.
The globe uses the latest available snapshot at or before that year: 1807, for
example, displays the 1800 snapshot. The map badge shows the actual snapshot
date; borders are not interpolated between snapshots. Changing the case time
window does not change the boundary date. Historical labels hide on the far
side, avoid each other and case markers, and show smaller regions on zoom.

All 54 snapshots from [Historical Basemaps by André Ourednik and contributors](https://github.com/aourednik/historical-basemaps)
are served locally from `public/data/historical/`, one file per date, loaded on
demand with a bounded cache and cancellation during timeline scrubbing.
Snapshot requests start immediately while dragging the slider, without waiting
for release or an idle delay. Borders and labels swap together when the new
snapshot loads; the previous map and its actual date remain visible meanwhile. These
include historical states, territories and cultural regions, with varying
precision and coverage. Coastlines come from the same source snapshot as the
regions; these are approximate maps, not a complete year-by-year reconstruction. Failed
loads retain the last loaded historical overlay and show a retry control; cases and routes
remain usable.

The historical dataset is GPL-3.0, with attribution, its full license, source
revision and transformation notes in that directory. To reproduce the pinned
import, run `node scripts/import-historical-basemaps.mjs` (requires network).

Map regression checks: `npm test` (Node.js 22.18+).
