import React, { useState } from 'react';
import { fetchCurrentWeather } from '@/lib/weather';

export default function WeatherControl({ onWeatherChange }: { onWeatherChange: (w: any) => void }) {
  const [city, setCity] = useState('Cagayan de Oro');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const w = await fetchCurrentWeather(city);
      onWeatherChange(w);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="input bg-transparent flex-1"
          placeholder="City or location"
        />
        <button className="btn" onClick={load} disabled={loading}>
          {loading ? 'Loading...' : 'Fetch'}
        </button>
      </div>
      {error && <div className="text-sm text-danger">{error}</div>}
    </div>
  );
}
