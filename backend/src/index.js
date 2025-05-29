import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

const pb = new PocketBase('http://localhost:8090');

//Methods



async function getCityData(city) {
  const record = await pb.collection('cities').getFirstListItem(`name="${city}"`).catch(() => null);
  return record;
}

async function getUser(token) {
    pb.authStore.save(token);
    if (!pb.authStore.isValid) {
        console.log('token is not valid');
        return null; 
    }
    const user = await pb.collection('users').authRefresh();
    return user.record;
}

async function getUserLocations(token) {
    const user = await getUser(token);
    if (!user) {
        return { error: 'Invalid token or user not found"' };
    }
    const cityIds = user.homepage || [];
    const favorite = user.favorite || [];

    if (cityIds.length === 0){
      return {locations: []};
    }else{

      const filter = cityIds.map(id => `id = "${id}"`).join(' || ');

      const cities = await pb.collection('cities').getFullList(200, {filter});

      const locationsJson = {
          locations: cities.map(city => ({
              name: city.name,
              temperature: city.temperature,
              description: city.description,
              isFavorite: favorite.includes(city.id)
          }))
      };
      return locationsJson;
  }
}

async function loginUser(email, password) {
  await pb.collection('users').authWithPassword(email, password);

  if(pb.authStore.isValid){
    return {
      token: pb.authStore.token,
      user: pb.authStore.record
     };
  }else{
    return null;
  }
}


//API endpoints

app.post('/add', async (req, res) => { //zu homepage hinzufügen
  let {token, name} = req.body;
  const user = await getUser(token);
  const existingCities = user.homepage || [];
  const entry = await getCityData(name);

  if(entry==null){
    return res.status(404).json({ error: 'Stadt nicht gefunden' });
  }

  if (!existingCities.includes(entry.id)) {
    existingCities.push(entry.id);
  }

  await pb.collection('users').update(user.id, {homepage: existingCities});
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

  if(!email | !password){
    return res.status(400).json({ error: 'No username or password!' });
  }

  const user = await loginUser(email, password);
  await getUserLocations(user.token);
  if(user.token != null){
    getUserLocations(user.token);
    res.json({ token: user.token});
  }else{
    return res.status(404).json({ error: 'User not found or incorrect credentials' });  }
});


app.post('/register', async (req, res) => {

  const { username, email, password } = req.body;

  if(!username | !email | !password){
    return res.status(400).json({ error: 'No email, username or password!' });
  }
  await pb.collection('users').create({username, email, password, passwordConfirm: password });

  const user = await loginUser(email, password);

  if(user.token != null){
    res.json({ token: user.token});
  }else{
    return res.status(404).json({ error: 'User not found or incorrect credentials' });  }
});
 
app.post('/search', async (req, res) => {

  let { city } = req.body;

  city = city.charAt(0).toUpperCase() + String(city).slice(1);

  if(!city){
    return res.status(400).json({ error: 'Please specify a city' });
  }

  const cityData = await getCityData(city);

  if(cityData != null){
  
    return res.status(200).json({
      name: cityData.name,
      temperature: cityData.temperature,
      description: cityData.description
    });
  }else{
    //aufruf von collector und api, dann abwarten, dann status 200
  }
});

app.post('/update', async (req, res) =>{
  const {cities} = req.body;
  const {token} = req.body;
  const user = await getUser(token);
  let homepage = [];
  let favorite = [];
  for (const entry of cities.locations) {
      const cityEntry = await pb.collection('cities').getFirstListItem(`name = "${entry.name}"`);

      homepage.push(cityEntry.id);

      if(entry.isFavorite){
        favorite.push(cityEntry.id);
      }
  }
  await pb.collection('users').update(user.id, {homepage});
  await pb.collection('users').update(user.id, {favorite});
  res.sendStatus(200);
});

app.listen(3001, () => console.log('Backend running on Port 3001'));