# Ohio State Simulator

Walk the Oval, step onto the field at Ohio Stadium, or fly south along High Street to downtown Columbus. This independent project is **not affiliated with The Ohio State University**.

## Run locally

Use Node.js 24, npm, and a browser with WebGL 2. The map and terrain ship with the project. You can run it without API keys or a separate map server.

```sh
npm ci
npm run dev
```

`npm test` runs the regression suite. `npm run build` type-checks the TypeScript and builds the static site into `dist/`. Run `npm run preview` to serve that build locally. The renderer uses Three.js and the build tool is Vite.

## Explore

Move the mouse over the scene to look around. **Esc or a click** restores the cursor. Press **V** or click empty space to resume. Hold **Alt** for a temporary pause. On touchscreens, drag to look, pinch to zoom, and use the joystick to move.

| View | Controls |
| --- | --- |
| Orbit · 1 | Scroll to zoom, right-drag to pan, or press R to orbit automatically. With the cursor visible, hover over a building to identify it and click to visit. |
| Fly · 2 | WASD to move, E to climb, Q to descend, Shift to boost. |
| Walk · 3 | WASD or arrows to move, Shift to run. Approach a marked doorway or press E nearby. With the cursor visible, Esc leaves the interior. U returns you to a nearby path outside. |
| Map · M | Search by name, university building code, or building number. The Interiors filter lists places you can enter. |
| Tour · T | Space pauses or resumes the flight from campus to downtown. |

At Thompson Library, press **L** to ride to the 11th floor and look west at sunset. On the field, press **Space** to pause the final possession and **J** to skip to the next snap or replay it. The score and play sequence follow the [November 28, 2026 box score](https://ohiostatebuckeyes.com/sports/football/stats/2026/michigan/boxscore/22225). Player motion and timing are illustrative.

To start at a particular location, append a query such as `?place=15th%20%26%20High&mode=fly&time=day` or `?place=Ohio%20Stadium&mode=inside` to the site address.

## Map and accuracy

The model covers about 50 km² of central Columbus. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) via [Geofabrik](https://download.geofabrik.de/north-america/us/ohio.html). The source extract is dated December 15, 2026.

The terrain uses [Franklin County elevation contours](https://gis.franklincountyohio.gov/hosting/rest/services/Elevation/Contours/FeatureServer/layers). Building models combine measured heights, [campus records](https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1), public photographs, and procedural detail. Elevation is adjusted around foundations, water, and playing surfaces.

Names reflect the December 16, 2026 snapshot of map data, the [Columbus restaurant and market directory](https://maps2.columbus.gov/arcgis/rest/services/Schemas/Health/MapServer/3), [chapter housing records](https://sfl.osu.edu/housing/), and local listings. Tenants and entrances can change. Featured interiors are reconstructions, many businesses share layouts, and private homes have exteriors only. Open **? → About this simulation** for additional sources.
