#!/usr/bin/env python3
"""One-time Overpass export for the University of Medicine, Mandalay study area.

The map never calls Overpass. Re-run this script to refresh data/osm.geojson.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SOUTH, WEST, NORTH, EAST = 21.967, 96.086, 21.982, 96.102

QUERY = f"""
[out:json][timeout:60];
(
  way["highway"]({SOUTH},{WEST},{NORTH},{EAST});
  node["amenity"~"^(university|school|college|marketplace)$"]({SOUTH},{WEST},{NORTH},{EAST});
  way["amenity"~"^(university|school|college|marketplace)$"]({SOUTH},{WEST},{NORTH},{EAST});
  node["office"]({SOUTH},{WEST},{NORTH},{EAST});
  way["office"]({SOUTH},{WEST},{NORTH},{EAST});
);
out geom;
""".strip()

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.openstreetmap.fr/api/interpreter",
]

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "osm.geojson"


def fetch_overpass(query: str) -> dict:
    payload = urllib.parse.urlencode({"data": query}).encode("utf-8")
    errors: list[str] = []
    for url in ENDPOINTS:
        request = urllib.request.Request(
            url,
            data=payload,
            headers={
                "User-Agent": "umm-map-demo/1.0 (University of Medicine, Mandalay study; one-time export)",
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                return json.load(response)
        except urllib.error.HTTPError as exc:
            body = exc.read()[:400].decode("utf-8", errors="replace")
            errors.append(f"{url} HTTP {exc.code}: {body}")
        except urllib.error.URLError as exc:
            errors.append(f"{url} {exc.reason}")
    raise SystemExit("Overpass request failed:\n" + "\n".join(errors))


def properties(element: dict, layer: str, kind: str) -> dict:
    tags = element.get("tags") or {}
    return {
        "layer": layer,
        "kind": kind,
        "osm_type": element["type"],
        "osm_id": element["id"],
        "name": tags.get("name") or tags.get("name:en") or "",
        "name_my": tags.get("name:my") or "",
        "name_en": tags.get("name:en") or "",
        "highway": tags.get("highway"),
        "amenity": tags.get("amenity"),
        "office": tags.get("office"),
    }


def coordinates(element: dict) -> list[list[float]]:
    geometry = element.get("geometry") or []
    return [[point["lon"], point["lat"]] for point in geometry if "lon" in point and "lat" in point]


def to_feature(element: dict) -> dict | None:
    tags = element.get("tags") or {}
    amenity = tags.get("amenity")
    office = tags.get("office")
    is_poi = bool(amenity or office)

    if element["type"] == "node":
        if "lon" not in element or "lat" not in element:
            return None
        kind = amenity or f"office:{office or 'yes'}"
        return {
            "type": "Feature",
            "id": f"node/{element['id']}",
            "properties": properties(element, "poi", kind),
            "geometry": {"type": "Point", "coordinates": [element["lon"], element["lat"]]},
        }

    if element["type"] != "way":
        return None

    coords = coordinates(element)
    if len(coords) < 2:
        return None

    if is_poi:
        kind = amenity or f"office:{office}"
        closed = len(coords) >= 4 and coords[0] == coords[-1]
        geometry = (
            {"type": "Polygon", "coordinates": [coords]}
            if closed
            else {"type": "LineString", "coordinates": coords}
        )
        return {
            "type": "Feature",
            "id": f"way/{element['id']}",
            "properties": properties(element, "poi", kind),
            "geometry": geometry,
        }

    if not tags.get("highway"):
        return None

    return {
        "type": "Feature",
        "id": f"way/{element['id']}",
        "properties": properties(element, "road", tags["highway"]),
        "geometry": {"type": "LineString", "coordinates": coords},
    }


def main() -> None:
    queried_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    payload = fetch_overpass(QUERY)
    features = []
    seen: set[tuple[str, int]] = set()
    for element in payload.get("elements", []):
        key = (element.get("type", ""), element.get("id"))
        if key in seen:
            continue
        feature = to_feature(element)
        if feature is None:
            continue
        seen.add(key)
        features.append(feature)

    collection = {
        "type": "FeatureCollection",
        "metadata": {
            "source": "OpenStreetMap via Overpass API",
            "license": "ODbL",
            "copyright": "© OpenStreetMap contributors",
            "queried_at": queried_at,
            "bbox_overpass": [SOUTH, WEST, NORTH, EAST],
            "bbox": [WEST, SOUTH, EAST, NORTH],
            "query": QUERY,
            "feature_count": len(features),
        },
        "features": features,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(collection, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    roads = sum(1 for feature in features if feature["properties"]["layer"] == "road")
    pois = sum(1 for feature in features if feature["properties"]["layer"] == "poi")
    print(f"Wrote {OUT} at {queried_at}")
    print(f"{len(features)} features ({roads} roads, {pois} places)")


if __name__ == "__main__":
    main()
