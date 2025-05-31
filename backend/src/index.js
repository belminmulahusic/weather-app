import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';
import { spawn } from 'child_process';
import fetch from 'node-fetch';
import 'dotenv/config';
import cities from '../data/cities.json';

// Fix für Node < v18 (damit fetch funktioniert)
if (!globalThis.fetch) {
  globalThis.fetch = fetch;
}

const app = express();
app.use(express.json());
app.use(cors());

const pbAdmin = new PocketBase('http://127.0.0.1:8090');
const collectors = {}; // Collector Instanz
let updateQueued = [];
//Methods

function createPB() {
  return new PocketBase('http://localhost:8090');
}


function createPBWithToken(token) {
  const pb = createPB();
  pb.authStore.save(token);
  return pb;
}

async function waitUntilUpdateFinished(alias) {
  while (updateQueued.includes(alias)) {
    await new Promise(resolve => setTimeout(resolve, 100)); // 100 ms warten
  }
}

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

// Methods

async function getCityData(city) {
  const pb = createPB();
  const entries = await pb.collection('cities').getFullList();
  let cityEntry = null;

  for (const entry of entries) {
    if (entry.alias.includes(city)) {
      cityEntry = entry;
      break;
    }
  }

  return cityEntry;


}


async function getUser(token) {
  const pb = createPBWithToken(token);
  if (!pb.authStore.isValid) {
    console.log('token is not valid');
    return null;
  }
  const user = await pb.collection('users').authRefresh();
  return { pb, user: user.record };
}

async function getUserLocations(token) {
  const { user, pb } = await getUser(token);
  if (!user) {
    return { error: 'Invalid token or user not found' };
  }

  const cityIds = user.homepage || [];
  const favorite = user.favorite || [];

  if (cityIds.length === 0) {
    return { locations: [] };
  }

  const filter = cityIds.map(id => `id = "${id}"`).join(' || ');
  const cities = await pb.collection('cities').getFullList(200, { filter });

  return {
    locations: cities.map(city => ({
      name: city.name,
      temperature: city.temperature,
      description: city.description,
      isFavorite: favorite.includes(city.id)
    }))
  };
}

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

// API endpoints

app.get('/api/search', (req, res) => {
  const query = (req.query.query || '').toLowerCase();

  if (query.length < 2) {
    return res.json([]);
  }

  const seen = new Set();
  const results = [];

  const addIfValid = (city) => {
    const label = `${city.name}, ${city.country}`;
    if (!seen.has(label)) {
      seen.add(label);
      results.push({
        label,
        name: city.name,
        id: city.id // <-- Stelle sicher, dass `city.id` im JSON existiert
      });
    }
  };

  // 1. Exact match
  for (const city of cities) {
    if (city.name.toLowerCase() === query) {
      addIfValid(city);
    }
    if (results.length >= 8) return res.json(results);
  }

  // 2. +1 bis +4 Buchstaben Matches
  for (let extra = 1; extra <= 4; extra++) {
    for (const city of cities) {
      const name = city.name.toLowerCase();
      if (name.startsWith(query) && name.length === query.length + extra) {
        addIfValid(city);
      }
      if (results.length >= 8) return res.json(results);
    }
  }

  // 3. Andere StartsWith-Treffer (max. 3)
  let fallbackCount = 0;
  for (const city of cities) {
    const name = city.name.toLowerCase();
    if (name.startsWith(query) && name.length > query.length + 4) {
      addIfValid(city);
      fallbackCount++;
    }
    if (results.length >= 8 || fallbackCount >= 3) {
      return res.json(results.slice(0, 8));
    }
  }

  res.json(results.slice(0, 8));
});


app.post('/add', async (req, res) => {
  const { token, name } = req.body;
  const { user, pb } = await getUser(token);

  if (!user) return res.status(401).json({ error: 'Invalid token' });

  const existingCities = user.homepage || [];
  const entry = await getCityData(name);

  if (!entry) return res.status(404).json({ error: 'Stadt nicht gefunden' });

  if (!existingCities.includes(entry.id)) {
    existingCities.push(entry.id);
    await pb.collection('users').update(user.id, { homepage: existingCities });
  }

  return res.status(200).json({});
});

app.post('/getlist', async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(401).json({ error: 'Kein Token vorhanden' });
  }

  const list = await getUserLocations(token);
  return res.status(200).json(list);
});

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

app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'No email, username or password!' });
  }

  const pb = createPB();
  await pb.collection('users').create({
    username,
    email,
    password,
    passwordConfirm: password
  });

  const user = await loginUser(email, password);
  if (user?.token) {
    res.json({ token: user.token });
  } else {
    return res.status(404).json({ error: 'User not found or incorrect credentials' });
  }
});

app.post('/search', async (req, res) => {
  let { city } = req.body;

  if (!city) {
    return res.status(400).json({ error: 'Please specify a city' });
  }

  city = city.charAt(0).toUpperCase() + String(city).slice(1);
  updateQueued.push(city);
  let cityData = await getCityData(city);
  if (cityData) {
    return res.status(200).json({
      name: cityData.name,
      temperature: cityData.temperature,
      description: cityData.description
    });
  } else {
    await startCollector(city);

    await waitUntilUpdateFinished(city);
    cityData = await getCityData(city);
    return res.status(200).json({
      name: cityData.name,
      temperature: cityData.temperature,
      description: cityData.description
    });
  }
});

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

// ----------- Collector Management (ohne standortId) -----------

async function startCollector(city) {
  if (!city) throw new Error('city benötigt!');
  if (collectors[city]) {
    collectors[city].userCount += 1;
    return false; // Collector läuft schon
  }

  const proc = spawn('node', ['../collector-service/src/collector.js', city], {
    env: { ...process.env },
    stdio: 'inherit'
  });

  collectors[city] = { proc, userCount: 1, ttl: 2 };
  console.log(`Collector für ${city} gestartet (PID: ${proc.pid})`);

  return true;

}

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

// Hier wird immer ein neuer eintrag angelegt, um ein historie zu erstellen 
app.post('/cities', async (req, res) => {

  const { alias, temperature, description, city } = req.body;

  if (!city || temperature === undefined || !description) {
    return res.status(400).json({ error: 'Unvollständige Wetterdaten!' });
  }
  try {
    let cityEntry = await pbAdmin.collection('cities').getFirstListItem(`name="${city}"`).catch(() => null);

    if (cityEntry) {
      let aliases = cityEntry.alias;
      if (!aliases.includes(alias)) {
        aliases.push(alias);
      }


      await pbAdmin.collection('cities').update(cityEntry.id, {
        name: city,
        temperature,
        description: mapWeatherDescription(description),
        alias: aliases,
        timestamp: new Date().toISOString()
      });
      updateQueued = updateQueued.filter(item => item !== alias);

      stopCollector(alias);
      res.json({ success: true });
    } else {
      let aliases = [];
      if (city === alias) {
        aliases.push(city);
      } else {
        aliases.push(city, alias);
      }


      await pbAdmin.collection('cities').create({
        name: city,
        temperature,
        description: mapWeatherDescription(description),
        alias: aliases,
        timestamp: new Date().toISOString()
      });
      updateQueued = updateQueued.filter(item => item !== alias);

      res.json({ success: true });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ----------- Main Start (Admin Login) -----------

async function main() {
  // Admin-Login beim Serverstart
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
