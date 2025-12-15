Upload raw OSM files here (optional)

Place OSM files (e.g., `cdo.osm`, `cdo.osm.pbf`) into this folder if you want to store raw OSM sources.

Conversion: use `osmtogeojson` or GDAL/ogr2ogr to produce `public/cdo_barangays.geojson` used by the frontend.

Example quick commands (PowerShell):

# Convert with osmtogeojson (Node)
# npm install -g osmtogeojson
# osmtogeojson .\data\osm\cdo.osm > .\public\cdo_barangays.geojson

# Or using ogr2ogr (GDAL)
# ogr2ogr -f GeoJSON .\public\cdo_barangays.geojson .\data\osm\cdo.osm

After converting, refresh the app and the map will render the uploaded GeoJSON.
