import { z } from 'zod';

export const createTransactionSchema = z.object({
  title: z.string().min(2, 'A descrição deve ter pelo menos 2 caracteres'),
  amount: z.coerce.number().min(0, 'O valor realizado não pode ser negativo'),
  plannedAmount: z.coerce.number().min(0).default(0),
  referenceMonth: z.string().min(1).default('Dez/2026'),
  paymentMethod: z.string().min(1).default('Pix'),
  installments: z.string().min(1).default('À vista'),
  type: z.enum(['INCOME', 'EXPENSE']),
  status: z.enum(['PAID', 'PENDING']).default('PAID'),
  date: z.string().optional(),
  accountId: z.string().uuid('Conta inválida'),
  categoryId: z.string().uuid('Categoria inválida'),
  notes: z.string().optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();