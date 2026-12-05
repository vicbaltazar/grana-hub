'use client';

export type Humor = 'feliz' | 'atento' | 'preocupado' | 'panico';

const TRACO = '#393B63';
const PELO = '#FEFDF9';
const ROSA_PALETA = '#FADCFE';
const LAVANDA = '#B8AEE3';
const INDIGO = '#838BCC';

const css = `
.gato { animation: gato-bob 5s ease-in-out infinite; overflow: visible; }
.gato-orelha { transform-origin: 30px 28px; animation: gato-orelha 7s ease-in-out infinite; }
.gato-panico { animation: gato-tremer .35s linear infinite; }
.gato-gota { animation: gato-gota 1.6s ease-in infinite; }
.gato-brilho { animation: gato-brilho 2.2s ease-in-out infinite; transform-origin: center; }
@keyframes gato-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes gato-orelha { 0%, 90%, 100% { transform: rotate(0); } 93% { transform: rotate(-9deg); } 96% { transform: rotate(3deg); } }
@keyframes gato-tremer { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-2px); } 75% { transform: translateX(2px); } }
@keyframes gato-gota { 0% { opacity: 0; transform: translateY(-4px); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(12px); } }
@keyframes gato-brilho { 0%, 100% { opacity: 0.5; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.08); } }
@media (prefers-reduced-motion: reduce) { .gato, .gato-orelha, .gato-gota, .gato-brilho { animation: none; } }
`;

function Olhos({ humor }: { humor: Humor }) {
  if (humor === 'feliz') {
    return (
      <>
        <path d="M38 58 Q44 49 51 58 M69 58 Q76 49 82 58" fill="none" />
        <g className="gato-brilho" fill={INDIGO} stroke="none">
          <circle cx="14" cy="34" r="3" />
          <circle cx="106" cy="48" r="2.6" />
        </g>
      </>
    );
  }
  const r = humor === 'panico' ? 8 : humor === 'atento' ? 6 : 5.5;
  return (
    <>
      <circle cx="44" cy="55" r={r} fill={TRACO} />
      <circle cx="76" cy="55" r={r} fill={TRACO} />
      <g fill="#fff" stroke="none">
        <circle cx="46" cy="52.5" r="2.2" />
        <circle cx="78" cy="52.5" r="2.2" />
        {humor === 'atento' && (
          <>
            <circle cx="42" cy="57.5" r="1.2" />
            <circle cx="74" cy="57.5" r="1.2" />
          </>
        )}
      </g>
      {(humor === 'preocupado' || humor === 'panico') && (
        <path d="M36 46 L49 41 M84 46 L71 41" fill="none" />
      )}
    </>
  );
}

function Boca({ humor }: { humor: Humor }) {
  if (humor === 'panico') {
    return <ellipse cx="60" cy="76" rx="6" ry="7" fill={ROSA_PALETA} strokeWidth="2.4" />;
  }
  if (humor === 'preocupado') {
    return <path d="M52 76 Q56 71 60 75 Q64 79 68 73" fill="none" strokeWidth="2.4" />;
  }
  if (humor === 'atento') {
    return <path d="M54 72 Q60 75 66 72" fill="none" strokeWidth="2.4" />;
  }
  return <path d="M60 68 Q55 75 50 71 M60 68 Q65 75 70 71" fill="none" strokeWidth="2.4" />;
}

export function GatinhoMascote({ humor, className }: { humor: Humor; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <style>{css}</style>
      <div className={humor === 'panico' ? 'gato-panico' : undefined}>
        <svg className="gato" viewBox="0 0 120 105" width="100%" focusable="false">
          <g stroke={TRACO} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            <g className="gato-orelha">
              <path d="M22 44 L24 8 L54 28 Z" fill={PELO} />
              <path d="M29 34 L30 17 L43 27 Z" fill={ROSA_PALETA} stroke="none" />
            </g>
            <path d="M98 44 L96 8 L66 28 Z" fill={PELO} />
            <path d="M91 34 L90 17 L77 27 Z" fill={ROSA_PALETA} stroke="none" />
            <ellipse cx="60" cy="60" rx="47" ry="37" fill={PELO} />
            <ellipse cx="42" cy="95" rx="14" ry="8" fill={PELO} />
            <ellipse cx="78" cy="95" rx="14" ry="8" fill={PELO} />
            <Olhos humor={humor} />
            <Boca humor={humor} />
            <path
              d="M13 63 L29 65 M13 73 L29 71 M107 63 L91 65 M107 73 L91 71"
              fill="none"
              strokeWidth="2.2"
            />
          </g>
          <ellipse cx="33" cy="69" rx="8.5" ry="4.8" fill={ROSA_PALETA} />
          <ellipse cx="87" cy="69" rx="8.5" ry="4.8" fill={ROSA_PALETA} />
          <path d="M56 63 L64 63 L60 68 Z" fill={INDIGO} />
          <g stroke={TRACO} strokeWidth="2.2" strokeLinejoin="round">
            <path d="M90 28 L76 19 L76 37 Z" fill={LAVANDA} />
            <path d="M90 28 L104 19 L104 37 Z" fill={LAVANDA} />
            <circle cx="90" cy="28" r="4.5" fill={INDIGO} />
          </g>
          {(humor === 'preocupado' || humor === 'panico') && (
            <path
              className="gato-gota"
              d="M12 32 Q4 44 12 47 Q20 44 12 32 Z"
              fill="#C7F3F6"
              stroke={TRACO}
              strokeWidth="2"
            />
          )}
        </svg>
      </div>
    </div>
  );
}