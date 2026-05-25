import { useEffect, useRef, useState } from 'react';

export default function RadarTab({ location, onSelectStore }) {
  const { userPos, nearbyStores, selectedStore, setSelectedStore, loading, requestLocation } = location;
  const mapRef   = useRef(null);
  const mapObj   = useRef(null);
  const markers  = useRef([]);
  const userMark = useRef(null);
  const poly     = useRef(null);
  const [ready, setReady] = useState(false);

  
  

  
  useEffect(() => {
    if (mapObj.current || !mapRef.current) return;
    import('leaflet').then(L => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      
      const map = L.map(mapRef.current, {
        center: [19.4326, -99.1332],
        zoom: 5,                          
        zoomControl: true,
        attributionControl: false,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
      mapObj.current = map;
      setReady(true);
    });
    return () => { if (mapObj.current) { mapObj.current.remove(); mapObj.current = null; } };
  }, []);

  
  useEffect(() => {
    if (!ready || !mapObj.current) return;
    import('leaflet').then(L => {
      const map = mapObj.current;

      
      markers.current.forEach(m => m.remove()); markers.current = [];
      userMark.current?.remove();
      poly.current?.remove();

      
      if (userPos) {
        userMark.current = L.marker([userPos.lat, userPos.lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="width:16px;height:16px;background:#3B82F6;border:3px solid white;
                   border-radius:50%;box-shadow:0 0 0 5px rgba(59,130,246,0.25)"></div>`,
            iconSize: [16, 16], iconAnchor: [8, 8],
          }),
        }).addTo(map);
        
        map.setView([userPos.lat, userPos.lng], 14);
      }

      
      nearbyStores.forEach(s => {
        const sel = selectedStore?.id === s.id;
        const ic = L.divIcon({
          className: '',
          html: `<img src="/tienda_3b.png" style="width:${sel ? 44 : 34}px;height:${sel ? 44 : 34}px;object-fit:contain;drop-shadow(0 2px 4px rgba(0,0,0,0.25))" />`,
          iconSize: [sel ? 44 : 34, sel ? 44 : 34],
          iconAnchor: [sel ? 22 : 17, sel ? 22 : 17],
        });
        markers.current.push(
          L.marker([s.lat, s.lng], { icon: ic }).addTo(map)
            .on('click', () => { setSelectedStore(s); map.setView([s.lat, s.lng], 15); })
        );
      });

      
      if (selectedStore && userPos) {
        poly.current = L.polyline(
          [[userPos.lat, userPos.lng], [selectedStore.lat, selectedStore.lng]],
          { color: '#ED1C24', weight: 3, opacity: 0.5, dashArray: '8 6' }
        ).addTo(map);
      }
    });
  }, [ready, nearbyStores, selectedStore, userPos]);

  function selectStore(s) {
    setSelectedStore(s);
    mapObj.current?.setView([s.lat, s.lng], 15);
  }

  return (
    <div className="flex flex-col h-full bg-[#F9F9F9]">

      {}
      <div className="relative flex-shrink-0" style={{ height: '40vh', isolation: 'isolate' }}>
        {(loading || !ready) && (
          <div className="absolute inset-0 bg-neutral-100 flex flex-col items-center justify-center gap-3" style={{ zIndex: 10 }}>
            <div className="w-6 h-6 border-2 border-[#ED1C24] border-t-transparent rounded-full animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A]">
              {loading ? 'Obteniendo ubicación...' : 'Cargando mapa...'}
            </p>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>

      {}
      {selectedStore && (
        <button
          onClick={() => onSelectStore(selectedStore)}
          className="mx-4 mt-2.5 bg-[#ED1C24] text-white p-2.5 flex items-center gap-2 flex-shrink-0 active:opacity-80 w-[calc(100%-2rem)]"
        >
          <div className="w-7 h-7 bg-white/20 flex items-center justify-center shrink-0">
            <img src="/logo.png" alt="3B" className="w-5 object-contain brightness-0 invert" />
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="font-black text-xs truncate">{selectedStore.name}</p>
            <p className="text-white/70 text-[10px] font-bold">{selectedStore.distanceLabel} · {selectedStore.horario}</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M13 6l6 6-6 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 pt-2.5 pb-4 space-y-1.5">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A] mb-1">Tiendas cercanas</p>
        {nearbyStores.map(s => {
          const sel = selectedStore?.id === s.id;
          return (
            <button key={s.id} onClick={() => selectStore(s)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 border-2 text-left transition-colors
                ${sel ? 'bg-[#FDE4E5] border-[#ED1C24]' : 'bg-white border-[#E0E0E0]'}`}>
              <div className="w-7 h-7 flex items-center justify-center shrink-0">
                <img src="/tienda_3b.png" alt="3B" className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-black truncate ${sel ? 'text-[#ED1C24]' : 'text-[#4F4F4F]'}`}>{s.name}</p>
                <p className="text-[10px] text-[#9A9A9A] font-bold truncate">{s.colonia}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-xs font-black ${sel ? 'text-[#ED1C24]' : 'text-[#4F4F4F]'}`}>{s.distanceLabel}</p>
                <p className="text-[10px] text-[#9A9A9A] font-bold">{s.horario}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}