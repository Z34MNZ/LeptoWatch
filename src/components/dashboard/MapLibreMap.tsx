import React, { useEffect, useRef, useState } from 'react';

// This component lazy-loads MapLibre GL and renders a GeoJSON layer
// Expectation: place a GeoJSON file at `public/cdo_barangays.geojson`.

export default function MapLibreMap({ geojsonUrl }: { geojsonUrl: string }) {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const maplibre = await import('maplibre-gl');
        // Dynamically inject CSS into document
        const link = document.createElement('link');
        link.href = 'https://unpkg.com/maplibre-gl@latest/dist/maplibre-gl.css';
        link.rel = 'stylesheet';
        document.head.appendChild(link);

        if (!mounted) return;
        const map = new maplibre.Map({
          container: mapEl.current as HTMLElement,
          style: 'https://demotiles.maplibre.org/style.json',
          center: [124.6561, 8.4542], // approximate Cagayan de Oro lon/lat
          zoom: 11,
        });
        mapRef.current = map;

        map.on('load', async () => {
          try {
            const res = await fetch(geojsonUrl);
            if (!res.ok) throw new Error(`GeoJSON fetch failed: ${res.status}`);
            const data = await res.json();

            map.addSource('cdo-barangays', { type: 'geojson', data });

            // Add an extrusion layer. The feature property `value` will control height; fallback to random.
            map.addLayer({
              id: 'barangay-extrusion',
              type: 'fill-extrusion',
              source: 'cdo-barangays',
              paint: {
                'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'value'], 0, '#f1eef6', 50, '#fc9272', 100, '#de2d26'],
                'fill-extrusion-height': ['coalesce', ['*', ['get', 'value'], 10], 30],
                'fill-extrusion-base': 0,
                'fill-extrusion-opacity': 0.9,
              },
            });

            // Add outline
            map.addLayer({
              id: 'barangay-outline',
              type: 'line',
              source: 'cdo-barangays',
              paint: { 'line-color': '#222', 'line-width': 0.8 },
            });

            map.resize();
          } catch (err: any) {
            setError(err?.message || String(err));
          }
        });
      } catch (err: any) {
        setError('maplibre-gl not installed. Run `npm install maplibre-gl` and restart dev server.');
      }
    }

    init();

    return () => {
      mounted = false;
      if (mapRef.current) {
        try { mapRef.current.remove(); } catch {}
      }
    };
  }, [geojsonUrl]);

  return (
    <div className="h-96 w-full rounded overflow-hidden border">
      {error ? (
        <div className="p-4 text-sm text-danger">{error}</div>
      ) : (
        <div ref={mapEl} style={{ height: '100%' }} />
      )}
    </div>
  );
}
