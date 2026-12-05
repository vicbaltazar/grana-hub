'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { GatinhoMascote, type Humor } from '@/components/GatinhoMascote';
import {
  Sparkles,
  Plus,
  Trash2,
  Pencil,
  Search,
  LogOut,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Layers,
  PieChart,
} from 'lucide-react';

interface Transaction {
  id: string;
  title: string;
  amount: string;
  plannedAmount: string;
  referenceMonth: string;
  paymentMethod: string;
  installments: string;
  type: 'INCOME' | 'EXPENSE';
  status: 'PAID' | 'PENDING';
  date: string;
  category: { id: string; name: string; color: string };
  account: { id: string; name: string };
}

interface CategoryOption {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  color: string;
}

const FALLBACK_CATEGORIES: CategoryOption[] = [
  { id: 'cat-lazer', name: 'Lazer', type: 'EXPENSE', color: '#FADCFE' },
  { id: 'cat-vestuario', name: 'Vestuário', type: 'EXPENSE', color: '#B8AEE3' },
  { id: 'cat-gato', name: 'Gato', type: 'EXPENSE', color: '#838BCC' },
  { id: 'cat-transporte', name: 'Transporte', type: 'EXPENSE', color: '#A4C6E9' },
  { id: 'cat-tecnologia', name: 'Tecnologia', type: 'EXPENSE', color: '#C7F3F6' },
  { id: 'cat-mercado', name: 'Mercado', type: 'EXPENSE', color: '#838BCC' },
  { id: 'cat-alimento', name: 'Alimento', type: 'EXPENSE', color: '#FADCFE' },
  { id: 'cat-saude', name: 'Saúde', type: 'EXPENSE', color: '#C7F3F6' },
  { id: 'cat-estudos', name: 'Estudos', type: 'EXPENSE', color: '#B8AEE3' },
  { id: 'cat-salario', name: 'Salário', type: 'INCOME', color: '#C7F3F6' },
  { id: 'cat-freelance', name: 'Freelance', type: 'INCOME', color: '#A4C6E9' },
  { id: 'cat-investimentos', name: 'Investimentos', type: 'INCOME', color: '#B8AEE3' },
];

const MONTHS = [
  'Nov/2026',
  'Dez/2026',
  'Jan/2027',
  'Fev/2027',
  'Mar/2027',
  'Abr/2027',
  'Mai/2027',
  'Jun/2027',
  'Jul/2027',
  'Ago/2027',
  'Set/2027',
  'Out/2027',
  'Nov/2027',
  'Dez/2027',
];

const inputClass =
  'w-full px-4 py-2.5 rounded-2xl bg-[#FEFDF9] border-2 border-[#B8AEE3]/60 text-[#2E3156] font-bold placeholder:text-[#838BCC]/60 placeholder:font-medium outline-none focus:border-[#838BCC] transition-colors';

const selectClass =
  'w-full px-3.5 py-2.5 rounded-2xl bg-[#FEFDF9] border-2 border-[#B8AEE3]/60 text-[#2E3156] font-bold text-sm outline-none focus:border-[#838BCC] transition-colors cursor-pointer';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [summary, setSummary] = useState({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>(FALLBACK_CATEGORIES);

  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  const [monthlyLimit, setMonthlyLimit] = useState<number>(2500);
  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState('2500');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [plannedAmount, setPlannedAmount] = useState('');
  const [amount, setAmount] = useState('');
  const [referenceMonth, setReferenceMonth] = useState('Dez/2026');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [installments, setInstallments] = useState('À vista');
  const [status, setStatus] = useState<'PAID' | 'PENDING'>('PAID');
  const [date, setDate] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const showToast = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    setTimeout(() => setToast(null), 3200);
  };

  const getTodayLocal = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
  };

  useEffect(() => {
    setDate(getTodayLocal());
    const savedLimit = localStorage.getItem('@granahub:monthlyLimit');
    if (savedLimit) {
      const parsed = Number(savedLimit);
      if (!Number.isNaN(parsed) && parsed > 0) {
        setMonthlyLimit(parsed);
        setLimitInput(String(parsed));
      }
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [summaryRes, txRes, metaRes] = await Promise.all([
        api.get('/transactions/summary'),
        api.get('/transactions', {
          params: {
            page,
            limit: 10,
            type: filterType || undefined,
            search: search || undefined,
          },
        }),
        api.get('/transactions/metadata'),
      ]);

      setSummary(summaryRes.data);
      setTransactions(txRes.data.data);
      setTotalPages(txRes.data.meta.totalPages);
      setAccounts(metaRes.data.accounts);

      const apiCats: CategoryOption[] = metaRes.data.categories || [];
      const mergedCats = [...apiCats];
      for (const fb of FALLBACK_CATEGORIES) {
        if (
          !mergedCats.some(
            (c) => c.name.toLowerCase() === fb.name.toLowerCase() && c.type === fb.type
          )
        ) {
          mergedCats.push(fb);
        }
      }
      setCategories(mergedCats);

      if (metaRes.data.accounts.length > 0 && !accountId) {
        setAccountId(metaRes.data.accounts[0].id);
      }
      if (mergedCats.length > 0 && !categoryId) {
        const defaultCat = mergedCats.find((c) => c.type === 'EXPENSE') || mergedCats[0];
        if (defaultCat) setCategoryId(defaultCat.id);
      }
    } catch (err: any) {
      console.error('Erro ao carregar dashboard:', err.response?.data || err.message);
      const msg = err.response?.data?.message || '';
      if (err.response?.status === 401 || msg.toLowerCase().includes('token')) {
        localStorage.removeItem('@granahub:token');
        localStorage.removeItem('@granahub:user');
        router.push('/login');
      }
    }
  }, [page, filterType, search, router, accountId, categoryId]);

  useEffect(() => {
    const savedUser = localStorage.getItem('@granahub:user');
    const token = localStorage.getItem('@granahub:token');
    if (!token) {
      router.push('/login');
      return;
    }
    if (savedUser) setUser(JSON.parse(savedUser));
    loadData();
  }, [loadData, router]);

  function openNewModal() {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setPlannedAmount('');
    setReferenceMonth('Dez/2026');
    setPaymentMethod('Pix');
    setInstallments('À vista');
    setStatus('PAID');
    setDate(getTodayLocal());
    setType('EXPENSE');
    const firstCat = categories.find((c) => c.type === 'EXPENSE');
    if (firstCat) setCategoryId(firstCat.id);
    setIsModalOpen(true);
  }

  function openEditModal(tx: Transaction) {
    setEditingId(tx.id);
    setTitle(tx.title);
    setAmount(String(tx.amount));
    setPlannedAmount(String(tx.plannedAmount || tx.amount));
    setReferenceMonth(tx.referenceMonth || 'Dez/2026');
    setPaymentMethod(tx.paymentMethod || 'Pix');
    setInstallments(tx.installments || 'À vista');
    setStatus(tx.status);
    setDate(new Date(tx.date).toISOString().split('T')[0]);
    setType(tx.type);
    setAccountId(tx.account.id);
    setCategoryId(tx.category.id);
    setIsModalOpen(true);
  }

  function handleSaveLimit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(limitInput.replace(',', '.'));
    if (!Number.isNaN(parsed) && parsed > 0) {
      setMonthlyLimit(parsed);
      localStorage.setItem('@granahub:monthlyLimit', String(parsed));
      showToast('Limite mensal atualizado ✨');
    }
    setIsEditingLimit(false);
  }

  async function handleSaveTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId || !accountId || saving) return;

    setSaving(true);
    try {
      const realVal = parseFloat(amount || '0');
      const prevVal = parseFloat(plannedAmount || amount || '0');
      const chosenDate = date
        ? new Date(`${date}T12:00:00`).toISOString()
        : new Date().toISOString();

      const payload = {
        title,
        amount: realVal,
        plannedAmount: prevVal,
        referenceMonth,
        paymentMethod,
        installments,
        status,
        date: chosenDate,
        type,
        accountId,
        categoryId,
      };

      if (editingId) {
        await api.put(`/transactions/${editingId}`, payload);
        showToast('Lançamento atualizado com sucesso! ✨');
      } else {
        await api.post('/transactions', payload);
        showToast('Novo lançamento guardado! 🌸');
      }

      setIsModalOpen(false);
      setEditingId(null);
      loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Erro ao guardar lançamento.', 'err');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(id: string) {
    try {
      await api.patch(`/transactions/${id}/status`);
      loadData();
    } catch {
      showToast('Não foi possível alterar o estado.', 'err');
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/transactions/${id}`);
      showToast('Lançamento removido.');
      loadData();
    } catch {
      showToast('Erro ao eliminar lançamento.', 'err');
    }
  }

  function handleLogout() {
    localStorage.removeItem('@granahub:token');
    localStorage.removeItem('@granahub:user');
    router.push('/login');
  }

  const formatBRL = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const filteredCategories = categories.filter((c) => c.type === type);

  const visibleTransactions = useMemo(() => {
    if (!filterMonth) return transactions;
    return transactions.filter((t) => (t.referenceMonth || 'Dez/2026') === filterMonth);
  }, [transactions, filterMonth]);

  const categoryBreakdown = useMemo(() => {
    const expenses = visibleTransactions.filter((t) => t.type === 'EXPENSE');
    const total = expenses.reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const map = new Map<string, { name: string; value: number }>();

    for (const tx of expenses) {
      const curr = map.get(tx.category.name) || { name: tx.category.name, value: 0 };
      curr.value += Number(tx.amount || 0);
      map.set(tx.category.name, curr);
    }

    return Array.from(map.values())
      .sort((a, b) => b.value - a.value)
      .map((item) => ({
        ...item,
        percent: total > 0 ? Math.round((item.value / total) * 100) : 0,
      }));
  }, [visibleTransactions]);

  const budgetBase = monthlyLimit > 0 ? monthlyLimit : 2500;
  const usagePercent = Math.min(Math.round((summary.monthlyExpense / budgetBase) * 100), 100);

  const getCatState = () => {
    if (summary.monthlyExpense > budgetBase) {
      return {
        humor: 'panico' as Humor,
        balao: 'Socorro! 🙀',
        title: 'Gatinho em Pânico Total!',
        message: `Os gastos (${formatBRL(summary.monthlyExpense)}) ultrapassaram o limite de ${formatBRL(
          budgetBase
        )}! Hora de segurar o cartão.`,
        bg: 'from-[#FADCFE] via-[#FEFDF9] to-[#B8AEE3]/45 border-[#838BCC]',
        barColor: 'bg-gradient-to-r from-[#838BCC] to-[#5E65A8]',
        badge: 'bg-[#FADCFE] text-[#2E3156] border border-[#838BCC]/40',
      };
    }
    if (usagePercent >= 75) {
      return {
        humor: 'preocupado' as Humor,
        balao: 'Ai, ai... segura!',
        title: 'Gatinho Preocupado & a Suar Frio',
        message: `Atenção! Já usaste ${usagePercent}% de ${formatBRL(
          budgetBase
        )}. Vamos travar nos mimos!`,
        bg: 'from-[#FADCFE]/85 via-[#FEFDF9] to-[#A4C6E9]/45 border-[#B8AEE3]',
        barColor: 'bg-gradient-to-r from-[#B8AEE3] to-[#838BCC]',
        badge: 'bg-[#FADCFE] text-[#2E3156]',
      };
    }
    if (usagePercent >= 40) {
      return {
        humor: 'atento' as Humor,
        balao: 'Estou de olho ✦',
        title: 'Gatinho de Olho nas Moedas',
        message: `Tudo a correr bem (${usagePercent}% de ${formatBRL(
          budgetBase
        )} usado). Continua a registar cada cêntimo!`,
        bg: 'from-[#A4C6E9]/45 via-[#FEFDF9] to-[#B8AEE3]/40 border-[#A4C6E9]',
        barColor: 'bg-gradient-to-r from-[#A4C6E9] to-[#838BCC]',
        badge: 'bg-[#A4C6E9]/40 text-[#2E3156]',
      };
    }
    return {
      humor: 'feliz' as Humor,
      balao: 'Prrr, está lindo ♡',
      title: 'Gatinho Super Feliz & Tranquilo!',
      message: `Apenas ${usagePercent}% de ${formatBRL(
        budgetBase
      )} usados! O teu mealheiro está a ronronar de alegria.`,
      bg: 'from-[#C7F3F6]/75 via-[#FEFDF9] to-[#A4C6E9]/35 border-[#C7F3F6]',
      barColor: 'bg-gradient-to-r from-[#A4C6E9] via-[#838BCC] to-[#B8AEE3]',
      badge: 'bg-[#C7F3F6] text-[#2E3156]',
    };
  };

  const cat = getCatState();

  return (
    <div className="min-h-screen bg-[#FEFDF9] pb-16 text-[#2E3156]">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg border-2 text-xs font-extrabold transition-all ${
            toast.kind === 'ok'
              ? 'bg-[#C7F3F6] border-[#838BCC] text-[#2E3156]'
              : 'bg-[#FADCFE] border-[#838BCC] text-[#2E3156]'
          }`}
        >
          {toast.text}
        </div>
      )}

      <header className="bg-[#FEFDF9]/90 backdrop-blur-md border-b-2 border-[#B8AEE3]/40 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FADCFE] border border-[#B8AEE3] text-[#838BCC] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-[#2E3156] flex items-center gap-1">
              Grana Hub <Sparkles className="w-4 h-4 text-[#838BCC]" />
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-[#2E3156]/80 hidden sm:inline">
              Olá, <strong className="text-[#838BCC]">{user?.name || 'Visitante'}</strong> ✨
            </span>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-[#838BCC] hover:bg-[#FADCFE] transition-all cursor-pointer"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        <div
          className={`relative mt-20 bg-gradient-to-r ${cat.bg} border-2 rounded-[2rem] p-6 shadow-sm transition-all duration-500`}
        >
          <GatinhoMascote
            humor={cat.humor}
            className="absolute right-5 sm:right-12 bottom-[calc(100%-9px)] w-24 sm:w-28"
          />
          <div
            aria-hidden="true"
            className="absolute right-32 sm:right-44 bottom-[calc(100%+12px)] bg-[#FEFDF9] border-2 border-[#B8AEE3] rounded-2xl rounded-br-sm px-3 py-1.5 text-xs font-extrabold text-[#2E3156] shadow-sm whitespace-nowrap"
          >
            {cat.balao}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-[#2E3156]">{cat.title}</h2>
                <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${cat.badge}`}>
                  {usagePercent}% usado
                </span>
              </div>
              <p className="text-sm text-[#2E3156]/80 font-semibold">{cat.message}</p>
            </div>

            <button
              onClick={openNewModal}
              className="px-5 py-3 rounded-2xl bg-[#838BCC] hover:bg-[#6E77BD] active:scale-[0.98] text-[#FEFDF9] font-extrabold text-sm shadow-lg shadow-[#B8AEE3]/50 flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all"
            >
              <Plus className="w-5 h-5" /> Novo Lançamento
            </button>
          </div>

          <div className="mt-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#2E3156]">
              <span>Termómetro de Gastos do Mês</span>
              <div className="flex items-center gap-2">
                <span>
                  {formatBRL(summary.monthlyExpense)} de {formatBRL(budgetBase)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLimitInput(String(monthlyLimit));
                    setIsEditingLimit((v) => !v);
                  }}
                  className="px-2.5 py-0.5 rounded-lg bg-[#FEFDF9] hover:bg-[#FADCFE] border border-[#B8AEE3] text-[11px] font-extrabold text-[#838BCC] cursor-pointer transition-colors"
                >
                  {isEditingLimit ? 'Fechar' : 'Editar limite'}
                </button>
              </div>
            </div>

            {isEditingLimit && (
              <form onSubmit={handleSaveLimit} className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  className="w-36 px-3 py-1.5 rounded-xl bg-[#FEFDF9] border-2 border-[#B8AEE3] text-xs font-extrabold text-[#2E3156] outline-none focus:border-[#838BCC]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#838BCC] hover:bg-[#6E77BD] text-[#FEFDF9] text-xs font-extrabold cursor-pointer"
                >
                  Guardar
                </button>
              </form>
            )}

            <div className="w-full h-4 bg-[#FEFDF9] border border-[#B8AEE3]/50 rounded-full p-0.5 overflow-hidden shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-700 ${cat.barColor}`}
                style={{ width: `${Math.max(usagePercent, 4)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-[#FEFDF9] to-[#A4C6E9]/25 rounded-3xl p-6 border-2 border-[#A4C6E9] shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#838BCC]">
              Saldo Total
            </p>
            <p className="text-3xl font-extrabold text-[#2E3156] mt-2">
              {formatBRL(summary.totalBalance)}
            </p>
            <span className="inline-block mt-2 text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#A4C6E9]/40 text-[#2E3156]">
              Carteira Principal
            </span>
          </div>

          <div className="bg-gradient-to-br from-[#FEFDF9] to-[#C7F3F6]/45 rounded-3xl p-6 border-2 border-[#C7F3F6] shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#838BCC]">
                Receitas do Mês
              </p>
              <span className="p-2 rounded-xl bg-[#C7F3F6] text-[#2E3156]">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[#2E3156] mt-2">
              {formatBRL(summary.monthlyIncome)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#FEFDF9] to-[#FADCFE]/55 rounded-3xl p-6 border-2 border-[#FADCFE] shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#838BCC]">
                Despesas do Mês
              </p>
              <span className="p-2 rounded-xl bg-[#FADCFE] text-[#2E3156]">
                <TrendingDown className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[#2E3156] mt-2">
              {formatBRL(summary.monthlyExpense)}
            </p>
          </div>
        </div>

        {categoryBreakdown.length > 0 && (
          <div className="bg-[#FEFDF9] rounded-3xl p-6 border-2 border-[#B8AEE3]/60 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#B8AEE3]/35 text-[#838BCC]">
                <PieChart className="w-4 h-4" />
              </span>
              <h2 className="text-base font-extrabold text-[#2E3156]">
                Onde o dinheiro está a ir ✨
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categoryBreakdown.map((item, idx) => {
                const barPalette = [
                  'bg-[#838BCC]',
                  'bg-[#B8AEE3]',
                  'bg-[#A4C6E9]',
                  'bg-[#FADCFE]',
                ];
                return (
                  <div
                    key={item.name}
                    className="p-3.5 rounded-2xl bg-white border border-[#B8AEE3]/50 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#2E3156]">
                      <span>{item.name}</span>
                      <span className="text-[#838BCC]">{item.percent}%</span>
                    </div>
                    <p className="text-sm font-extrabold text-[#2E3156]">
                      {formatBRL(item.value)}
                    </p>
                    <div className="w-full h-2 rounded-full bg-[#FEFDF9] border border-[#B8AEE3]/40 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barPalette[idx % barPalette.length]}`}
                        style={{ width: `${Math.max(item.percent, 8)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-[#FEFDF9] rounded-3xl p-6 border-2 border-[#B8AEE3]/60 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#2E3156]">
                Controlo Detalhado de Lançamentos 📋
              </h2>
              <p className="text-xs font-semibold text-[#838BCC]">
                Clica no estado para alternar Pago/Pendente ou no lápis para editar
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#838BCC] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Pesquisar descrição..."
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  className="pl-9 pr-4 py-2 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 text-[#2E3156] font-bold placeholder:text-[#838BCC]/60 placeholder:font-medium text-sm outline-none focus:border-[#838BCC]"
                />
              </div>

              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="px-3.5 py-2 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 text-sm font-bold text-[#2E3156] outline-none focus:border-[#838BCC] cursor-pointer"
              >
                <option value="">Todos os meses</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={filterType}
                onChange={(e) => {
                  setPage(1);
                  setFilterType(e.target.value);
                }}
                className="px-3.5 py-2 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 text-sm font-bold text-[#2E3156] outline-none focus:border-[#838BCC] cursor-pointer"
              >
                <option value="">Todos os tipos</option>
                <option value="INCOME">Receitas</option>
                <option value="EXPENSE">Despesas</option>
              </select>
            </div>
          </div>

          {visibleTransactions.length === 0 ? (
            <div className="text-center py-12 text-[#838BCC]">
              <p className="font-extrabold text-[#2E3156]">
                Nenhum movimento encontrado por aqui 🌸
              </p>
              <p className="text-xs font-semibold mt-1">
                Clica em &ldquo;Novo Lançamento&rdquo; para começar!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border-2 border-[#B8AEE3]/50 bg-white">
              <table className="w-full text-left border-collapse min-w-[1020px]">
                <thead>
                  <tr className="bg-[#B8AEE3]/35 text-[11px] font-extrabold uppercase tracking-wider text-[#2E3156] border-b border-[#B8AEE3]/50">
                    <th className="py-3.5 px-3">Data</th>
                    <th className="py-3.5 px-3">Mês Ref.</th>
                    <th className="py-3.5 px-3">Categoria</th>
                    <th className="py-3.5 px-3">Descrição da Despesa</th>
                    <th className="py-3.5 px-3 text-right">Valor Previsto</th>
                    <th className="py-3.5 px-3 text-right">Valor Realizado</th>
                    <th className="py-3.5 px-3 text-right">Desvio (Real - Prev)</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 px-3">Método Pag.</th>
                    <th className="py-3.5 px-3">Parcelado</th>
                    <th className="py-3.5 px-3 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#B8AEE3]/30 text-sm">
                  {visibleTransactions.map((tx) => {
                    const prev = Number(tx.plannedAmount || 0);
                    const real = Number(tx.amount || 0);
                    const deviation = real - prev;

                    return (
                      <tr key={tx.id} className="hover:bg-[#FADCFE]/25 transition-colors">
                        <td className="py-3 px-3 text-xs font-bold text-[#2E3156] whitespace-nowrap">
                          {new Date(tx.date).toLocaleDateString('pt-BR')}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-xl bg-[#A4C6E9]/35 text-[#2E3156] text-xs font-extrabold">
                            {tx.referenceMonth || 'Dez/2026'}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold text-[#2E3156] bg-[#FEFDF9] border border-[#B8AEE3]">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[#838BCC]/40"
                              style={{ backgroundColor: tx.category.color }}
                            />
                            {tx.category.name}
                          </span>
                        </td>

                        <td className="py-3 px-3 font-extrabold text-[#2E3156]">{tx.title}</td>

                        <td className="py-3 px-3 text-right font-bold text-[#2E3156]/75 whitespace-nowrap">
                          {formatBRL(prev)}
                        </td>

                        <td className="py-3 px-3 text-right font-extrabold whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-xl ${
                              tx.type === 'INCOME'
                                ? 'bg-[#C7F3F6] text-[#2E3156]'
                                : 'bg-[#FADCFE] text-[#2E3156]'
                            }`}
                          >
                            {tx.type === 'INCOME' ? '+' : '-'} {formatBRL(real)}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span
                            className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                              deviation === 0
                                ? 'bg-[#FEFDF9] border border-[#B8AEE3]/50 text-[#2E3156]'
                                : deviation > 0
                                ? 'bg-[#FADCFE] text-[#2E3156]'
                                : 'bg-[#C7F3F6] text-[#2E3156]'
                            }`}
                          >
                            {deviation > 0 ? `+${formatBRL(deviation)}` : formatBRL(deviation)}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <button
                            onClick={() => handleToggleStatus(tx.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                              tx.status === 'PAID'
                                ? 'bg-[#C7F3F6] text-[#2E3156] hover:bg-[#A4C6E9]/60'
                                : 'bg-[#FADCFE] text-[#2E3156] hover:bg-[#B8AEE3]/60'
                            }`}
                          >
                            {tx.status === 'PAID' ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#838BCC]" /> Pago
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5 text-[#838BCC]" /> Pendente
                              </>
                            )}
                          </button>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E3156]">
                            <CreditCard className="w-3.5 h-3.5 text-[#838BCC]" />
                            {tx.paymentMethod || 'Pix'}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E3156]/80">
                            <Layers className="w-3.5 h-3.5 text-[#838BCC]" />
                            {tx.installments || 'À vista'}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(tx)}
                              className="p-1.5 rounded-xl text-[#838BCC] hover:bg-[#A4C6E9]/40 transition-all cursor-pointer"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(tx.id)}
                              className="p-1.5 rounded-xl text-[#838BCC] hover:bg-[#FADCFE] transition-all cursor-pointer"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-[#B8AEE3]/30 text-xs font-extrabold text-[#2E3156]">
              <span>
                Página {page} de {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-2 rounded-xl bg-[#B8AEE3]/30 disabled:opacity-40 hover:bg-[#838BCC] hover:text-[#FEFDF9] cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-2 rounded-xl bg-[#B8AEE3]/30 disabled:opacity-40 hover:bg-[#838BCC] hover:text-[#FEFDF9] cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#2E3156]/35 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#FEFDF9] rounded-[2rem] p-6 w-full max-w-lg border-2 border-[#B8AEE3] shadow-2xl space-y-4 my-8 text-[#2E3156]">
            <h3 className="text-xl font-extrabold text-[#2E3156]">
              {editingId ? 'Editar Lançamento ✏️' : 'Novo Lançamento ✨'}
            </h3>

            <div className="grid grid-cols-2 gap-2 p-1 bg-[#B8AEE3]/25 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setType('EXPENSE');
                  const first = categories.find((c) => c.type === 'EXPENSE');
                  if (first) setCategoryId(first.id);
                }}
                className={`py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                  type === 'EXPENSE'
                    ? 'bg-[#FADCFE] text-[#2E3156] border border-[#838BCC]/40 shadow-xs'
                    : 'text-[#838BCC]'
                }`}
              >
                Despesa
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('INCOME');
                  const first = categories.find((c) => c.type === 'INCOME');
                  if (first) setCategoryId(first.id);
                }}
                className={`py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                  type === 'INCOME'
                    ? 'bg-[#C7F3F6] text-[#2E3156] border border-[#838BCC]/40 shadow-xs'
                    : 'text-[#838BCC]'
                }`}
              >
                Receita
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-3">
              <div>
                <label className="text-xs font-extrabold text-[#2E3156] ml-1">
                  Descrição da Despesa / Receita
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mercado, Petisco do gato, Salário..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Data</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Mês Ref.</label>
                  <select
                    value={referenceMonth}
                    onChange={(e) => setReferenceMonth(e.target.value)}
                    className={selectClass}
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">
                    Valor Previsto (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    value={plannedAmount}
                    onChange={(e) => setPlannedAmount(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">
                    Valor Realizado (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0,00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Categoria</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={selectClass}
                  >
                    {filteredCategories.map((catItem) => (
                      <option key={catItem.id} value={catItem.id}>
                        {catItem.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'PAID' | 'PENDING')}
                    className={selectClass}
                  >
                    <option value="PAID">Pago / Recebido</option>
                    <option value="PENDING">Pendente</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Método Pag.</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className={selectClass}
                  >
                    <option value="Pix">Pix</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Boleto">Boleto</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#2E3156] ml-1">Parcelado</label>
                  <input
                    type="text"
                    placeholder="Ex: À vista, 1/3, 2/10..."
                    value={installments}
                    onChange={(e) => setInstallments(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-[#B8AEE3]/30 hover:bg-[#B8AEE3]/50 text-[#2E3156] font-extrabold text-sm cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-2xl bg-[#838BCC] hover:bg-[#6E77BD] disabled:opacity-50 text-[#FEFDF9] font-extrabold text-sm shadow-md shadow-[#B8AEE3]/50 cursor-pointer transition-colors"
                >
                  {saving ? 'A guardar...' : editingId ? 'Atualizar' : 'Guardar Lançamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}