import { LEVELS } from '../data/missions.js';

function IconStar()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="#ED1C24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>; }
function IconXP()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10" fill="#F59E0B"/></svg>; }
function IconFire()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2c0 0-6 6-6 11a6 6 0 0012 0c0-5-6-11-6-11z" fill="#F59E0B"/></svg>; }
function IconToday() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="#22C55E" strokeWidth="2"/><path d="M3 9h18M8 2v4M16 2v4" stroke="#22C55E" strokeWidth="2" strokeLinecap="round"/></svg>; }
function IconCheck() { return <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconUser()  { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="white"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>; }

export default function ProfileTab({ game, onLogout }) {
  const { points, xp, streak, missions, isCompleted, getLevel, history } = game;
  const level      = getLevel();
  const nextLevel  = LEVELS.find(l => l.level === level.level + 1);
  const xpInLevel  = xp - level.minXp;
  const xpNeeded   = (nextLevel?.minXp || level.maxXp) - level.minXp;
  const progress   = Math.min(xpInLevel / xpNeeded, 1);
  const doneToday  = missions.filter(m => isCompleted(m.id)).length;
  const userName   = localStorage.getItem('3bq_name') || 'Explorador';

  return (
    <div className="flex flex-col min-h-full bg-[#F9F9F9] w-full">

      {}
      <div className="bg-[#ED1C24] px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex items-center gap-2 h-14">
          <img src="/logo.png" alt="3B" className="h-6 object-contain shrink-0 brightness-0 invert"/>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center shrink-0">
            <IconUser />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-black text-sm uppercase leading-none truncate">{userName}</p>
            <p className="text-white/60 text-[9px] font-black uppercase tracking-widest leading-none mt-0.5">
              Niv. {level.level} · {level.name}
            </p>
          </div>
          {}
          <div className="bg-white/20 flex items-center gap-1 px-2 h-7 shrink-0">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10" fill="white"/></svg>
            <p className="text-white font-black text-[11px] leading-none whitespace-nowrap">{xpInLevel}/{xpNeeded} XP</p>
          </div>
        </div>
        {}
        <div className="h-1 bg-white/20 -mx-4 sm:-mx-8">
          <div className="h-full bg-white transition-all duration-700" style={{width:`${progress*100}%`}}/>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full px-4 sm:px-8 pt-3 pb-6 space-y-3">

        {}
        <div className="grid grid-cols-4 gap-2">
          {[
            { Icon:IconStar,  val:points,    label:'Puntos', color:'#ED1C24' },
            { Icon:IconXP,    val:xp,        label:'XP',     color:'#F59E0B' },
            { Icon:IconFire,  val:streak,    label:'Racha',  color:'#F59E0B' },
            { Icon:IconToday, val:doneToday, label:'Hoy',    color:'#22C55E' },
          ].map(({ Icon, val, label, color }) => (
            <div key={label} className="bg-white border border-[#E0E0E0] p-2 text-center">
              <div className="flex justify-center mb-0.5"><Icon /></div>
              <p className="text-base font-black leading-none" style={{color}}>{val}</p>
              <p className="text-[8px] font-black text-[#9A9A9A] uppercase tracking-wide mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {}
        <div className="bg-white border border-[#E0E0E0]">
          <div className="px-3 py-2 border-b border-[#E0E0E0]">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A]">Niveles 3B Quest</p>
          </div>
          {LEVELS.map((lv, i) => {
            const isActive = lv.level === level.level;
            const isDone   = lv.level < level.level;
            return (
              <div key={lv.level}
                className={`flex items-center gap-2.5 px-3 py-2 ${i < LEVELS.length-1 ? 'border-b border-[#E0E0E0]' : ''} ${isActive ? 'bg-[#FDE4E5]' : ''}`}>
                <div className={`w-5 h-5 flex items-center justify-center shrink-0 text-[9px] font-black ${isActive ? 'bg-[#ED1C24] text-white' : isDone ? 'bg-[#22C55E]' : 'bg-[#E0E0E0] text-[#9A9A9A]'}`}>
                  {isDone ? <IconCheck /> : lv.level}
                </div>
                <div className="flex-1">
                  <p className={`text-xs font-black ${isActive ? 'text-[#ED1C24]' : isDone ? 'text-[#9A9A9A]' : 'text-[#4F4F4F]'}`}>{lv.name}</p>
                  <p className="text-[9px] text-[#9A9A9A] font-bold">{lv.minXp} – {lv.maxXp} XP</p>
                </div>
                {isActive && <span className="bg-[#ED1C24] text-white text-[9px] font-black px-1.5 py-0.5 uppercase tracking-wide">Actual</span>}
              </div>
            );
          })}
        </div>

        {}
        {history.length > 0 && (
          <div className="bg-white border border-[#E0E0E0]">
            <div className="px-3 py-2 border-b border-[#E0E0E0]">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A]">Historial de misiones</p>
            </div>
            {history.slice(0,8).map((h, i) => (
              <div key={i} className={`flex items-center gap-2.5 px-3 py-2 ${i < Math.min(history.length,8)-1 ? 'border-b border-[#E0E0E0]' : ''}`}>
                <div className="w-5 h-5 bg-[#FDE4E5] flex items-center justify-center shrink-0">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#ED1C24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-[#4F4F4F] truncate">{h.title}</p>
                  <p className="text-[9px] text-[#9A9A9A] font-bold">{new Date(h.date).toLocaleDateString('es-MX')}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-black text-[#ED1C24]">+{h.pts} pts</p>
                  <p className="text-[9px] text-[#9A9A9A] font-bold">+{h.xp} XP</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-[#E0E0E0] active:bg-[#FDE4E5] transition-colors group">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#FDE4E5] flex items-center justify-center shrink-0">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="#ED1C24" strokeWidth="2" strokeLinecap="round"/>
                <path d="M16 17l5-5-5-5M21 12H9" stroke="#ED1C24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="text-xs font-black text-[#ED1C24] uppercase tracking-wide">Cerrar sesión</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M13 6l6 6-6 6" stroke="#ED1C24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {}
        <div className="bg-[#FDE4E5] border border-[#F9BDBF] p-3 flex items-center gap-3">
          <img src="/logo.png" alt="3B" className="h-7 object-contain shrink-0"/>
          <div>
            <p className="font-black text-xs text-[#4F4F4F]">Tiendas 3B</p>
            <p className="text-[10px] text-[#9A9A9A] font-bold">3,346 tiendas · 19 estados · Desde 2005</p>
          </div>
        </div>
      </div>
    </div>
  );
}