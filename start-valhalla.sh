#!/usr/bin/env bash
set -euo pipefail

if [[ ! -f /custom_files/thailand-latest.osm.pbf && ! -f /custom_files/valhalla_tiles.tar ]]; then
  echo "INFO: Downloading Thailand road data; this can take a while."
  curl --fail --location --retry 3 --continue-at - \
    --output /custom_files/thailand-latest.osm.pbf.part "$tile_urls"
  expected=$(curl --fail --silent --show-error --location "${tile_urls}.md5" | cut -d ' ' -f 1)
  actual=$(md5sum /custom_files/thailand-latest.osm.pbf.part | cut -d ' ' -f 1)
  if [[ ! "$expected" =~ ^[[:xdigit:]]{32}$ || "$actual" != "$expected" ]]; then
    echo "ERROR: Thailand extract checksum mismatch. Remove data/thailand-latest.osm.pbf.part and retry." >&2
    exit 1
  fi
  mv /custom_files/thailand-latest.osm.pbf.part /custom_files/thailand-latest.osm.pbf
fi

if [[ ! -f /custom_files/.graph-built ]] &&
   [[ -d /custom_files/valhalla_tiles || -f /custom_files/valhalla_tiles.tar ]]; then
  echo "WARNING: Previous graph build was incomplete; rebuilding it."
  export force_rebuild=True
fi

export serve_tiles=False
/valhalla/scripts/docker-entrypoint.sh build_tiles
touch /custom_files/.graph-built

config=/custom_files/valhalla.json
jq '.service_limits.isochrone.max_time_contour = 500 |
    .service_limits.isochrone.max_contours = 12 |
    .service_limits.auto.max_locations = 20 |
    .service_limits.allow_hard_exclusions = true' "$config" | sponge "$config"
echo "INFO: Starting valhalla service with a 500-minute limit."
exec valhalla_service "$config" "${server_threads:-2}"
