import { useState, useEffect, useRef } from 'react';
import { stores } from '../data/stores.js';
import { generateToken } from '../utils/qr.js';

function useQRLib() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.QRCode) { setReady(true); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.onload = () => setReady(true);
    document.head.appendChild(s);
  }, []);
  return ready;
}

function QRBox({ storeId, storeName }) {
  const ref   = useRef(null);
  const token = generateToken(storeId);

  useEffect(() => {
    if (!ref.current || !window.QRCode) return;
    ref.current.innerHTML = '';
    new window.QRCode(ref.current, {
      text:          token,
      width:         180,
      height:        180,
      colorDark:     '#1A1A1A',
      colorLight:    '#FFFFFF',
      correctLevel:  window.QRCode.CorrectLevel.H,
    });
  }, [token]);

  function print() {
    const win = window.open('', '_blank');
    const qrHtml = ref.current?.innerHTML || '';
    win.document.write(`
      <!DOCTYPE html><html><head>
      <title>QR ${storeName}</title>
      <style>
        body { font-family: 'Arial', sans-serif; display:flex; flex-direction:column;
               align-items:center; justify-content:center; min-height:100vh; margin:0; background:#fff; }
        .card { border: 3px solid #1A1A1A; padding: 32px 40px; text-align:center; max-width:300px; }
        .logo { font-size:28px; font-weight:900; color:#ED1C24; letter-spacing:-1px; margin-bottom:4px; }
        .label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:3px;
                 color:#9A9A9A; margin-bottom:20px; }
        .qr { margin: 0 auto 20px; }
        .store { font-size:16px; font-weight:900; color:#1A1A1A; margin-bottom:4px; }
        .token { font-size:9px; color:#C8C8C8; font-family:monospace; margin-top:8px; }
        .inst { font-size:10px; color:#9A9A9A; margin-top:12px; border-top:1px solid #E0E0E0; padding-top:12px; }
        @media print { body { -webkit-print-color-adjust:exact; } }
      </style></head><body>
      <div class="card">
        <div class="logo">3B</div>
        <div class="label">Quest · Escanea y gana</div>
        <div class="qr">${qrHtml}</div>
        <div class="store">${storeName}</div>
        <div class="inst">Escanea con la app 3B Quest<br>para completar tus misiones</div>
        <div class="token">${token}</div>
      </div>
      <script>window.onload=()=>window.print();</script>
      </body></html>`);
    win.document.close();
  }

  return (
    <div className="bg-white border-2 border-[#E0E0E0] p-4 flex flex-col items-center gap-3">
      <div ref={ref} />
      <div className="text-center">
        <p className="text-xs font-black text-[#1A1A1A]">{storeName}</p>
        <p className="text-[9px] font-mono text-[#C8C8C8] mt-0.5 break-all">{token}</p>
      </div>
      <button
        onClick={print}
        className="w-full py-2 bg-[#ED1C24] text-white font-black text-[10px] uppercase tracking-widest active:bg-[#C3171E] transition-colors"
      >
        Imprimir
      </button>
    </div>
  );
}

export default function AdminPanel() {
  const qrReady  = useQRLib();
  const [search, setSearch] = useState('');
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('3bq_admin') === '1');
  const [pin,    setPin]    = useState('');
  const [pinErr, setPinErr] = useState(false);

  
  const ADMIN_PIN = '3BQUEST';

  function handlePin() {
    if (pin.toUpperCase() === ADMIN_PIN) {
      sessionStorage.setItem('3bq_admin', '1');
      setAuthed(true);
    } else {
      setPinErr(true);
      setPin('');
      setTimeout(() => setPinErr(false), 2000);
    }
  }

  if (!authed) return (
    <div className="flex flex-col items-center justify-center h-screen bg-white px-8">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#9A9A9A] mb-2">Panel Admin</p>
      <h1 className="font-black text-[#1A1A1A] text-2xl mb-8">3B Quest</h1>
      <input
        type="password"
        value={pin}
        placeholder="PIN de acceso"
        onChange={e => setPin(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handlePin()}
        className="w-full max-w-xs outline-none text-sm font-bold text-[#1A1A1A] placeholder-[#C8C8C8] mb-3"
        style={{ border: `2px solid ${pinErr ? '#ED1C24' : '#E0E0E0'}`, padding: '14px 16px' }}
      />
      {pinErr && <p className="text-[10px] font-black text-[#ED1C24] uppercase tracking-wide mb-3">PIN incorrecto</p>}
      <button
        onClick={handlePin}
        className="w-full max-w-xs py-4 bg-[#ED1C24] text-white font-black text-xs uppercase tracking-widest"
      >
        Entrar
      </button>
    </div>
  );

  const filtered = stores.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.colonia.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F9F9F9]">
      {}
      <div className="bg-[#ED1C24] px-6 py-4 flex items-center gap-3 sticky top-0 z-10">
        <div className="flex-1">
          <p className="text-white/60 text-[9px] font-black uppercase tracking-widest">Panel Admin</p>
          <p className="text-white font-black text-base uppercase">Generador de QR</p>
        </div>
        <span className="bg-white/20 text-white text-[9px] font-black px-2 py-1 uppercase">
          {stores.length} tiendas
        </span>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {}
        <input
          type="search"
          value={search}
          placeholder="Buscar tienda..."
          onChange={e => setSearch(e.target.value)}
          className="w-full outline-none bg-white text-sm font-bold text-[#1A1A1A] placeholder-[#C8C8C8] mb-6"
          style={{ border: '2px solid #E0E0E0', padding: '13px 16px' }}
        />

        {!qrReady ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-[#9A9A9A] font-black text-sm uppercase tracking-widest">Cargando generador de QR...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(s => (
              <QRBox key={s.id} storeId={s.id} storeName={s.name} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}