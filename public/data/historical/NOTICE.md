# Historical Basemaps

Source: André Ourednik and contributors, https://github.com/aourednik/historical-basemaps

Pinned source revision: `da7a4b735ecef70aebdc9c73e409d8a2500d50f3`.

The GeoJSON files in this directory are derived from the source's 54 snapshots
and are distributed under GPL-3.0; see the accompanying LICENSE. This notice
applies to the historical dataset. It does not assign a license to the rest of
the application.

Modifications by Hindsight: JSON is compacted, coordinates rounded to four
decimal places, and properties reduced to NAME, SUBJECTO and BORDERPRECISION.
An added `labels` member contains one interior label anchor per name, chosen
on its largest polygon. Source polygon vertices and regions are retained;
boundaries have not been simplified or historically corrected.

Reproduce the import with `node scripts/import-historical-basemaps.mjs` from
the repository root. The script downloads the pinned source revision and its
license, and writes the manifest and derived snapshots into this directory.

These are historical countries, territories and cultural regions at discrete
dates, not a complete year-by-year political atlas. The upstream project is a
work in progress and recommends comparison with other sources for academic
use. Boundary precision and regional coverage vary by snapshot. The globe
uses this snapshot's polygons for land fill and derives outlines from the same
mesh; it does not overlay a separate coastline dataset. The source's coastlines
are not necessarily reconstructions of coastline changes for every date.
