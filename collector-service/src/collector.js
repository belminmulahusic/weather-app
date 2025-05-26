import fetch from 'node-fetch'; // Nur nötig, wenn Node <18; ab Node 18+ einfach entfernen!
import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

// Beispiel: Temperatur für Stadt holen (API-Key von openweathermap.org nötig!)
const API_KEY = 'DEIN_OPENWEATHERMAP_API_KEY';
const city = 'Gießen';

async function run() {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const weatherRes = await fetch(url);
  const weather = await weatherRes.json();

  // Hole oder setze eine gültige Standort-Record-ID!
  const standortId = 'DEIN_STANDORT_RECORD_ID';

  await pb.collection('wetterdaten').create({
    standort: standortId,
    temperatur: weather.main.temp,
    zeitpunkt: new Date().toISOString(),
    wetter_raw: JSON.stringify(weather)
  });

  console.log(`Wetter für ${city} gespeichert: ${weather.main.temp}°C`);
}

run();
