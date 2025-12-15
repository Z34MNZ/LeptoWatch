# ML Scripts

This folder contains scripts for model training and data preparation.

## Scripts

### train_leptos.py
Train a RandomForest classifier to predict leptospirosis presence by `adm3_pcode` and month.

**Usage:**
```bash
python ml/train_leptos.py
```

**Outputs:**
- `ml/leptos_model.joblib`: trained RandomForestClassifier with scaler
- `ml/feature_info.json`: list of feature names used

### update_geojson_values.py
Update `public/cdo_barangays.geojson` with disease case counts for 3D height map visualization.

This script:
1. Reads disease case totals from `data/disease_fhsis_totals.csv`
2. Aggregates cases by city-level administrative code (adm3_pcode)
3. Maps barangay names in the GeoJSON to those case counts
4. Writes case counts into each feature's `properties.value` field

The MapLibre 3D map component uses these `value` properties to render extrusion heights.

**Usage:**
```bash
python ml/update_geojson_values.py
```

**Data source:** `data/disease_fhsis_totals.csv` (filtered by adm3_pcode for Cagayan de Oro City)

## Setup

1. Install Python 3.10+
2. Install packages:
   ```bash
   pip install -r ml/requirements.txt
   ```

## Notes

- `update_geojson_values.py` relies on accurate barangay name matching between the GeoJSON and location CSV
- To update the 3D map with fresh data, re-run `update_geojson_values.py` after updating `data/disease_fhsis_totals.csv`
