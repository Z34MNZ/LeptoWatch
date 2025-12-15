import React, { useEffect, useState } from 'react';
import { barangays } from '@/lib/data/barangays';
import MapLibreMap from './MapLibreMap';

type Weather = { humidity?: number; temp?: number } | null | undefined;

// Create a stylized cluster layout to roughly map barangays into a city-like grid.
function makeLayout(count: number) {
  const cols = 5;
  const rows = Math.ceil(count / cols);
  const items: { id: number; x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    items.push({ id: i, x: col, y: row });
  }
  return { cols, rows, items };
}

export function Map3DPreview({ points, weather }: { points?: { id: string; name?: string; value: number }[]; weather?: Weather }) {
  const labels = barangays.slice(0, 20);
  const [hasGeo, setHasGeo] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    // Try to detect a user-provided GeoJSON at /cdo_barangays.geojson (place in public/)
    fetch('/cdo_barangays.geojson', { method: 'HEAD' }).then((r) => {
      if (!mounted) return;
      setHasGeo(r.ok);
    }).catch(() => { if (mounted) setHasGeo(false); });
    return () => { mounted = false; };
  }, []);
  const layout = React.useMemo(() => makeLayout(labels.length), []);

  const humidity = weather?.humidity ?? 50;
  const scale = 0.8 + Math.max(0, Math.min(1.6, humidity / 100));

  const demoPoints = React.useMemo(() => {
    if (points && points.length > 0) return points;
    return labels.map((name, i) => ({ id: String(i), name, value: Math.round(20 + Math.random() * 80) }));
  }, [points, labels]);

  // If a GeoJSON exists in public/cdo_barangays.geojson, render the MapLibre map
  if (hasGeo === true) {
    return (
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">3D Map Preview</h3>
            <p className="text-sm text-muted-foreground">Cagayan de Oro barangay map (geojson)</p>
          </div>
          <div className="text-sm text-muted-foreground">Humidity scale x{scale.toFixed(2)}</div>
        </div>
        <div className="mt-4">
          <MapLibreMap geojsonUrl="/cdo_barangays.geojson" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">3D Map Preview</h3>
          <p className="text-sm text-muted-foreground">Stylized city extrusion for Cagayan de Oro (demo)</p>
        </div>
        <div className="text-sm text-muted-foreground">Humidity scale x{scale.toFixed(2)}</div>
      </div>

      <div className="mt-4 relative" style={{ height: `${layout.rows * 96}px` }}>
        {layout.items.map((slot) => {
          const idx = slot.id;
          const lp = demoPoints[idx];
          if (!lp) return null;
          const left = slot.x * 18 + '%';
          const top = slot.y * 90;
          const h = Math.max(12, Math.round(lp.value * 0.6 * scale));
          return (
            <div key={lp.id} style={{ position: 'absolute', left: left, top: `${top}px`, transform: 'translate(-10%,0)' }}>
              <div className="flex flex-col items-center">
                <div
                  className="w-16 bg-gradient-to-b from-red-500 to-yellow-400 rounded-t-xl shadow-2xl relative overflow-hidden"
                  style={{ height: `${h}px`, transform: 'perspective(600px) rotateX(12deg)' }}
                  title={`${lp.name}: ${lp.value}`}
                >
                  <div className="absolute right-1 top-1 bg-white/60 text-xs px-1 rounded text-black/80">{lp.value}</div>
                </div>
                <div className="text-xs text-center mt-2 w-20 truncate">{lp.name}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Map3DPreview;
