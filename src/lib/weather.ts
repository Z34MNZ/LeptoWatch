export async function fetchCurrentWeather(location: string) {
  // Uses OpenWeatherMap current weather API. Requires VITE_OPENWEATHER_KEY in env.
  const key = import.meta.env.VITE_OPENWEATHER_KEY;
  if (!key) throw new Error('OpenWeather API key not set in VITE_OPENWEATHER_KEY');

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    location
  )}&units=metric&appid=${key}`;

  const res = await fetch(url);
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Weather API error: ${res.status} ${txt}`);
  }
  const json = await res.json();

  // Normalize to minimal shape used by UI
  return {
    temp: json.main?.temp,
    humidity: json.main?.humidity,
    wind: json.wind?.speed,
    description: json.weather && json.weather[0] ? json.weather[0].description : undefined,
    raw: json,
  };
}

export default fetchCurrentWeather;
