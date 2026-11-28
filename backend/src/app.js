// backend/src/app.js
import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', healthRouter);

export default app;
