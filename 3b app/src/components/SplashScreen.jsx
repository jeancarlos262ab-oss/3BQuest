import { useEffect, useState } from 'react';

export default function SplashScreen({ onContinue }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 80);
    const t2 = setTimeout(() => setPhase(2), 320);
    const t3 = setTimeout(() => setPhase(3), 560);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const fade = (p) => ({
    opacity: phase >= p ? 1 : 0,
    transform: phase >= p ? 'translateY(0)' : 'translateY(10px)',
    transition: 'opacity 0.45s ease, transform 0.45s ease',
  });

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {}
      <div className="flex-1 flex items-end justify-center px-8 pt-safe-top" style={fade(2)}>
        <img
          src="/mascota.png"
          alt="Mascota 3B"
          className="object-contain object-bottom select-none w-full"
          style={{ maxHeight: '54vh' }}
          draggable={false}
        />
      </div>

      {}
      <div className="flex-shrink-0 border-t-2 border-[#F0F0F0]" />
      <div className="flex-shrink-0 px-6 pb-12 pt-8" style={fade(3)}>
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#9A9A9A] mb-2">
          3B Quest
        </p>
        <h1 className="font-black text-[#1A1A1A] leading-tight mb-1" style={{ fontSize: '28px' }}>
          Gana puntos en<br />cada visita
        </h1>
        <p className="text-sm text-[#9A9A9A] font-bold mb-8">
          Misiones diarias · Recompensas · +3,300 tiendas
        </p>
        <button
          onClick={onContinue}
          className="w-full bg-[#ED1C24] text-white font-black uppercase tracking-widest active:bg-[#C3171E] transition-colors"
          style={{ fontSize: '13px', letterSpacing: '0.14em', paddingTop: '17px', paddingBottom: '17px' }}
        >
          Comenzar
        </button>
      </div>
    </div>
  );
}