# Data preparation

Coordinates are in metres, ETRS89 / UTM 32N (EPSG:25832). Local east = 567000 + x, north = 5932000 − z.

## Sources

© Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV), modified, [DL-DE BY 2.0](https://www.govdata.de/dl-de/by-2-0).

- [LoD2](https://metaver.de/trefferanzeige?docuuid=2C1F2EEC-CF9F-4D8B-ACAC-79D8C1334D5E) · [2026 CityGML download](https://daten-hamburg.de/opendata/3d_stadtmodell_lod2/LoD2-DE_HH_2026-04-28.zip): clipped, triangulated and adjusted to terrain.
- [LoD3](https://metaver.de/trefferanzeige?docuuid=B438AD57-223B-43A4-8E74-767CEC8A96D7) · [2023 centre package](https://daten-hamburg.de/opendata/3d_stadtmodell_lod3/LoD3-HH_Area1_2023_12_14.zip): selected textured building replacements.
- [Orthophotos](https://metaver.de/trefferanzeige?docuuid=86bbb89e-df36-4436-b394-913998629ba5) · [WMS](https://geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities), `TIME=2026`: cropped JPEG terrain textures.
- [DGM 25](https://suche.transparenz.hamburg.de/dataset/digitales-hoehenmodell-hamburg-dgm-254) · [2021 elevation data](https://archiv.transparenz.hamburg.de/hmbtgarchive/HMDK/dgm25_2x2km_xyz_hh_2021_04_01_107289_snap_1.ASCII): smoothed and quantised elevation grid.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Geofabrik Hamburg extract](https://download.geofabrik.de/europe/germany/hamburg.html), 15 December 2026. [Derived database](../public/data/hamburg-osm.json.gz) contains simplified water, vegetation, bridges, coastline and pier geometries in the local metre grid.

## Rebuild

Prepared files in `public/data/` are included. To regenerate them, download the source archives above into `.cache/` as named below. Use Python 3.12 and run from the project root.

```sh
mkdir -p .cache public/data
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
unzip -nq .cache/hh3.zip '643[1-4]/*' '653[1-4]/*' '663[2-4]/*' '673[2-4]/*' -d .cache/lod3
.venv/bin/python scripts/city.py .cache/hh-lod.zip
.venv/bin/python scripts/details.py .cache/lod3
.venv/bin/python scripts/terrain.py .cache/hh25.zip
.venv/bin/python scripts/osm.py .cache/hh.osm.pbf
.venv/bin/python scripts/piers.py .cache/hh.osm.pbf
.venv/bin/python scripts/ground.py
.venv/bin/python scripts/region_osm.py .cache/hh.osm.pbf
.venv/bin/python scripts/regions.py .cache/hh-lod.zip .cache/hh25.zip
.venv/bin/python scripts/horizon.py .cache/hh-lod.zip .cache/hh25.zip .cache/hh.osm.pbf
.venv/bin/python scripts/share_osm.py .cache/hh.osm.pbf
.venv/bin/python scripts/imagery.py
.venv/bin/python scripts/region_imagery.py
.venv/bin/python scripts/horizon_area.py
npm test
npm run build
```
