import express from 'express';

const app = express();
app.disable('x-powered-by');


app.use(express.json());

// Beispiel-Route
app.get('/ping', (req, res) => {
  res.json({ status: 'Backend läuft!' });
});

app.listen(3001, () => console.log('Backend läuft auf Port 3001'));
