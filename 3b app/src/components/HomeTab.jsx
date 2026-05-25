import { useEffect, useRef, useState } from 'react';
import MissionCard from './MissionCard.jsx';

const PROMOS = [
  { id:1, tag:'PAQUETE DE LIMPIEZA TOTAL', price:'$69.90', img:'/prod_topwind.png',  bg:'#4F4F4F', accent:'#F16D71', sub:'Elimina suciedad fácilmente' },
  { id:2, tag:'REFRESCO DEL MES',          price:'$15.00', img:'/prod_burst.png',    bg:'#ED1C24', accent:'#FCFCFC', sub:'8 Calorías, 0 Azúcar' },
  { id:3, tag:'DÚO DE DESPENSA',           price:'2x1',    img:'/prod_atun.png',     bg:'#C3171E', accent:'#F9BDBF', sub:'Un sándwich perfecto' },
  { id:4, tag:'SET DE BELLEZA',            price:'$120.00',img:'/prod_rubor.png',    bg:'#4F4F4F', accent:'#FDE4E5', sub:'Tonos Bronze, Rosé, Ginger' },
  { id:5, tag:'FIBRA ESPONJA',             price:'$12.00', img:'/prod_esponja.png',  bg:'#9A9A9A', accent:'#FCFCFC', sub:'Multiusos básica' },
  { id:6, tag:'QUESO MANCHEGO',            price:'$34.00', img:'/prod_manchego.png', bg:'#ED1C24', accent:'#FDE4E5', sub:'7 rebanadas LactiBu' },
];

export default function HomeTab({ game, location, onTabChange, onOpenRadar }) {
  const { missions, points, isCompleted, completeMission, getLevel } = game;
  const { nearbyStores, selectedStore, setSelectedStore, loading } = location;
  const [toast,      setToast]      = useState(null);
  const [promoIdx,   setPromoIdx]   = useState(0);
  const [promoModal, setPromoModal] = useState(null);
  const mapRef  = useRef(null);
  const mapObj  = useRef(null);
  const markers = useRef([]);
  const startX  = useRef(0);

  const userName    = localStorage.getItem('3bq_name') || 'Explorador';
  const level       = getLevel();
  const recompensas = Math.floor(points / 100);
  const maxIdx      = PROMOS.length - 3;

  function prevPromo() { setPromoIdx(i => Math.max(0, i - 1)); }
  function nextPromo() { setPromoIdx(i => Math.min(maxIdx, i + 1)); }
  function onTouchStart(e) { startX.current = e.touches[0].clientX; }
  function onTouchEnd(e) {
    const dx = startX.current - e.changedTouches[0].clientX;
    if (dx > 40) nextPromo();
    else if (dx < -40) prevPromo();
  }

  function handleComplete(m) {
    
    onTabChange('missions');
  }

  useEffect(() => {
    if (!mapRef.current || mapObj.current) return;
    import('leaflet').then(L => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      const map = L.map(mapRef.current, {
        center:[19.4326,-99.1332], zoom:13,
        zoomControl:false, attributionControl:false,
        dragging:false, scrollWheelZoom:false,
        doubleClickZoom:false, touchZoom:false, keyboard:false,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
      mapObj.current = map;
    });
    return () => { if (mapObj.current) { mapObj.current.remove(); mapObj.current = null; } };
  }, []);

  useEffect(() => {
    if (!mapObj.current || !nearbyStores.length) return;
    import('leaflet').then(L => {
      markers.current.forEach(m => m.remove()); markers.current = [];
      nearbyStores.slice(0,6).forEach(store => {
        const isSel = selectedStore?.id === store.id;
        const icon = L.divIcon({
          className:'',
          html:`<div style="width:${isSel?36:28}px;height:${isSel?36:28}px;background:${isSel?'#ED1C24':'white'};color:${isSel?'white':'#ED1C24'};border:2px solid #ED1C24;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:8px;font-family:sans-serif;box-shadow:0 2px 6px rgba(0,0,0,0.2)">3B</div>`,
          iconSize:[isSel?36:28,isSel?36:28], iconAnchor:[isSel?18:14,isSel?18:14],
        });
        markers.current.push(L.marker([store.lat,store.lng],{icon}).addTo(mapObj.current));
      });
      if (nearbyStores[0]) mapObj.current.setView([nearbyStores[0].lat,nearbyStores[0].lng],13);
    });
  }, [nearbyStores, selectedStore]);

  function openRadarWith(store) {
    if (store) setSelectedStore(store);
    onOpenRadar(store || null);
  }

  return (
    <div className="flex flex-col min-h-full bg-[#F9F9F9] w-full">

      {}
      <div className="bg-[#ED1C24] px-4 sm:px-8">
        <div className="flex items-center gap-2 h-14">
          <img src="/logo.png" alt="3B" className="h-6 object-contain shrink-0 brightness-0 invert"/>
          <div className="flex-1 min-w-0">
            <p className="text-white font-black text-sm uppercase leading-none truncate">Hola, {userName}</p>
            <p className="text-white/60 text-[9px] font-black uppercase tracking-widest leading-none mt-0.5">
              Niv. {['Explorador','Cazador','Maestro','Leyenda 3B'].indexOf(level.name)+1} · {level.name}
            </p>
          </div>
          <div className="bg-white/20 flex items-center gap-1 px-2 h-7 shrink-0">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="white"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <p className="text-white font-black text-[11px] leading-none whitespace-nowrap">{points.toLocaleString()} pts</p>
          </div>
          <div className="bg-white/20 flex items-center gap-1 px-2 h-7 shrink-0">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
              <path d="M20 7H4a1 1 0 00-1 1v2h18V8a1 1 0 00-1-1z" fill="white"/>
              <path d="M3 11v8a1 1 0 001 1h16a1 1 0 001-1v-8H3z" stroke="white" strokeWidth="1.5" fill="none"/>
              <path d="M12 7c0-1.5-1-3-3-3s-2 3 3 3zM12 7c0-1.5 1-3 3-3s2 3-3 3z" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
            </svg>
            <p className="text-white font-black text-[11px] leading-none whitespace-nowrap">{recompensas} Rewards</p>
          </div>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center shrink-0">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" fill="white"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-8 pt-3 pb-4 space-y-3 max-w-4xl mx-auto w-full">

        {}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A]">Promociones</p>
            <div className="flex items-center gap-1.5">
              <div className="flex gap-1">
                {Array.from({length:maxIdx+1}).map((_,i)=>(
                  <div key={i} className={`h-1.5 transition-all ${i===promoIdx?'w-4 bg-[#ED1C24]':'w-1.5 bg-[#E0E0E0]'}`}/>
                ))}
              </div>
              <button onClick={prevPromo} disabled={promoIdx===0} className="w-5 h-5 flex items-center justify-center disabled:opacity-30">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="#ED1C24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button onClick={nextPromo} disabled={promoIdx===maxIdx} className="w-5 h-5 flex items-center justify-center disabled:opacity-30">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="#ED1C24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
          <div className="overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <div className="flex gap-2 transition-transform duration-300"
              style={{transform:`translateX(calc(-${promoIdx} * (33.333% + 0.5rem)))`}}>
              {PROMOS.map(p => (
                <button key={p.id}
                  onClick={() => setPromoModal(p)}
                  className="shrink-0 overflow-hidden border-2 border-[#E0E0E0] text-left active:scale-95 transition-transform"
                  style={{width:'calc(33.333% - 0.33rem)'}}>
                  <div className="px-1.5 pt-1.5 pb-1" style={{background:p.bg}}>
                    <p className="font-black text-[8px] uppercase leading-tight" style={{color:p.accent}}>{p.tag}</p>
                    <p className="font-black text-sm leading-tight text-white">{p.price}</p>
                  </div>
                  <div className="bg-[#FCFCFC] flex items-center justify-center p-1.5" style={{height:64}}>
                    <img src={p.img} alt={p.tag} className="h-full object-contain"/>
                  </div>
                  <div className="bg-[#FCFCFC] px-1.5 pb-1.5">
                    <p className="text-[8px] text-[#9A9A9A] font-bold leading-tight">{p.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A] mb-1.5">Ubica tu sucursal más cercana</p>
          <div className="bg-[#FCFCFC] border-2 border-[#E0E0E0] overflow-hidden">
            <div className="flex" style={{height:110}}>
              {}
          <div className="relative flex-1 cursor-pointer" style={{isolation:'isolate'}} onClick={() => openRadarWith(null)}>
                {loading && (
                  <div className="absolute inset-0 bg-[#F9F9F9] flex items-center justify-center" style={{zIndex:10}}>
                    <div className="w-5 h-5 border-2 border-[#ED1C24] border-t-transparent rounded-full animate-spin"/>
                  </div>
                )}
                <div ref={mapRef} className="w-full h-full" style={{pointerEvents:'none'}}/>
                <div className="absolute inset-0" style={{zIndex:10}}/>
              </div>
              <div className="w-32 p-3 flex flex-col justify-between shrink-0 border-l-2 border-[#E0E0E0]">
                {selectedStore ? (
                  <>
                    <div>
                      <p className="text-[9px] font-black uppercase text-[#9A9A9A] tracking-wide">Más cercana</p>
                      <p className="text-xs font-black text-[#4F4F4F] leading-tight mt-0.5 line-clamp-2">{selectedStore.name}</p>
                      <p className="text-[10px] font-black text-[#ED1C24] mt-0.5">{selectedStore.distanceLabel}</p>
                    </div>
                    <button onClick={() => openRadarWith(selectedStore)}
                      className="w-full bg-[#ED1C24] text-white text-[10px] font-black py-1.5 uppercase tracking-wide">
                      BUSCAR
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-black text-[#4F4F4F] leading-snug">Encuentra tu tienda</p>
                    <button onClick={() => openRadarWith(null)}
                      className="w-full bg-[#ED1C24] text-white text-[10px] font-black py-1.5 uppercase tracking-wide">
                      BUSCAR
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A] mb-1.5">Sucursales más visitadas</p>
          {nearbyStores.length === 0 ? (
            <div className="bg-white border border-[#EBEBEB] p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F9F9F9] border border-[#EBEBEB] flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#BDBDBD" strokeWidth="2" fill="none"/>
                </svg>
              </div>
              <div>
                <p className="text-xs font-black text-[#BDBDBD] uppercase tracking-wide">Sin datos aún</p>
                <p className="text-[10px] text-[#BDBDBD] font-bold mt-0.5">Activa tu ubicación para ver sucursales cercanas</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {nearbyStores.slice(0,3).map(s => (
              <div key={s.id} onClick={() => openRadarWith(s)}
                className="bg-white border border-[#EBEBEB] p-3 cursor-pointer active:bg-[#FAFAFA] transition-colors">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#BDBDBD] mb-2">{s.name.toUpperCase()}</p>
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-[#F9F9F9] border border-[#EBEBEB] flex items-center justify-center shrink-0">
                    <img src="/logo.png" alt="3B" className="w-8 object-contain"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#4F4F4F] leading-snug">{s.address}</p>
                    <p className="text-[10px] text-[#BDBDBD] font-bold mt-0.5">Tel: 1234-5678</p>
                  </div>
                  <div className="shrink-0 text-right flex flex-col items-end gap-2">
                    <div>
                      <p className="text-[9px] font-black text-[#BDBDBD] uppercase">Horario:</p>
                      <p className="text-[10px] font-black text-[#4F4F4F]">{s.horario}</p>
                      <p className="text-[10px] font-black text-[#ED1C24]">{s.distanceLabel}</p>
                    </div>
                    <button onClick={e=>{e.stopPropagation();openRadarWith(s);}}
                      className="bg-[#ED1C24] text-white text-[9px] font-black px-2 py-1 uppercase tracking-wide flex items-center gap-1 active:bg-[#C3171E] transition-colors">
                      NAVEGAR
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                        <path d="M5 12h14M13 6l6 6-6 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>

        {}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A]">Misiones del día</p>
            <button onClick={() => onTabChange('missions')} className="text-[10px] font-black text-[#ED1C24] uppercase tracking-wide">Ver todas</button>
          </div>
          {missions.length === 0 ? (
            <div className="bg-white border border-[#EBEBEB] p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F9F9F9] border border-[#EBEBEB] flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M9 12l2 2 4-4M7 4H4a1 1 0 00-1 1v14a1 1 0 001 1h16a1 1 0 001-1V5a1 1 0 00-1-1h-3" stroke="#BDBDBD" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M9 4h6v2H9V4z" stroke="#BDBDBD" strokeWidth="2"/>
                </svg>
              </div>
              <div>
                <p className="text-xs font-black text-[#BDBDBD] uppercase tracking-wide">Sin misiones por ahora</p>
                <p className="text-[10px] text-[#BDBDBD] font-bold mt-0.5">Vuelve pronto para nuevos retos</p>
              </div>
            </div>
          ) : (
            missions.slice(0,2).map(m => (
              <MissionCard key={m.id} mission={m} completed={isCompleted(m.id)}
                onComplete={() => handleComplete(m)} showHint={false}/>
            ))
          )}
        </div>
      </div>

      {}
      {promoModal && (
        <div className="fixed inset-0 flex items-center justify-center px-4"
          style={{zIndex: 9999}}
          onClick={() => setPromoModal(null)}>
          <div className="absolute inset-0 bg-black/60"/>
          <div className="relative w-full max-w-xs bg-white overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}>
            {}
            <div className="px-4 pt-4 pb-3" style={{background: promoModal.bg}}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <p className="font-black text-[10px] uppercase tracking-widest leading-tight text-white/70">{promoModal.tag}</p>
                  <p className="font-black text-2xl leading-tight text-white">{promoModal.price}</p>
                </div>
                <button onClick={() => setPromoModal(null)} className="text-white/70 p-1 shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
              <div className="flex justify-center" style={{height:110}}>
                <img src={promoModal.img} alt={promoModal.tag} className="h-full object-contain drop-shadow-lg"/>
              </div>
            </div>
            {}
            <div className="px-4 py-3">
              <p className="text-sm font-black text-[#4F4F4F] leading-snug">{promoModal.sub}</p>
              <p className="text-[10px] text-[#BDBDBD] font-bold uppercase tracking-wide mt-1">Promoción válida en tiendas participantes</p>
              <button onClick={() => setPromoModal(null)}
                className="w-full mt-3 py-2.5 bg-[#ED1C24] text-white font-black text-xs uppercase tracking-widest active:bg-[#C3171E]">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#4F4F4F] text-white px-5 py-3 font-black text-xs z-50 whitespace-nowrap uppercase tracking-wide shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}