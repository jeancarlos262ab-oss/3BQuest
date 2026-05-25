import { useEffect, useRef, useState } from 'react';

async function requestCameraPermission() {
  const Camera = window.Capacitor?.Plugins?.Camera;
  if (Camera) {
    try {
      const status = await Camera.requestPermissions({ permissions: ['camera'] });
      return status.camera === 'granted';
    } catch {  }
  }
  if (navigator.permissions) {
    try {
      const perm = await navigator.permissions.query({ name: 'camera' });
      if (perm.state === 'denied') return false;
    } catch {  }
  }
  return true;
}

export default function QRScanner({ onScan, onClose }) {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef    = useRef(null);
  const jsqrRef   = useRef(null);

  const [status, setStatus] = useState('loading');
  const [error,  setError]  = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const mod = await import('jsqr');
        jsqrRef.current = mod.default ?? mod;
      } catch {
        if (!cancelled) { setError('No se pudo cargar el escáner. Verifica tu conexión.'); setStatus('error'); }
        return;
      }

      const granted = await requestCameraPermission();
      if (!granted) {
        if (!cancelled) { setError('Permiso de cámara denegado. Ve a Ajustes → Apps → Permisos → Cámara.'); setStatus('error'); }
        return;
      }

      const isCapacitor = !!(window.Capacitor?.isNativePlatform?.());
      const isSecure = isCapacitor || location.protocol === 'https:' ||
        location.hostname === 'localhost' || location.hostname === '127.0.0.1';
      if (!isSecure) {
        if (!cancelled) { setError('La cámara requiere HTTPS.'); setStatus('error'); }
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) { setError('Tu navegador no soporta acceso a la cámara.'); setStatus('error'); }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        if (!cancelled) { setStatus('scanning'); rafRef.current = requestAnimationFrame(tick); }
      } catch (e) {
        if (cancelled) return;
        if (e.name === 'NotAllowedError')
          setError('Permiso de cámara denegado. Ve a Ajustes → Apps → Permisos → Cámara.');
        else if (e.name === 'NotFoundError')
          setError('No se encontró ninguna cámara en este dispositivo.');
        else
          setError(`No se pudo acceder a la cámara: ${e.message}`);
        setStatus('error');
      }
    }

    init();
    return () => { cancelled = true; stopCamera(); };
  }, []);

  function stopCamera() {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }

  function tick() {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(tick); return;
    }
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx  = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const img  = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsqrRef.current(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
    if (code?.data) { stopCamera(); onScan(code.data); return; }
    rafRef.current = requestAnimationFrame(tick);
  }

  const BOX = 240;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">

      {}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center gap-3 px-4"
        style={{ height: 64, background: 'linear-gradient(180deg,rgba(0,0,0,0.7) 0%,transparent 100%)' }}>
        <button
          onClick={() => { stopCamera(); onClose(); }}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 active:bg-white/20 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M11 6l-6 6 6 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <p className="text-white font-black text-sm uppercase tracking-wider">Escanear QR</p>
      </div>

      {}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">

        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${status === 'scanning' ? 'opacity-100' : 'opacity-0'}`}
          playsInline muted autoPlay
        />
        <canvas ref={canvasRef} className="hidden" />

        {}
        {status === 'loading' && (
          <div className="flex flex-col items-center gap-5 z-10">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-[3px] border-white/10" />
              <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-white"
                style={{ animation: 'spin 0.9s linear infinite' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
                    stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="13" r="4" stroke="white" strokeWidth="1.6"/>
                </svg>
              </div>
            </div>
            <div className="text-center">
              <p className="text-white font-black text-sm tracking-wide">Iniciando cámara</p>
              <p className="text-white/40 text-xs mt-1 font-medium">Preparando el escáner...</p>
            </div>
          </div>
        )}

        {}
        {status === 'error' && (
          <div className="px-8 text-center z-10 max-w-xs mx-auto">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(237,28,36,0.12)', border: '1px solid rgba(237,28,36,0.25)' }}>
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#ED1C24" strokeWidth="1.6"/>
                <path d="M12 7v5.5" stroke="#ED1C24" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="12" cy="16.5" r="1.1" fill="#ED1C24"/>
              </svg>
            </div>
            <p className="text-white font-black text-base mb-2 tracking-wide">Sin acceso a la cámara</p>
            <p className="text-white/50 text-xs leading-relaxed mb-8 font-medium">{error}</p>
            <button onClick={() => { stopCamera(); onClose(); }}
              className="px-8 py-3 text-white font-black text-xs uppercase tracking-widest"
              style={{ background: '#ED1C24' }}>
              Cerrar
            </button>
          </div>
        )}

        {}
        {status === 'scanning' && (
          <>
            {}
            <div className="relative z-10" style={{ width: BOX, height: BOX }}>

              {}
              <div className="absolute top-0 left-0 w-10 h-10"
                style={{ borderTop: '3px solid white', borderLeft: '3px solid white', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.5))' }} />
              {}
              <div className="absolute top-0 right-0 w-10 h-10"
                style={{ borderTop: '3px solid white', borderRight: '3px solid white', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.5))' }} />
              {}
              <div className="absolute bottom-0 left-0 w-10 h-10"
                style={{ borderBottom: '3px solid white', borderLeft: '3px solid white', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.5))' }} />
              {}
              <div className="absolute bottom-0 right-0 w-10 h-10"
                style={{ borderBottom: '3px solid white', borderRight: '3px solid white', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.5))' }} />

              {}
              <div style={{
                position: 'absolute', left: 10, right: 10, top: 0, height: 2, borderRadius: 2,
                background: '#ED1C24',
                willChange: 'transform',
                animation: `scanBeam 1.8s cubic-bezier(0.4,0,0.6,1) infinite`,
              }} />
            </div>

            {}
            <div className="absolute bottom-14 left-0 right-0 flex justify-center z-10">
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-full"
                style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(10px)' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="7" height="7" rx="1" stroke="white" strokeWidth="2"/>
                  <rect x="14" y="3" width="7" height="7" rx="1" stroke="white" strokeWidth="2"/>
                  <rect x="3" y="14" width="7" height="7" rx="1" stroke="white" strokeWidth="2"/>
                  <path d="M14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2h-2z" stroke="white" strokeWidth="1.8"/>
                </svg>
                <p className="text-white/80 text-xs font-bold tracking-wide">Apunta al QR de la Tienda 3B</p>
              </div>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes scanBeam {
          0%   { transform: translateY(4px);          opacity: 0.5; }
          8%   { opacity: 1; }
          92%  { opacity: 1; }
          100% { transform: translateY(${BOX - 6}px); opacity: 0.5; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}