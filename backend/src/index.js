import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

const pb = new PocketBase('http://localhost:8090');

//Methods

async function getUser(token) {
    pb.authStore.save(token);
    if (!pb.authStore.isValid) {
        console.log("token is not valid");
        return null; 
    }
    const user = await pb.collection('users').authRefresh();
    return user.record;
}

async function getUserLocations(token) {
    const user = await getUser(token);
    if (!user) {
        return { error: "Invalid token or user not found" };
    }
    const cityIds = user.homepage || [];
    const favorite = user.favorite || [];

    const filter = cityIds.map(id => `id = "${id}"`).join(' || ');
    const fuck = await pb.collection('cities').getFullList();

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

app.post('/getlist', async (req, res) => {
  console.log("HHHHHHHHHHHHHHHHHHHHHHHHHHHH");
  console.log("token "+ req.body);
  const { token } = req.body;

  if (!token) {
    return res.status(401).json({ error: "Kein Token vorhanden" });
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
 
app.listen(3001, () => console.log('Backend running on Port 3001'));