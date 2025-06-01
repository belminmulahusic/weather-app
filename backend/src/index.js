import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';
import { spawn } from 'child_process';
import fetch from 'node-fetch';
import 'dotenv/config';
import fs from 'fs';
const citiesList = JSON.parse(fs.readFileSync('./data/cities.json', 'utf-8'));

// Fix für Node < v18 (damit fetch funktioniert)
if (!globalThis.fetch) {
  globalThis.fetch = fetch;
}

const app = express();
app.use(express.json());
app.use(cors());

const pbAdmin = new PocketBase('http://pocketbase:8090');
const collectors = {}; // Collector Instanz
let updateQueued = [];


// Stoppt alle laufenden Collector-Prozesse.

async function stopAllCollectors(token) {
  const { user, pb } = await getUser(token);
  const userId = typeof user === 'string' ? user : user.id;
  const fullUser = await pb.collection('users').getOne(userId, { expand: 'homepage' });

  const homepageCities = fullUser.expand.homepage || [];
  for (const city of homepageCities) {
    stopCollector(city.cityId);
  }
}

process.on('SIGINT', () => {
  console.log('\nSIGINT erhalten. Beende Backend und alle Collector-Prozesse...');
  stopAllCollectors();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nSIGTERM erhalten. Beende Backend und alle Collector-Prozesse...');
  stopAllCollectors();
  process.exit(0);
});

// Erstellt eine neue PocketBase-Instanz.

function createPB() {
  return new PocketBase('http://pocketbase:8090');
}

// Erstellt eine PocketBase-Instanz mit gespeicherten Authentifizierungsdaten.

function createPBWithToken(token) {
  const pb = createPB();
  pb.authStore.save(token);
  return pb;
}

// Prüft, ob ein Collector für eine bestimmte Stadt bereits läuft.

function checkCollectors(cityId) {
  for (const collector in collectors) {
    if (collector === cityId.toString()) {
      return true;
    }
  }
  return false;
}

// Setzt die Time-to-live (TTL) aller Collector-Prozesse zurück, die auf der Homepage des Nutzers liegen.

async function resetTtl(token) {
  const { user, pb } = await getUser(token);
  const userId = typeof user === 'string' ? user : user.id;
  const fullUser = await pb.collection('users').getOne(userId, { expand: 'homepage' });

  const homepageCities = fullUser.expand.homepage || [];
  for (const city of homepageCities) {
    const cityId = city.cityId;
    const key = cityId.toString();

  if (collectors[key]) {
    collectors[key].ttl = 2;
    }
  }
}

// Startet einen Collector-Prozess für eine bestimmte Stadt.

async function startCollector(id) {
  if (!id) throw new Error('city benötigt!');
  if (collectors[id]) {
    collectors[id].userCount += 1;
    return false; // Collector läuft bei anderem Nutzer
  }

  const proc = spawn('node', ['src/collector/collector.js', id], {
    env: { ...process.env },
    stdio: 'inherit'
  });
  collectors[id] = { proc, userCount: 1, ttl: 2 };
  console.log(`Collector für ${id} gestartet (PID: ${proc.pid})`);

  return true;

}

// Stoppt einen Collector-Prozess für eine bestimmte Stadt.

function stopCollector(city) {

  const entry = collectors[city];
  if (!entry) return false;
  if (entry.userCount === 1) {
    entry.proc.kill('SIGTERM');
    delete collectors[city];
    console.log(`Collector für ${city} gestoppt.`);
  } else {
    collectors[city].userCount -= 1;
  }

  return true;
}

// Wartet, bis ein Update für eine bestimmte Stadt abgeschlossen ist.

async function waitUntilUpdateFinished(id) {
  while (updateQueued.includes(id)) {
    await new Promise(resolve => setTimeout(resolve, 100)); // 100 ms warten
  }
}

// Konvertiert eine Wetterbeschreibung in eine standardisierte, vereinfachte Form.

function mapWeatherDescription(desc) {
  const description = desc.toLowerCase();

  if (description.includes('thunderstorm')) {
    return description.includes('rain') ? 'thunder_rain' : 'thunder';
  }

  if (description.includes('snow') || description.includes('sleet') || description.includes('blizzard')) {
    return 'snowing';
  }

  if (description.includes('rain') || description.includes('drizzle')) {
    return 'rainy';
  }

  if (
    description.includes('few clouds') ||
    description.includes('scattered clouds') ||
    description.includes('broken clouds')
  ) {
    return 'sunny_cloudy';
  }

  if (
    description.includes('clouds') ||
    description.includes('overcast')
  ) {
    return 'cloudy';
  }

  if (description.includes('clear')) {
    return 'sunny';
  }

  // fallback (just in case)
  return 'cloudy';
}

// Holt die Wetterdaten einer Stadt aus der Datenbank.

async function getCityData(id) {
  const pb = createPB();
  const entries = await pb.collection('cities').getFullList();
  let cityEntry = null;

  for (const entry of entries) {
    if (entry.cityId == id) {
      cityEntry = entry;
      break;
    }
  }

  return cityEntry;


}

// Authentifiziert den Nutzer basierend auf seinem Token.

async function getUser(token) {
  const pb = createPBWithToken(token);
  if (!pb.authStore.isValid) {
    throw new Error('Ungültiger Token – AuthStore nicht gültig');
  }

  try {
    const user = await pb.collection('users').authRefresh();
    return { pb, user: user.record };
  } catch (err) {
    throw new Error('Ungültiger Token – AuthStore nicht gültig', err.message);
  }
}

// Ruft die gespeicherten Städte des Nutzers ab.

async function getUserLocations(token) {

  const result = await getUser(token);
  if (!result) {
    return { error: 'Nutzer nicht gefunden' };
  }

  const { user, pb } = result;


  const cityIds = user.homepage || [];
  const favorite = user.favorite || [];

  if (cityIds.length === 0) {
    return { locations: [] };
  }

  const filter = cityIds.map(id => `id = "${id}"`).join(' || ');
  const cities = await pb.collection('cities').getFullList(200, { filter });


  return {
    locations: cities.map(city => ({
      cityId: city.cityId,
      name: city.name,
      temperature: city.temperature,
      description: city.description,
      isFavorite: favorite.includes(city.id)
    }))
  };
}

// Führt einen Login für den Nutzer durch.

async function loginUser(email, password) {
  const pb = createPB();
  await pb.collection('users').authWithPassword(email, password);

  if (pb.authStore.isValid) {
    return {
      token: pb.authStore.token,
      user: pb.authStore.record
    };
  } else {
    return null;
  }
}

// Sucht nach Städten anhand eines Suchstrings und gibt bis zu 8 Ergebnisse zurück.

app.get('/api/search', (req, res) => {
  const query = (req.query.query || '').toLowerCase();

  if (query.length < 2) {
    return res.json([]);
  }

  const results = searchCities(query);
  res.json(results.slice(0, 8));
});

// Sucht Städte anhand einer Abfrage.

function searchCities(query) {
  const seen = new Set();
  const results = [];

  const addIfValid = (city) => {
    const label = `${city.name}, ${city.country}`;
    if (!seen.has(label)) {
      seen.add(label);
      results.push({
        label,
        name: city.name,
        id: city.id,
      });
    }
  };

  applyExactMatches(query, results, addIfValid);
  if (results.length >= 8) return results;

  applyPartialMatches(query, results, addIfValid);
  if (results.length >= 8) return results;

  applyFallbackMatches(query, results, addIfValid);
  return results;
}

// Fügt exakte Übereinstimmungen zu den Suchergebnissen hinzu.

function applyExactMatches(query, results, addIfValid) {
  for (const city of citiesList) {
    if (city.name.toLowerCase() === query) {
      addIfValid(city);
    }
    if (results.length >= 8) break;
  }
}

// Fügt teilweise Übereinstimmungen zu den Suchergebnissen hinzu.

function applyPartialMatches(query, results, addIfValid) {
  for (let extra = 1; extra <= 4; extra++) {
    for (const city of citiesList) {
      const name = city.name.toLowerCase();
      if (name.startsWith(query) && name.length === query.length + extra) {
        addIfValid(city);
      }
      if (results.length >= 8) return;
    }
  }
}

// Fügt Fallback-Ergebnisse zu den Suchergebnissen hinzu.

function applyFallbackMatches(query, results, addIfValid) {
  let fallbackCount = 0;
  for (const city of citiesList) {
    const name = city.name.toLowerCase();
    if (name.startsWith(query) && name.length > query.length + 4) {
      addIfValid(city);
      fallbackCount++;
    }
    if (results.length >= 8 || fallbackCount >= 3) break;
  }
}

//Fügt eine Stadt zur Homepage-Liste des angemeldeten Nutzers hinzu.

app.post('/add', async (req, res) => {
  const { id, token } = req.body;
  const { user, pb } = await getUser(token);

  if (!user) return res.status(401).json({ error: 'Invalid token' });

  const existingCities = user.homepage || [];
  const entry = await getCityData(id);

  if (!entry) return res.status(404).json({ error: 'Stadt nicht gefunden' });

  if (!existingCities.includes(entry.id)) {
    existingCities.push(entry.id);
    await pb.collection('users').update(user.id, { homepage: existingCities });
  }

  return res.status(200).json({});
});

app.post('/logout', async (req, res) => {
  const { token } = req.body;
  stopAllCollectors(token);
  res.status(200).json({});
});

// Holt die gespeicherte Stadtliste (homepage) des Nutzers und startet ggf. notwendige Collector-Prozesse.

app.post('/getlist', async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(401).json({ error: 'Kein Token vorhanden' });
  }

  const list = await getUserLocations(token);


  for (const entry of list.locations) {

    if (!checkCollectors(entry.cityId)) {
      updateQueued.push(entry.cityId);
      await startCollector(entry.cityId);
      await waitUntilUpdateFinished(entry.cityId);
    }
  }
  resetTtl(token);


  return res.status(200).json(list);
});

// Führt einen Login mit E-Mail und Passwort durch und gibt ein Token zurück.

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'No username or password!' });
  }

  const user = await loginUser(email, password);
  if (user?.token) {
    res.json({ token: user.token });
  } else {
    return res.status(404).json({ error: 'User not found or incorrect credentials' });
  }
});

// Registriert einen neuen Nutzer und gibt anschließend ein Login-Token zurück.

app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'No email, username or password!' });
  }
  try{
    const pb = createPB();
    await pb.collection('users').create({
      username,
      email,
      password,
      passwordConfirm: password
    });
  }catch(error){
    console.error(error);
    res.status(404).json('User not found or incorrect credentials' );
  }

  const user = await loginUser(email, password);
  if (user?.token) {
    res.json({ token: user.token });
  } else {
    return res.status(404).json({ error: 'User not found or incorrect credentials' });
  }
});

// Holt aktuelle Wetterdaten für eine bestimmte Stadt und startet ggf. einen Collector.

app.post('/search', async (req, res) => {
  let { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'Please specify an id' });
  }

  if (!checkCollectors(id)) {
    updateQueued.push(id);
    await startCollector(id);
    await waitUntilUpdateFinished(id);
  }
  let cityData = await getCityData(id);

  return res.status(200).json({
    cityId: id,
    name: cityData.name,
    temperature: cityData.temperature,
    description: cityData.description
  });
});

//Aktualisiert die Homepage- und Favoritenliste des Nutzers mit den übermittelten Städten.

app.post('/update', async (req, res) => {
  const { token, cities } = req.body;

  const { user, pb } = await getUser(token);
  if (!user) return res.status(401).json({ error: 'Invalid token' });

  let homepage = [];
  let favorite = [];

  for (const entry of cities.locations) {
    const cityEntry = await pb.collection('cities').getFirstListItem(`name = "${entry.name}"`);
    homepage.push(cityEntry.id);
    if (entry.isFavorite) favorite.push(cityEntry.id);
  }

  await pb.collection('users').update(user.id, { homepage, favorite });
  res.sendStatus(200);
});



// Fügt Wetterdaten für eine Stadt hinzu oder aktualisiert sie (Collector-seitig aufgerufen). 
app.post('/cities', async (req, res) => {

  const { cityId, temperature, description, city } = req.body;

  if (!city || temperature === undefined || !description || !cityId) {
    return res.status(400).json({ error: 'Unvollständige Wetterdaten!' });
  }
  try {
    let cityEntry = await pbAdmin.collection('cities').getFirstListItem(`cityId="${cityId}"`).catch(() => null);

    if (cityEntry) {
      await pbAdmin.collection('cities').update(cityEntry.id, {
        name: city,
        cityId: cityId,
        temperature,
        description: mapWeatherDescription(description),
        timestamp: new Date().toISOString()
      });
      updateQueued = updateQueued.filter(item => item !== cityId);

      res.json({ success: true });
    } else {
      await pbAdmin.collection('cities').create({
        name: city,
        cityId: cityId,
        temperature,
        description: mapWeatherDescription(description),
        timestamp: new Date().toISOString()
      });
      updateQueued = updateQueued.filter(item => item !== cityId);

      res.json({ success: true });
    }
    collectors[cityId].ttl -= 1;
    if (collectors[cityId].ttl == 0) {
      stopCollector(cityId);
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ----------- Main Start (Admin Login) -----------

// Führt die Hauptlogik zum Starten des Servers und Admin-Login aus.
async function waitForPocketbase(url, maxTries = 30, delay = 2000) {
  let tries = 0;
  while (tries < maxTries) {
    try {
      const res = await fetch(url);
      if (res.status === 200 || res.status === 401) {  // <-- Hier geändert!
        console.log('Pocketbase ist erreichbar!');
        return;
      }
    } catch (e) {
      // Pocketbase nicht erreichbar, einfach weiter versuchen
    }
    tries++;
    console.log(`Pocketbase noch nicht bereit, versuche es erneut... (${tries}/${maxTries})`);
    await new Promise(res => setTimeout(res, delay));
  }
  throw new Error('Pocketbase nicht rechtzeitig gestartet!');
}


async function main() {
  // Admin-Login beim Serverstart
  await waitForPocketbase('http://pocketbase:8090/api/collections');
  try {
    // Fallback: Login mit E-Mail/Passwort (z.B. zum Token-Generieren)
    await pbAdmin.admins.authWithPassword(
      process.env.PB_ADMIN_EMAIL,
      process.env.PB_ADMIN_PASSWORD
    );
    console.log('Admin erfolgreich per Passwort eingeloggt!');
  } catch (err) {
    console.error('Admin-Login fehlgeschlagen:', err.message);
    process.exit(1); // Server sofort beenden, wenn Admin-Login fehlschlägt
  }
  app.listen(3001, () => console.log('Backend running on Port 3001'));
}
main();
