import { Request, Response } from 'express';
import { TransactionService } from '../services/transaction.service';
import { createTransactionSchema, updateTransactionSchema } from '../schemas/transaction.schema';
import { prisma } from '../utils/prisma';

const service = new TransactionService();

export class TransactionController {
  async list(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { page, limit, type, categoryId, accountId, search, startDate, endDate } = req.query;

      const result = await service.list({
        userId,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 8,
        type: type as 'INCOME' | 'EXPENSE' | undefined,
        categoryId: categoryId as string | undefined,
        accountId: accountId as string | undefined,
        search: search as string | undefined,
        startDate: startDate as string | undefined,
        endDate: endDate as string | undefined,
      });

      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const parsed = createTransactionSchema.parse(req.body);
      const transaction = await service.create(req.user!.userId, parsed);
      return res.status(201).json(transaction);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
      }
      return res.status(400).json({ message: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const parsed = updateTransactionSchema.parse(req.body);
      const updated = await service.update(req.user!.userId, req.params.id, parsed);
      return res.json(updated);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
      }
      return res.status(400).json({ message: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await service.delete(req.user!.userId, req.params.id);
      return res.status(204).send();
    } catch (error: any) {
      return res.status(404).json({ message: error.message });
    }
  }

  async summary(req: Request, res: Response) {
    try {
      const data = await service.getSummary(req.user!.userId);
      return res.json(data);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  async metadata(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const [accounts, categories] = await Promise.all([
        prisma.account.findMany({ where: { userId } }),
        prisma.category.findMany({
          where: { OR: [{ userId: null }, { userId }] },
          orderBy: { name: 'asc' },
        }),
      ]);
      return res.json({ accounts, categories });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  async toggleStatus(req: Request, res: Response) {
    try {
      const updated = await service.toggleStatus(req.user!.userId, req.params.id);
      return res.json(updated);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }
}