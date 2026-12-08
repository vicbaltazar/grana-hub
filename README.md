# Grana Hub

Aplicação web full-stack para gestão financeira pessoal, autenticação e controle de transações.

## Stack

* **Frontend:** Next.js, React, Tailwind CSS (Vercel)
* **Backend:** Node.js, Express, TypeScript, Prisma ORM (v6), Zod, bcryptjs, JWT (Render)
* **Banco de Dados:** PostgreSQL (Neon)

## Variáveis de Ambiente

* **Backend (`backend/.env` / Render):** `DATABASE_URL`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`
* **Frontend (`.env.local` / Vercel):** `NEXT_PUBLIC_API_URL` (ex.: `https://grana-hub-api.onrender.com/api`)

## Como Executar

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev

# Frontend (na raiz do projeto)
npm install
npm run dev
