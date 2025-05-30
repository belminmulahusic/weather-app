import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';
import { spawn } from 'child_process';
import fetch from 'node-fetch';
import 'dotenv/config';

// Fix für Node < v18 (damit fetch funktioniert)
if (!globalThis.fetch) {
  globalThis.fetch = fetch;
}

const app = express();
app.use(express.json());
app.use(cors());

<<<<<<< HEAD
const pb = new PocketBase('http://127.0.0.1:8090');
const collectors = {}; // Collector Instanz
//Methods
=======
function createPB() {
  return new PocketBase('http://localhost:8090');
}
>>>>>>> 89f8bd5df25dfd155354024cc64d02fbff6e4582

function createPBWithToken(token) {
  const pb = createPB();
  pb.authStore.save(token);
  return pb;
}

// Methods

async function getCityData(city) {
  const pb = createPB();
  return pb.collection('cities').getFirstListItem(`name="${city}"`).catch(() => null);
}

async function getUser(token) {
  const pb = createPBWithToken(token);
  if (!pb.authStore.isValid) {
    console.log('token is not valid');
    return null;
  }
  const user = await pb.collection('users').authRefresh();
  return { pb, user: user.record };}

async function getUserLocations(token) {
  const {user, pb} = await getUser(token);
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

app.post('/add', async (req, res) => {
  const { token, name } = req.body;
  const {user, pb} = await getUser(token);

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
  const cityData = await getCityData(city);

  if (cityData) {
    return res.status(200).json({
      name: cityData.name,
      temperature: cityData.temperature,
      description: cityData.description
    });
  } else {
    //Call collector service
    return res.status(404).json({ error: 'City not found in database' });
  }
});

app.post('/update', async (req, res) => {
  const { token, cities } = req.body;

  const {user, pb} = await getUser(token);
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

<<<<<<< HEAD
// ----------- Collector Management (ohne standortId) -----------

app.post('/collectors', (req, res) => {
  const { city } = req.body;
  if (!city)
    return res.status(400).json({ error: 'city benötigt!' });

  if (collectors[city])
    return res.status(409).json({ error: 'Collector läuft bereits!' });

  // Achtung: Pfad ggf. anpassen falls collector.js anders liegt!
  const proc = spawn('node', ['../collector-service/src/collector.js', city], {
    env: { ...process.env },
    stdio: 'inherit'
  });

  collectors[city] = { proc };
  console.log(`Collector für ${city} gestartet (PID: ${proc.pid})`);

  res.json({ status: 'Collector gestartet', city });
});

app.delete('/collectors/:city', (req, res) => {
  const city = decodeURIComponent(req.params.city);
  const entry = collectors[city];
  if (!entry) {
    return res.status(404).json({ error: 'Collector läuft nicht!' });
  }
  entry.proc.kill('SIGTERM');
  delete collectors[city];
  console.log(`Collector für ${city} gestoppt.`);
  res.json({ status: 'Collector gestoppt', city });
});

app.get('/collectors', (req, res) => {
  res.json({
    aktiveCollector: Object.keys(collectors).map(city => ({
      city
    }))
  });
});

// Hier wird immer ein neuer eintrag angelegt, um ein historie zu erstellen 
app.post('/cities', async (req, res) => {
  const { city, temperature, description, } = req.body;

  if (!city || temperature === undefined || !description) {
    return res.status(400).json({ error: 'Unvollständige Wetterdaten!' });
  }
  try {
    // Immer ein neuer Eintrag
    await pb.collection('cities').create({
      name :city,
      temperature,
      description,
      timestamp: new Date().toISOString()
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ----------- Main Start (Admin Login) -----------

async function main() {
  // Admin-Login beim Serverstart
  try {
    // Versuch Token-Login
    if (process.env.PB_ADMIN_TOKEN) {
      pb.authStore.save(process.env.PB_ADMIN_TOKEN);
      if (!pb.authStore.isValid) {
        throw new Error('Admin-Token ungültig oder abgelaufen!');
      }
      console.log('Admin erfolgreich per Token eingeloggt!');
    } else {
      // Fallback: Login mit E-Mail/Passwort (z.B. zum Token-Generieren)
      await pb.admins.authWithPassword(
        process.env.PB_ADMIN_EMAIL,
        process.env.PB_ADMIN_PASSWORD
      );
      console.log('Admin erfolgreich per Passwort eingeloggt!');
    }
  } catch (err) {
    console.error('Admin-Login fehlgeschlagen:', err.message);
    process.exit(1); // Server sofort beenden, wenn Admin-Login fehlschlägt
  }
  app.listen(3001, () => console.log('Backend running on Port 3001'));
}
main();
=======
app.listen(3001, () => console.log('Backend running on Port 3001'));
>>>>>>> 89f8bd5df25dfd155354024cc64d02fbff6e4582
