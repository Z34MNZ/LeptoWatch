Upload GeoJSON / OSM files for the CDO map here

Place a GeoJSON file with barangay polygons at:

  public/cdo_barangays.geojson

Map component behavior:
- If `public/cdo_barangays.geojson` exists, the dashboard will render it using MapLibre as 3D extrusions.
- If not present, the dashboard falls back to a stylized demo preview.

Accepted file types & recommended workflow:

1) If you already have GeoJSON (recommended):
   - Upload `cdo_barangays.geojson` directly to this folder.

2) If you have OSM (.osm/.pbf): convert to GeoJSON locally and upload.
   - Option A: Using `osmtogeojson` (Node):
     - Install: `npm install -g osmtogeojson`
     - Convert: `osmtogeojson cdo.osm > cdo_barangays.geojson`

   - Option B: Using GDAL/ogr2ogr (recommended for large files):
     - Install GDAL (platform-specific).
     - Convert: `ogr2ogr -f GeoJSON cdo_barangays.geojson cdo.osm` (may require the OSM driver or pre-processing)

   - Option C: Using `osmium` to extract polygons then convert:
     - `osmium tags-filter cdo.osm nwr/admin_level=8 -o barangays.osm`
     - Convert `barangays.osm` to GeoJSON with `osmtogeojson`.

Notes:
- The MapLibre renderer expects each polygon feature to optionally include a numeric `value` property (0-100) that will be used to set extrusion height. If none is provided, a default height is used.
- After uploading, restart the dev server (or refresh) so Vite serves the new static file.

If you upload the file here, tell me the filename and I will try to preview it in the app (you may need to restart the dev server). If you want, I can also add an automated conversion script to the `ml/` folder that converts an uploaded OSM file to GeoJSON (requires `osmtogeojson` or GDAL locally).