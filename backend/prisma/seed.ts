import { PrismaClient, Role, TransactionType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@granahub.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@granahub.com',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  const defaultCategories = [
    // Receitas
    { name: 'Salário', type: TransactionType.INCOME, color: '#10b981', icon: 'wallet' },
    { name: 'Freelance', type: TransactionType.INCOME, color: '#3b82f6', icon: 'laptop' },
    { name: 'Investimentos', type: TransactionType.INCOME, color: '#8b5cf6', icon: 'trending-up' },

    // Despesas (incluindo as da sua lista)
    { name: 'Lazer', type: TransactionType.EXPENSE, color: '#ec4899', icon: 'gamepad-2' },
    { name: 'Vestuário', type: TransactionType.EXPENSE, color: '#f43f5e', icon: 'shirt' },
    { name: 'Gato', type: TransactionType.EXPENSE, color: '#a855f7', icon: 'cat' },
    { name: 'Transporte', type: TransactionType.EXPENSE, color: '#f59e0b', icon: 'car' },
    { name: 'Tecnologia', type: TransactionType.EXPENSE, color: '#3b82f6', icon: 'cpu' },
    { name: 'Mercado', type: TransactionType.EXPENSE, color: '#10b981', icon: 'shopping-cart' },
    { name: 'Alimento', type: TransactionType.EXPENSE, color: '#ef4444', icon: 'utensils' },
    { name: 'Saúde', type: TransactionType.EXPENSE, color: '#14b8a6', icon: 'heart-pulse' },
    { name: 'Estudos', type: TransactionType.EXPENSE, color: '#6366f1', icon: 'book-open' },
  ];

  for (const cat of defaultCategories) {
    const exists = await prisma.category.findFirst({
      where: { userId: null, name: cat.name, type: cat.type },
    });

    if (!exists) {
      await prisma.category.create({
        data: {
          ...cat,
          userId: null,
        },
      });
    }
  }

  console.log('Seed executado com sucesso:', { admin: admin.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });