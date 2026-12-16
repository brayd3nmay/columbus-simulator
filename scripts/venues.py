"""Fetch public names and locations from the Columbus restaurant and market layer.

Run with uv run scripts/venues.py > permits.jsonl.
"""
# /// script
# dependencies = ["requests"]
# ///
import json
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

url = 'https://maps2.columbus.gov/arcgis/rest/services/Schemas/Health/MapServer/3/query'
session = requests.Session()
session.mount('https://', HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1)))
last = 0
while True:
    response = session.get(url, params={
        'where': f'OBJECTID > {last}',
        'geometry': '-83.048,39.948,-82.976,40.022',
        'geometryType': 'esriGeometryEnvelope', 'inSR': 4326, 'outSR': 4326,
        'outFields':'OBJECTID,BUSINESS_NAME,SITE_ADDRESS,FACILITY_NAME,BUS_TYPE_DESCR,PERMIT_ENTERED_DATE,PERMIT_TO_DATE',
        'resultRecordCount': 1500, 'orderByFields': 'OBJECTID', 'f': 'json'
    }, timeout=60)
    response.raise_for_status()
    records = response.json()['features']
    for f in records:
        g = f.get('geometry')
        if not g:
            continue
        record = f['attributes']
        record.update(x=round((g['x'] + 83.012) * 85400, 2), z=round((39.985 - g['y']) * 111100, 2))
        print(json.dumps(record, ensure_ascii=False))
    if not records or records[-1]['attributes']['OBJECTID']<=last:
        break
    last = records[-1]['attributes']['OBJECTID']
