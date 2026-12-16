"""Query the public Franklin County Auditor layer for roof height estimates.

uv run scripts/heights.py > roofs.jsonl
"""
# /// script
# dependencies = ["requests", "shapely>=2"]
# ///
import json
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from shapely.geometry import shape

url = 'https://gis.franklincountyohio.gov/hosting/rest/services/BaseMap/Reference_Data/FeatureServer/1/query'
session = requests.Session()
session.mount('https://', HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1)))
last = 0
while True:
    res = session.get(url,params={
        'where':f'OBJECTID > {last} AND Roof_Height > 8 AND Shape__Area > 650',
        'geometry':'-83.048,39.948,-82.976,40.022',
        'geometryType':'esriGeometryEnvelope','inSR':4326,'outSR':4326,
        'outFields':'OBJECTID,Roof_Height','resultRecordCount':2000,
        'orderByFields':'OBJECTID','f':'geojson'},timeout=60)
    res.raise_for_status()
    features = res.json()['features']
    for feature in features:
        if not feature['geometry']:
            continue
        poly = shape(feature['geometry'])
        center = poly.representative_point()
        print(json.dumps([round((center.x+83.012)*85400,2),round((39.985-center.y)*111100,2),
                          round(feature['properties']['Roof_Height']*.3048,1),
                          round(poly.area*85400*111100)]))
    if not features:
        break
    last = features[-1]['properties']['OBJECTID']
