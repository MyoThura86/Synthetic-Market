# ဆေးတက္ကသိုလ် (မန္တလေး) campus map

A static demo of the walkable catchment around **University of Medicine, Mandalay** (30th Street, between 73rd and 74th, Chanayethazan). Roads and public places come from a one-time OpenStreetMap export. Cafés, tea shops, and bubble-tea shops are invented field records so the form, the counts, and the event notes can be shown before anyone walks the block.

This is not Mandalay University, and it is not a city-wide map.

## Run

From this directory:

```bash
python3 -m http.server 8765
```

Open http://127.0.0.1:8765/

`file://` will not load the GeoJSON. The page has to be served.

## What is on the map

| Layer | Source | File |
| --- | --- | --- |
| Base map tiles | OpenStreetMap | Leaflet, requested while the page is open |
| Roads and places (university, school, college, marketplace, office) | Overpass, one export | `data/osm.geojson` |
| Study box and campus label | This demo | `data/study-area.geojson` |
| Cafés, tea shops, bubble tea, bakery-café | Invented field form | `data/field-shops.geojson` |
| Customer counts | Invented: 8 shops × 3 slots × 3 days | `data/customer-counts.json` |
| Events | Invented campus calendar | `data/events.json` |

Anchor: 21.9745°N, 96.0940°E. Study box: south 21.967, west 96.086, north 21.982, east 96.102 (about 29th–33rd × 71st–76th).

The map does not call Overpass or any tile service other than the OSM raster tiles. Counts and events are checkboxes: the slot slider recolours shop markers by busy level (1–5), and an event chip shows a short note on foot traffic.

## Field form

Each shop record follows the visit form:

- `shop_id` — `MDY-UMM-C-0001` style
- `type` — café, tea shop, bubble tea, or bakery-café
- GPS — the GeoJSON point
- main drink and price in kyat, cheapest drink, seats
- power — `generator`, `solar`, or `none`
- wifi, aircon, opening hours
- main customers observed (students, workers, families)
- busy level at the visit, 1–5
- photo and `photo_permission` — this demo has neither a photo nor permission
- notes, for example “near university gate”

Every feature is marked `demo: true` and `source: "field-demo"`.

## Refresh the OSM export

```bash
python3 scripts/fetch_overpass.py
```

The script queries highway ways, plus nodes and ways tagged `amenity` as university, school, college, or marketplace, plus anything tagged `office`. It writes `data/osm.geojson` with the query time in `metadata.queried_at`. Re-running it replaces that file. It does not upload anything.

## Tile use

Demo traffic against `tile.openstreetmap.org` is acceptable with the attribution already on the map. The [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/) asks apps not to send heavy or production traffic there. A deployed map should use a tile provider or self-hosted tiles.

OSM data in `data/osm.geojson` is © OpenStreetMap contributors, under the [ODbL](https://www.openstreetmap.org/copyright).

## Privacy

Record public business facts only. Ask before taking a photo. Do not record personal data about staff or customers. This demo stores no names of people and no photos.

## Giving data back to OpenStreetMap

After a real walk of the block, cafés that are missing from OSM can be added from our own observations, following [OSM community guidelines](https://wiki.openstreetmap.org/wiki/How_to_contribute). Do not copy listings from Google Maps into OSM. Do not upload these demo points: they are made up.

## Later, if a Google Maps budget exists

Not built here. There is no Google basemap, Places request, rating, or review text in this demo.

When billing is possible, three comparisons can sit beside this field layer:

- Coverage: how many cafés the field map has in this box, and how many of those are missing or closed on Google.
- Nearby competitors for one shop: Google rating and review count, drawn on a Google map, within Google’s caching and display terms.
- Review sentiment: a Burmese sentiment model on review text, only inside those terms.

The field records stay the core. Generator, solar, real prices, and seats are things a listing does not carry.
