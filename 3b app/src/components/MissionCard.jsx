import { useState } from 'react';

const CATEGORY_COLORS = {
  'Coleccion':      '#9B59B6',
  'Colección':      '#9B59B6',
  'Ahorro':         '#ED1C24',
  'Descubrimiento': '#2980B9',
  'Social':         '#27AE60',
};

function IconCheck() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconHint() {
  return <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M12 8v4M12 16v.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>;
}
function IconChevron({ open }) {
  return <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d={open ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconQR() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <path d="M14 14h2M20 14v2M14 18h2M18 18h2M20 20v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export default function MissionCard({ mission, completed, onComplete, showHint = true, verifiedStore = null }) {
  const [hintOpen, setHintOpen] = useState(false);
  const color   = CATEGORY_COLORS[mission.category] || '#ED1C24';
  const needsQR = !verifiedStore && !completed;

  return (
    <div className={`mb-2 border bg-white ${completed ? 'border-[#E0E0E0] opacity-60' : 'border-[#E0E0E0]'}`}>
      <div className="p-2.5 flex gap-2.5 items-start">

        {}
        <div className="w-9 h-9 flex items-center justify-center shrink-0"
          style={{ background: completed ? '#E0E0E0' : color }}>
          {completed
            ? <IconCheck />
            : <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2"/>
                <path d="M12 8v4l3 3" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
          }
        </div>

        {}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[9px] font-black uppercase tracking-widest"
              style={{ color: completed ? '#9A9A9A' : color }}>
              {mission.category}
            </span>
            <span className="text-[9px] font-black px-1.5 py-0.5 ml-auto shrink-0"
              style={{
                background: completed ? '#F9F9F9' : '#FDE4E5',
                color: completed ? '#9A9A9A' : '#ED1C24',
              }}>
              +{mission.pts} pts · +{mission.xp} XP
            </span>
          </div>

          <p className={`text-xs font-black leading-snug ${completed ? 'text-[#9A9A9A] line-through' : 'text-[#4F4F4F]'}`}>
            {mission.title}
          </p>
          <p className="text-[10px] text-[#9A9A9A] font-medium mt-0.5 leading-snug">
            {mission.description}
          </p>

          {showHint && !completed && (
            <div className="mt-1.5">
              <button onClick={() => setHintOpen(h => !h)}
                className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wide text-[#ED1C24]">
                <IconHint />
                <span>{hintOpen ? 'Ocultar pista' : 'Ver pista'}</span>
                <IconChevron open={hintOpen} />
              </button>
              {hintOpen && (
                <div className="mt-1 border-l-4 border-[#ED1C24] bg-[#FDE4E5] px-2.5 py-1.5 text-[10px] font-bold text-[#C3171E]">
                  {mission.hint}
                </div>
              )}
            </div>
          )}
        </div>

        {}
        {!completed && onComplete && (
          <button
            onClick={onComplete}
            className="w-10 h-10 flex items-center justify-center shrink-0 active:opacity-70 transition-opacity"
            style={{ background: needsQR ? '#1A1A1A' : '#ED1C24', color: 'white' }}
            title={needsQR ? 'Escanear QR de tienda' : `Completar en ${verifiedStore?.name}`}
          >
            {needsQR ? <IconQR /> : <IconCheck />}
          </button>
        )}

        {completed && (
          <div className="w-10 h-10 flex items-center justify-center shrink-0 bg-[#F4FAF5] border border-[#D1EDD4]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}