"""Fetch 2025 Franklin County two-foot LiDAR contours for the simulator.

uv run scripts/contours.py > contours.jsonl
"""
# /// script
# dependencies = ["requests"]
# ///
import json
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

URL = "https://gis.franklincountyohio.gov/hosting/rest/services/Elevation/Contours/FeatureServer/0/query"
session = requests.Session()
session.mount("https://", HTTPAdapter(max_retries=Retry(total=4, backoff_factor=1, status_forcelist=[429,502,503,504])))
last = 0
# Include a margin for interpolation at the four edges of the simulation.
while True:
    response = session.get(URL, params={
        "where": f"OBJECTID > {last}",
        "geometry": "-83.049,39.947,-82.975,40.023",
        "geometryType": "esriGeometryEnvelope", "inSR":4326, "outSR":4326,
        "outFields": "OBJECTID,ELEV", "orderByFields": "OBJECTID",
        "maxAllowableOffset": .0000025, "resultRecordCount": 200, "f":"geojson"
    }, timeout=120)
    response.raise_for_status()
    rows = response.json()["features"]
    if not rows:
        break
    for row in rows:
        geom = row["geometry"]
        if not geom:
            continue
        lines = geom["coordinates"]
        if geom["type"] == "LineString":
            lines = [lines]
        for line in lines:
            # Horizontal projection matches extract.py. Elevations are NAVD88, US survey feet.
            pts = [[round((p[0]+83.012)*85400,2),round((39.985-p[1])*111100,2)] for p in line]
            print(json.dumps([row["properties"]["ELEV"], pts],separators=(',',':')))
    last = rows[-1]["properties"]["OBJECTID"]
