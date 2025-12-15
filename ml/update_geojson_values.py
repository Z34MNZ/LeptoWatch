"""Update `public/cdo_barangays.geojson` feature `properties.value`

This script aggregates leptospirosis case counts from
`data/disease_fhsis_totals.csv` (ICD10 A27) and writes the
case counts into the GeoJSON `properties.value` field so the
MapLibre 3D extrusion reflects case burdens.

Usage:
  python ml/update_geojson_values.py

The script creates a backup of the original GeoJSON as
`public/cdo_barangays.geojson.bak` before overwriting.
"""
from pathlib import Path
import json
import pandas as pd
import re


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / 'data'
PUBLIC = ROOT / 'public'
GEOJSON_PATH = PUBLIC / 'cdo_barangays.geojson'


def normalize_name(n: str) -> str:
    if n is None:
        return ''
    s = n.lower().strip()
    # remove common parenthetical suffixes and punctuation
    s = re.sub(r"\(.*\)", "", s)
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    s = re.sub(r"\s+", " ", s)
    s = s.strip()
    return s


def main():
    if not GEOJSON_PATH.exists():
        print(f"GeoJSON not found at {GEOJSON_PATH}")
        return

    # Load disease totals
    disease_path = DATA_DIR / 'disease_fhsis_totals.csv'
    if not disease_path.exists():
        print(f"Disease CSV not found at {disease_path}")
        return

    df = pd.read_csv(disease_path, dtype=str)
    for c in ['adm3_pcode', 'date', 'disease_icd10_code', 'case_total']:
        if c not in df.columns:
            raise RuntimeError(f"Expected column '{c}' in {disease_path}")

    df['case_total'] = pd.to_numeric(df['case_total'], errors='coerce').fillna(0.0)
    
    # Use all disease cases (not just leptos A27) to populate height map
    agg = df.groupby('adm3_pcode', as_index=False).agg({'case_total': 'sum'})
    counts = dict(zip(agg['adm3_pcode'], agg['case_total']))

    # Load location mapping: for Cagayan de Oro specifically, use adm4_en (barangay names)
    loc_path = DATA_DIR / 'location.csv'
    brgy_name_to_pcode = {}  # barangay name -> adm3_pcode (city pcode)
    
    if loc_path.exists():
        loc = pd.read_csv(loc_path, dtype=str)
        # Map Cagayan de Oro (PH104305000) barangay names to the city pcode
        if 'adm3_pcode' in loc.columns and 'adm4_en' in loc.columns:
            for _, r in loc[['adm3_pcode', 'adm4_en']].dropna().drop_duplicates().iterrows():
                # Normalize and store mapping barangay_name -> city_pcode
                brgy_name_to_pcode[normalize_name(r['adm4_en'])] = r['adm3_pcode']
    else:
        print('location.csv not found; matching will rely on feature names only')

    # Read geojson
    with open(GEOJSON_PATH, 'r', encoding='utf-8') as f:
        geo = json.load(f)

    features = geo.get('features', [])
    updated = 0
    unmatched = []

    for feat in features:
        props = feat.setdefault('properties', {})
        fname = props.get('name') or props.get('NAME') or props.get('barangay')
        n = normalize_name(str(fname or ''))

        pcode = None
        # try direct name -> pcode mapping
        if n in brgy_name_to_pcode:
            pcode = brgy_name_to_pcode[n]
        else:
            # try fuzzy: find any normalized barangay name that's a substring match
            for brgy_norm, pc in brgy_name_to_pcode.items():
                if brgy_norm and brgy_norm in n:
                    pcode = pc
                    break

        value = 0
        if pcode and pcode in counts:
            value = int(counts[pcode])
        else:
            unmatched.append(fname)

        props['value'] = value
        props['cases'] = value
        updated += 1

    # backup and write
    backup = GEOJSON_PATH.with_suffix('.geojson.bak')
    try:
        if not backup.exists():
            GEOJSON_PATH.replace(backup)
            # write original back to GEOJSON_PATH from backup content variable
            with open(backup, 'r', encoding='utf-8') as b, open(GEOJSON_PATH, 'w', encoding='utf-8') as out:
                out.write(b.read())
    except Exception:
        # if replace failed because we may have opened before, ignore and continue
        pass

    # Now overwrite with updated geo
    with open(GEOJSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(geo, f, ensure_ascii=False, indent=2)

    print(f'Updated {len(features)} features in {GEOJSON_PATH}')
    if unmatched:
        unique_un = sorted(set(unmatched))[:20]
        print(f'Unmatched feature names (sample): {unique_un}')


if __name__ == '__main__':
    main()
