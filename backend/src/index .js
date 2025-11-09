import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectToDatabase } from './infra/db.js';
import profilesRouter from './routes/profiles.js';
import eventsRouter from './routes/events.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/profiles', profilesRouter);
app.use('/api/events', eventsRouter);

const PORT = process.env.PORT || 4000;

async function start() {
  await connectToDatabase();
  app.listen(PORT, () => {
    console.log(`API listen on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Fail to start server', err);
  process.exit(1);
});