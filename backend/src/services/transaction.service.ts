import { prisma } from '../utils/prisma';
import { Prisma } from '@prisma/client';

interface ListFilters {
  userId: string;
  page?: number;
  limit?: number;
  type?: 'INCOME' | 'EXPENSE';
  categoryId?: string;
  accountId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

const MONTH_NAMES = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function addMonthsToReference(refMonth: string, offset: number): string {
  const [mStr, yStr] = (refMonth || '').split('/');
  const monthIdx = MONTH_NAMES.findIndex(
    (m) => m.toLowerCase() === (mStr || '').toLowerCase()
  );
  const year = parseInt(yStr, 10);

  if (monthIdx === -1 || Number.isNaN(year)) return refMonth || 'Dez/2026';

  const totalMonths = year * 12 + monthIdx + offset;
  const newYear = Math.floor(totalMonths / 12);
  const newMonthIdx = totalMonths % 12;
  return `${MONTH_NAMES[newMonthIdx]}/${newYear}`;
}

function addMonthsToDate(baseDate: Date, offset: number): Date {
  const d = new Date(baseDate);
  d.setMonth(d.getMonth() + offset);
  return d;
}

function parseInstallments(raw?: string): { start: number; total: number } {
  const text = (raw || '').trim();
  const slashMatch = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (slashMatch) {
    const start = Math.max(1, parseInt(slashMatch[1], 10));
    const total = Math.max(start, parseInt(slashMatch[2], 10));
    return { start, total };
  }
  const timesMatch = text.match(/^(\d+)\s*x?$/i);
  if (timesMatch) {
    const total = Math.max(1, parseInt(timesMatch[1], 10));
    return { start: 1, total };
  }
  return { start: 1, total: 1 };
}

export class TransactionService {
  async list({
    userId,
    page = 1,
    limit = 8,
    type,
    categoryId,
    accountId,
    search,
    startDate,
    endDate,
  }: ListFilters) {
    const where: Prisma.TransactionWhereInput = { userId };

    if (type) where.type = type;
    if (categoryId) where.categoryId = categoryId;
    if (accountId) where.accountId = accountId;
    if (search) {
      where.title = { contains: search };
    }
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, color: true, icon: true } },
          account: { select: { id: true, name: true, type: true } },
        },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    return {
      data: transactions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async create(userId: string, data: any) {
    return prisma.$transaction(async (tx) => {
      const account = await tx.account.findFirst({
        where: { id: data.accountId, userId },
      });

      if (!account) {
        throw new Error('Conta não encontrada.');
      }

      const { start, total } = parseInstallments(data.installments);
      const baseDate = data.date ? new Date(data.date) : new Date();
      const baseRefMonth = data.referenceMonth || 'Dez/2026';
      const isInstallmentPlan = total > 1;

      const createdTransactions = [];

      for (let current = start; current <= total; current++) {
        const offset = current - start;
        const installmentLabel = isInstallmentPlan
          ? `${current}/${total}`
          : data.installments || 'À vista';
        const installmentStatus = offset === 0 ? data.status || 'PAID' : 'PENDING';

        const transaction = await tx.transaction.create({
          data: {
            userId,
            accountId: data.accountId,
            categoryId: data.categoryId,
            title: data.title,
            amount: data.amount,
            plannedAmount: data.plannedAmount ?? data.amount,
            referenceMonth: addMonthsToReference(baseRefMonth, offset),
            paymentMethod: data.paymentMethod || 'Pix',
            installments: installmentLabel,
            type: data.type,
            status: installmentStatus,
            date: addMonthsToDate(baseDate, offset),
            notes: data.notes,
          },
          include: {
            category: true,
            account: true,
          },
        });

        if (installmentStatus === 'PAID') {
          const delta = data.type === 'INCOME' ? Number(data.amount) : -Number(data.amount);
          await tx.account.update({
            where: { id: data.accountId },
            data: { balance: { increment: delta } },
          });
        }

        createdTransactions.push(transaction);
      }

      return createdTransactions[0];
    });
  }

  async update(userId: string, id: string, data: any) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.transaction.findFirst({ where: { id, userId } });
      if (!existing) throw new Error('Transação não encontrada.');

      if (existing.status === 'PAID') {
        const oldDelta =
          existing.type === 'INCOME' ? -Number(existing.amount) : Number(existing.amount);
        await tx.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: oldDelta } },
        });
      }

      const newType = data.type ?? existing.type;
      const newStatus = data.status ?? existing.status;
      const newAmount = data.amount !== undefined ? Number(data.amount) : Number(existing.amount);
      const newAccountId = data.accountId ?? existing.accountId;

      const updated = await tx.transaction.update({
        where: { id },
        data: {
          title: data.title ?? existing.title,
          amount: newAmount,
          plannedAmount:
            data.plannedAmount !== undefined ? Number(data.plannedAmount) : existing.plannedAmount,
          referenceMonth: data.referenceMonth ?? existing.referenceMonth,
          paymentMethod: data.paymentMethod ?? existing.paymentMethod,
          installments: data.installments ?? existing.installments,
          type: newType,
          status: newStatus,
          date: data.date ? new Date(data.date) : existing.date,
          accountId: newAccountId,
          categoryId: data.categoryId ?? existing.categoryId,
        },
        include: { category: true, account: true },
      });

      if (newStatus === 'PAID') {
        const newDelta = newType === 'INCOME' ? newAmount : -newAmount;
        await tx.account.update({
          where: { id: newAccountId },
          data: { balance: { increment: newDelta } },
        });
      }

      return updated;
    });
  }

  async toggleStatus(userId: string, id: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.transaction.findFirst({ where: { id, userId } });
      if (!existing) throw new Error('Transação não encontrada.');

      const newStatus = existing.status === 'PAID' ? 'PENDING' : 'PAID';
      const sign = newStatus === 'PAID' ? 1 : -1;
      const delta =
        existing.type === 'INCOME'
          ? sign * Number(existing.amount)
          : -sign * Number(existing.amount);

      await tx.account.update({
        where: { id: existing.accountId },
        data: { balance: { increment: delta } },
      });

      return tx.transaction.update({
        where: { id },
        data: { status: newStatus },
      });
    });
  }

  async delete(userId: string, id: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.transaction.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        throw new Error('Transação não encontrada.');
      }

      if (existing.status === 'PAID') {
        const reverseDelta =
          existing.type === 'INCOME' ? -Number(existing.amount) : Number(existing.amount);
        await tx.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: reverseDelta } },
        });
      }

      await tx.transaction.delete({ where: { id } });
      return { deleted: true };
    });
  }

  async getSummary(userId: string) {
    const accounts = await prisma.account.findMany({ where: { userId } });
    const totalBalance = accounts.reduce((acc, item) => acc + Number(item.balance), 0);

    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const monthlyTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        status: 'PAID',
        date: { gte: firstDay, lte: lastDay },
      },
    });

    const monthlyIncome = monthlyTransactions
      .filter((t) => t.type === 'INCOME')
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const monthlyExpense = monthlyTransactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((acc, t) => acc + Number(t.amount), 0);

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      accounts,
    };
  }
}