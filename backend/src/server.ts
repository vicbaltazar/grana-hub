import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import transactionRoutes from './routes/transaction.routes';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3333;

const allowedOrigins = [
  'http://localhost:3000',
  'https://grana-hub-gamma.vercel.app',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pelo CORS'));
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    message: 'Bem-vindo à API do Grana Hub 🚀',
    health: '/health',
    auth: '/api/auth',
    transactions: '/api/transactions',
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'grana-hub-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
