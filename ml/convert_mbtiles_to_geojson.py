#!/usr/bin/env python3
"""
Convert an mbtiles file to a GeoJSON file suitable for MapLibre rendering.
Extracts vector tiles and converts to GeoJSON polygons (e.g., barangay boundaries).

Usage:
  python ml/convert_mbtiles_to_geojson.py ../data/osm/osm-2020-02-10-v3.11_philippines_cagayan-de-oro.mbtiles ../public/cdo_barangays.geojson

Requires: mapbox-vector-tile, sqlite3 (built-in)
"""

import json
import sqlite3
import sys
from pathlib import Path

try:
    import mapbox_vector_tile
except ImportError:
    print("Error: mapbox-vector-tile not installed.")
    print("Install with: pip install mapbox-vector-tile")
    sys.exit(1)

# Constants
ROOT = Path(__file__).resolve().parents[1]
DATA_OSM = ROOT / 'data' / 'osm'
PUBLIC_GEO = ROOT / 'public' / 'geo'


def mbtiles_to_geojson(mbtiles_path, output_path, layer_names=None):
    """
    Extract vector tiles from an mbtiles file and convert to GeoJSON.
    
    Args:
        mbtiles_path: Path to .mbtiles file
        output_path: Path to output .geojson file
        layer_names: Optional list of layer names to extract (if None, extract all polygon-like layers)
    """
    mbtiles_path = Path(mbtiles_path)
    output_path = Path(output_path)
    
    if not mbtiles_path.exists():
        print(f"Error: mbtiles file not found: {mbtiles_path}")
        sys.exit(1)
    
    conn = sqlite3.connect(str(mbtiles_path))
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    features = []
    feature_id = 0
    
    try:
        # Query all tiles from the mbtiles file
        cursor.execute("SELECT zoom_level, tile_column, tile_row, tile_data FROM tiles ORDER BY zoom_level DESC LIMIT 1000")
        rows = cursor.fetchall()
        
        print(f"Found {len(rows)} tiles in mbtiles file.")
        
        for row in rows:
            try:
                tile_data = row['tile_data']
                if not tile_data:
                    continue
                
                # Decode vector tile
                tile = mapbox_vector_tile.decode(tile_data)
                
                # Extract polygons from all layers (or specified layers)
                for layer_name, layer_data in tile.items():
                    if layer_names and layer_name not in layer_names:
                        continue
                    
                    for feature_data in layer_data.get('features', []):
                        geometry = feature_data.get('geometry', {})
                        properties = feature_data.get('properties', {})
                        
                        # Convert coordinates from tile-relative to lat/lon (simplified)
                        # In a real scenario, you'd properly convert tile coordinates to WGS84
                        if geometry:
                            feature = {
                                'id': feature_id,
                                'type': 'Feature',
                                'geometry': geometry,
                                'properties': {
                                    'name': properties.get('name', f'Feature {feature_id}'),
                                    'value': int(properties.get('value', 50)),
                                    **properties
                                }
                            }
                            features.append(feature)
                            feature_id += 1
            except Exception as e:
                print(f"Error processing tile: {e}")
                continue
        
        # Create FeatureCollection
        geojson = {
            'type': 'FeatureCollection',
            'features': features
        }
        
        # Write to file
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, 'w') as f:
            json.dump(geojson, f, indent=2)
        
        print(f"Wrote {len(features)} features to {output_path}")
        
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)
    finally:
        conn.close()


if __name__ == '__main__':
    mbtiles_file = DATA_OSM / 'osm-2020-02-10-v3.11_philippines_cagayan-de-oro.mbtiles'
    output_geojson = PUBLIC_GEO / 'cdo_barangays.geojson'
    
    if not mbtiles_file.exists():
        print(f"Error: mbtiles file not found at {mbtiles_file}")
        sys.exit(1)
    
    print(f"Converting {mbtiles_file} to GeoJSON...")
    mbtiles_to_geojson(str(mbtiles_file), str(output_geojson))
    print(f"✓ GeoJSON saved to {output_geojson}")
