import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Grana Hub ✨ | Suas finanças sem estresse',
  description: 'Controle financeiro pessoal fofo, simples e organizado.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${nunito.className} bg-[#FFFDF9] text-slate-700 antialiased`}>
        {children}
      </body>
    </html>
  );
}