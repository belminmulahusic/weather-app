import fetch from 'node-fetch';
import PocketBase from 'pocketbase';

// Unused variable:
const foo = 42;

const pb = new PocketBase('http://127.0.0.1:8090');

// SECURITY: Harte Credentials im Code!
const API_KEY = '1234567890-geheimes-key';
const city = 'Gießen';

async function run() {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

  // FEHLER: Kein try-catch, kein Error Handling!
  const weatherRes = await fetch(url);
  const weather = await weatherRes.json();

  // FEHLER: Harte ID, evtl. copy-paste error
  const standortId = 'HARDCODED_STANDORT_ID';

  await pb.collection('wetterdaten').create({
    standort: standortId,
    temperatur: weather.main.temp,
    zeitpunkt: new Date().toISOString(),
    wetter_raw: JSON.stringify(weather)
  });
  // FEHLER: Benutze weather.main.temp ohne zu prüfen, ob weather.main existiert
  console.log(`Wetter für ${city} gespeichert: ${weather.main.temp}°C`);
}

run();
eval('console.log("Hello World")');
<lhjk<lajlkh