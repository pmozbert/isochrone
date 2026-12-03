# Driving isochrones

A local Valhalla routing service and a small Leaflet map centered on Chiang Mai. Click the map and choose a starting point, then enter up to twelve distinct travel times, from 1 to 500 minutes.
Contours progress from red for the shortest travel time to light blue for the longest. Their translucent fills do not overlap, keeping the base map visible.

On startup, the app requests the browser's current location and uses it as the default starting point. If permission is denied or unavailable, click the map and choose **Set start point**.

Use **Home** at any time to center and select the current location. Changing the starting point keeps existing isochrones visible until you generate again.

Click or tap the map to copy its location or set the start or end point. After creating a route, click another location and choose **Add waypoint**. Add up to 18 waypoints, then drag the stop handles to reorder them in the sidebar. The first stop is the start, the last is the end, and the others are waypoints. Keyboard users can focus a handle and use the arrow keys. Use the remove button on any stop to delete it; deleting the start or end promotes the nearest waypoint. With no waypoints, deleting either endpoint dismisses the route; deleting the start also removes the start point. Click **Update route** to calculate the new route; the existing route remains visible until then. Click or tap a route to copy a location on it or dismiss the route, its waypoints, and its end point. Clicking outside a map popup closes it without taking another action. Right-click also copies the latitude and longitude in Google Maps format and shows an **Open in Google Maps** link without changing the selected points.

The route popup can open directions in Google Maps using the start, end, and up to three intermediate points. If the route has more than three waypoints, only the first three are included. Google Maps recalculates the route, which may differ from the one shown here.

Use **Preferences** to adjust the route objective, highways, toll roads, ferries, living streets, restrictive roads, and local-road routing, the base map and background lightness, and isochrone settings. **Shortest distance** changes the route toward distance-based costing. **Avoid gates, private and destination-only roads** adds penalties to keep Valhalla away from those roads where alternatives exist. The isochrone controls include smoothing, removal of fragmented contours, minutes, and contour line width. Line width updates immediately; set it to 0 to hide contour outlines. Click the map and choose **Set end point** to select a destination, then choose **Create route**. The same routing preferences are used for route calculations and newly generated isochrones. **Avoid / exclude** sends hard exclusion options to Valhalla. **Avoid local roads** excludes unpaved roads. Road quality and dirt-road suitability are not guaranteed.

The local Valhalla server enables hard exclusions at startup. Restart it with `docker compose restart valhalla` after updating the startup script.

Adjust **Background lightness** in **Preferences** from the original map colors (0%) to white (100%) to make the contours easier to see. Use **Save map as PNG** to download the current map view, including the chosen base map and background lightness, visible contours, route markers, the legend, and the applicable map attribution. Wait for map tiles to finish loading first. PNG preserves the map's text and lines without lossy compression.

Use **Base map** in **Preferences** to switch among standard, transport, grayscale, and topographic styles. **Esri Satellite + Roads & Boundaries** layers Esri satellite imagery with transportation and political-boundary overlays; it includes road and place labels. **Esri Roads & Boundaries** shows those transportation and boundary/place overlays without satellite imagery, on a white background. **MIERUNE Color** and **MIERUNE Mono** are keyless, minimal line maps with roads, railways, and water, without labels or park fills; political boundaries may be absent or inconsistent. Esri Light Gray is a neutral grayscale option with minimal green areas. NASA ASTER Greyscale Relief provides grayscale shaded terrain with no park-style color fills.

## Run on Windows

1. Start Docker Desktop and wait for it to finish starting.
2. Open this folder in VS Code and select **Terminal > New Terminal**. In the PowerShell terminal, run:

```powershell
docker compose up -d
```

3. Open [http://localhost:8080](http://localhost:8080), click the map and choose **Set start point**, enter the travel times, and select **Generate isochrones**.

The first start downloads the Thailand OpenStreetMap extract (hundreds of MB) and builds a routing graph; this can take a while and several GB of disk space. Later starts reuse the graph in `data`. If calculations fail while the server is starting, check its progress:

```powershell
docker compose logs -f valhalla
```

Wait for `Starting valhalla service with a 500-minute limit`, then press **Ctrl+C** to stop viewing the logs. This does not stop the server.

To check or stop the services, run these commands from the same folder:

```powershell
docker compose ps
docker compose stop
```

Stopping keeps the downloaded data and routing graph. To start again, run `docker compose up -d`. Docker is configured to restart the containers when Docker starts unless they were explicitly stopped. The application is bound to localhost.

## Coverage and limitations

The routing graph contains **Thailand only**; contours can be truncated at national borders or other data boundaries. Choose points within Thailand. Long contours can take significant time and memory. Valhalla uses OpenStreetMap speed limits where available and estimated speeds based on road type and regional defaults otherwise. Actual speeds, turn delays, closures and borders may differ; no live traffic feed is configured. Contours are approximate grid-based areas, not guarantees of reachable destinations.

Routing runs locally, but the browser downloads Leaflet and map tiles from external services; internet access is required. Tiles are provided by OpenStreetMap, subject to its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Data is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

The initial extract is not automatically updated. To refresh it, explicitly remove or replace the routing data in `data` and rebuild; graph updates can take substantial time and resources.
