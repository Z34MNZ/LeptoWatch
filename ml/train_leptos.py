"""
Train a simple classifier to predict the probability of leptospirosis cases

Usage:
  python ml/train_leptos.py

Outputs:
  - ml/leptos_model.joblib  : saved RandomForestClassifier
  - ml/feature_info.json    : saved ordered list of features used

Notes:
  - This script attempts reasonable defaults for joins but dataset schemas may vary.
  - If a file schema differs, update the `load_*` functions below.
"""

import os
import json
from pathlib import Path
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, roc_auc_score
import joblib

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / 'data'
ML_DIR = ROOT / 'ml'
ML_DIR.mkdir(parents=True, exist_ok=True)


def load_leptos_labels():
    # Load disease totals and filter for leptos (A27)
    path = DATA_DIR / 'disease_fhsis_totals.csv'
    df = pd.read_csv(path, dtype=str)

    # Keep relevant columns and coerce case_total to numeric
    for c in ['adm3_pcode', 'date', 'disease_icd10_code', 'case_total']:
        if c not in df.columns:
            raise RuntimeError(f"Expected column '{c}' in {path}")

    df['case_total'] = pd.to_numeric(df['case_total'], errors='coerce').fillna(0.0)
    leptos = df[df['disease_icd10_code'].str.strip().eq('A27')].copy()

    # Convert to monthly period (year-month)
    leptos['date'] = pd.to_datetime(leptos['date'], errors='coerce')
    leptos = leptos.dropna(subset=['date'])
    leptos['year_month'] = leptos['date'].dt.to_period('M').dt.to_timestamp()

    # Label presence of any cases in the month for adm3
    agg = leptos.groupby(['adm3_pcode', 'year_month'], as_index=False).agg({'case_total': 'sum'})
    agg['label'] = (agg['case_total'] > 0).astype(int)

    return agg[['adm3_pcode', 'year_month', 'label']]


def load_population():
    # Attempt to load worldpop population. Schema may vary; try common patterns.
    path = DATA_DIR / 'worldpop_population.csv'
    if not path.exists():
        print('worldpop_population.csv not found; population will be omitted')
        return None

    pop = pd.read_csv(path, dtype=str)
    # Common columns: adm3_pcode, year, population
    if 'adm3_pcode' in pop.columns and 'population' in pop.columns:
        pop['population'] = pd.to_numeric(pop['population'], errors='coerce')
        # If there's a year column use it; otherwise take the latest available per adm3
        if 'year' in pop.columns:
            pop['year'] = pd.to_numeric(pop['year'], errors='coerce')
            return pop[['adm3_pcode', 'year', 'population']]
        else:
            # Get max population per adm3
            pop2 = pop.groupby('adm3_pcode', as_index=False).agg({'population': 'max'})
            return pop2
    else:
        print('worldpop_population.csv schema unexpected; skipping population')
        return None


def load_nightlights(month_index_map):
    # Nighttime lights often have a date column and a value; try to aggregate monthly by adm3
    path = DATA_DIR / 'nighttime_lights.csv'
    if not path.exists():
        print('nighttime_lights.csv not found; skipping nightlights')
        return None

    nl = pd.read_csv(path, dtype=str)
    # Expect adm3_pcode, date, value (or avg)
    date_cols = [c for c in nl.columns if 'date' in c.lower()]
    value_cols = [c for c in nl.columns if c.lower() in ('value','avg','mean','brightness')]
    if not date_cols:
        # try common fallback
        date_cols = [c for c in nl.columns if 'time' in c.lower()]

    if not date_cols or not value_cols or 'adm3_pcode' not in nl.columns:
        print('nighttime_lights.csv schema unexpected; skipping nightlights')
        return None

    nl[date_cols[0]] = pd.to_datetime(nl[date_cols[0]], errors='coerce')
    nl = nl.dropna(subset=[date_cols[0]])
    nl['year_month'] = nl[date_cols[0]].dt.to_period('M').dt.to_timestamp()
    nl['nightlight'] = pd.to_numeric(nl[value_cols[0]], errors='coerce')

    agg = nl.groupby(['adm3_pcode', 'year_month'], as_index=False).agg({'nightlight': 'mean'})
    return agg


def build_feature_table(labels):
    # labels: dataframe with adm3_pcode, year_month, label
    df = labels.copy()

    # Feature: month of year (cyclical encoding)
    df['month'] = df['year_month'].dt.month
    df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
    df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)

    # Population
    pop = load_population()
    if pop is not None:
        if 'year' in pop.columns:
            # merge on adm3 and year
            df['year'] = df['year_month'].dt.year
            df = df.merge(pop, how='left', left_on=['adm3_pcode', 'year'], right_on=['adm3_pcode', 'year'])
            df = df.drop(columns=['year'])
        else:
            df = df.merge(pop, how='left', on='adm3_pcode')
    else:
        df['population'] = np.nan

    # Nighttime lights
    nl = load_nightlights(None)
    if nl is not None:
        df = df.merge(nl, how='left', on=['adm3_pcode', 'year_month'])
    else:
        df['nightlight'] = np.nan

    # TODO: you can add climate or other features by merging other CSVs similarly

    # Fill missing numeric with 0
    df['population'] = pd.to_numeric(df.get('population'))
    df['nightlight'] = pd.to_numeric(df.get('nightlight'))
    df[['population','nightlight']] = df[['population','nightlight']].fillna(0.0)

    features = df[['adm3_pcode', 'year_month', 'month_sin', 'month_cos', 'population', 'nightlight']].copy()
    features['label'] = df['label']

    return features


def train_and_save(features_df):
    X = features_df[['month_sin', 'month_cos', 'population', 'nightlight']].values
    y = features_df['label'].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y if len(np.unique(y))>1 else None)

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    clf = RandomForestClassifier(n_estimators=200, random_state=42)
    clf.fit(X_train_s, y_train)

    y_pred = clf.predict(X_test_s)
    y_proba = clf.predict_proba(X_test_s)[:,1] if hasattr(clf, 'predict_proba') else clf.predict(X_test_s)

    print('Classification report:')
    print(classification_report(y_test, y_pred, digits=4))
    try:
        auc = roc_auc_score(y_test, y_proba)
        print(f'ROC AUC: {auc:.4f}')
    except Exception:
        pass

    # Save model and scaler and feature info
    model_path = ML_DIR / 'leptos_model.joblib'
    joblib.dump({'model': clf, 'scaler': scaler}, model_path)

    feature_info = ['month_sin','month_cos','population','nightlight']
    with open(ML_DIR / 'feature_info.json','w') as f:
        json.dump(feature_info, f)

    print(f'Model saved to {model_path}')


if __name__ == '__main__':
    labels = load_leptos_labels()
    if labels.empty:
        print('No leptos labels found. Exiting.')
        exit(1)

    features_df = build_feature_table(labels)
    # If labels are very imbalanced (few positive cases), consider resampling strategies
    train_and_save(features_df)
