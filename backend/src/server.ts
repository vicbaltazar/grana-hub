import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import transactionRoutes from './routes/transaction.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3333;

app.use(cors());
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

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});