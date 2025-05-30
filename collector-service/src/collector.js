// Klare Struktur der bennung der felder in pocketbase !!! das dann auch im backend übernehmen sonst kommt nichts in pocketbase an!!!

// collector.js
// Holt Wetterdaten für eine Stadt von OpenWeatherMap und sendet sie an die Verwaltungskomponente

import fetch from 'node-fetch';

// Stadtname MUSS übergeben werden (kein Default!)
const city = process.argv[2] || process.env.CITY;
const apiKey = process.env.OPENWEATHER_API_KEY; // Dein OpenWeatherMap-API-Key (Pflicht!)
const verwaltungURL = process.env.VERWALTUNG_URL || 'http://localhost:3001'; // Standard: Verwaltung läuft lokal auf 3001

// Prüfung auf Pflicht-Parameter
if (!city) {
  console.error('ERROR: Bitte Stadtname als Argument oder Umgebungsvariable CITY übergeben!');
  process.exit(1);
}
if (!standortId) {
  console.error('ERROR: Bitte standortId als Argument oder Umgebungsvariable STANDORT_ID übergeben!');
  process.exit(1);
}
if (!apiKey) {
  console.error('ERROR: OPENWEATHER_API_KEY fehlt! Bitte in .env setzen.');
  process.exit(1);
}

// Funktion holt Wetterdaten von OpenWeatherMap und sendet sie an die Verwaltungskomponente
async function fetchAndSendWeather() {
  try {
    // Baue API-URL für OpenWeatherMap
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
    // Wetterdaten abrufen
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Fehler beim Abrufen: ${response.statusText}`);
    const weather = await response.json();
    if (!weather.main) throw new Error('Wetterdaten unvollständig!');

    // Wetterdaten-Objekt für Verwaltungskomponente vorbereiten (nur gewünschte Felder!)
    const wetterdaten = {
      city: weather.name,
      temperature: weather.main.temp,
      description: weather.weather?.[0]?.description || '',
      timestamp: new Date(weather.dt * 1000).toISOString()
    };

    // Per POST an die Verwaltungskomponente schicken
    const result = await fetch(`${verwaltungURL}/wetterdaten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(wetterdaten)
    });

    if (!result.ok) throw new Error(`Verwaltungskomponente: ${result.statusText}`);
    console.log(`[${new Date().toISOString()}] ${wetterdaten.stadt}: ${wetterdaten.temperatur}°C, "${wetterdaten.beschreibung}" an Verwaltung gesendet`);
  } catch (e) {
    console.error('Collector Error:', e.message);
  }
}

// Alle 5 Minuten (300.000 ms) aufrufen
setInterval(fetchAndSendWeather, 5 * 60 * 1000);
// Beim Start sofort einmal ausführen
fetchAndSendWeather();

