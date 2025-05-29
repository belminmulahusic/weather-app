import express from 'express';
import PocketBase from 'pocketbase';
import cors from 'cors';

const app = express();
app.disable('x-powered-by');


app.use(express.json());
app.use(cors());app.use(cors());


const pb = new PocketBase('http://localhost:8090');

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



app.post('/login', async (req, res) => {

  const { email, password } = req.body;

  if(!email | !password){
    return res.status(400).json({ error: 'No username or password!' });
  }

  const user = await loginUser(email, password);

  if(user.token != null){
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