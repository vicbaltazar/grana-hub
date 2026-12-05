'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Sparkles, Wallet, Heart, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { name, email, password } : { email, password };

      const { data } = await api.post(endpoint, payload);

      localStorage.setItem('@granahub:token', data.accessToken);
      localStorage.setItem('@granahub:user', JSON.stringify(data.user));

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ops! Algo correu mal. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#FADCFE]/65 via-[#FEFDF9] to-[#C7F3F6]/65 text-[#2E3156]">
      <div className="w-full max-w-md bg-[#FEFDF9]/95 backdrop-blur-md rounded-[2rem] p-8 shadow-[0_20px_50px_rgba(131,139,204,0.18)] border-2 border-[#B8AEE3]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FADCFE] border border-[#B8AEE3] text-[#838BCC] mb-4 shadow-inner">
            <Wallet className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#2E3156] flex items-center justify-center gap-2">
            Grana Hub <Sparkles className="w-6 h-6 text-[#838BCC]" />
          </h1>
          <p className="text-sm font-semibold text-[#2E3156]/75 mt-1">
            {isRegister
              ? 'Cria a tua carteira e organiza os teus planos ✨'
              : 'Que bom ver-te de volta! Vamos cuidar do teu dinheiro?'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#B8AEE3]/25 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-2 text-sm font-extrabold rounded-xl transition-all cursor-pointer ${
              !isRegister
                ? 'bg-[#FEFDF9] text-[#838BCC] shadow-sm border border-[#B8AEE3]/50'
                : 'text-[#2E3156]/70 hover:text-[#838BCC]'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-2 text-sm font-extrabold rounded-xl transition-all cursor-pointer ${
              isRegister
                ? 'bg-[#FEFDF9] text-[#838BCC] shadow-sm border border-[#B8AEE3]/50'
                : 'text-[#2E3156]/70 hover:text-[#838BCC]'
            }`}
          >
            Criar Conta
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FADCFE] border border-[#838BCC]/50 text-[#2E3156] text-sm text-center font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#838BCC] mb-1.5 ml-1">
                O teu Nome
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Vitória"
                className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 focus:border-[#838BCC] outline-none transition-all text-[#2E3156] font-bold placeholder:text-[#838BCC]/60 placeholder:font-medium"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#838BCC] mb-1.5 ml-1">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 focus:border-[#838BCC] outline-none transition-all text-[#2E3156] font-bold placeholder:text-[#838BCC]/60 placeholder:font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#838BCC] mb-1.5 ml-1">
              Palavra-passe
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#B8AEE3]/60 focus:border-[#838BCC] outline-none transition-all text-[#2E3156] font-bold placeholder:text-[#838BCC]/60 placeholder:font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-2xl bg-[#838BCC] hover:bg-[#6E77BD] active:scale-[0.98] text-[#FEFDF9] font-extrabold shadow-lg shadow-[#B8AEE3]/50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'A carregar...' : isRegister ? 'Começar agora' : 'Entrar no painel'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <p className="text-center text-xs font-semibold text-[#838BCC] mt-6 flex items-center justify-center gap-1">
          Feito com <Heart className="w-3.5 h-3.5 text-[#838BCC] fill-[#FADCFE]" /> para as tuas finanças
        </p>
      </div>
    </div>
  );
}