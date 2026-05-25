import { useState } from 'react';
import RegisterScreen from './RegisterScreen.jsx';
import { login } from '../utils/db.js';

export default function LoginScreen({ onLogin }) {
  const [tel,      setTel]      = useState('');
  const [pass,     setPass]     = useState('');
  const [focusT,   setFocusT]   = useState(false);
  const [focusP,   setFocusP]   = useState(false);
  const [register, setRegister] = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const ok = tel.trim().length >= 10 && pass.length >= 1;

  if (register) return <RegisterScreen onRegister={onLogin} onBack={() => setRegister(false)} />;

  async function handleLogin() {
    if (!ok || loading) return;
    setError(''); setLoading(true);
    try {
      const user = await login(tel.trim(), pass);
      localStorage.setItem('3bq_name', user.nombre);
      localStorage.setItem('3bq_tel',  user.telefono);
      onLogin();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {}
      <div className="px-6 pb-8 flex-shrink-0" style={{ paddingTop: `calc(env(safe-area-inset-top, 0px) + 24px)` }}>
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#9A9A9A] mb-2">
          Iniciar sesión
        </p>
        <h1 className="font-black text-[#1A1A1A] leading-tight" style={{ fontSize: '26px' }}>
          Bienvenido<br />de vuelta
        </h1>
      </div>

      {}
      <div className="flex-shrink-0 border-t-2 border-[#F0F0F0]" />

      {}
      <div className="flex-1 overflow-y-auto px-6 pt-8 pb-6 flex flex-col gap-5">

        <div>
          <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-[#9A9A9A] mb-2">
            Teléfono
          </label>
          <input
            type="tel"
            value={tel}
            placeholder="55 1234 5678"
            onFocus={() => setFocusT(true)}
            onBlur={() => setFocusT(false)}
            onChange={e => { setTel(e.target.value); setError(''); }}
            className="w-full outline-none bg-white text-sm font-bold text-[#1A1A1A] placeholder-[#C8C8C8]"
            style={{
              border: `2px solid ${focusT ? '#ED1C24' : '#E0E0E0'}`,
              padding: '14px 16px',
              transition: 'border-color 0.15s',
            }}
          />
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-[#9A9A9A] mb-2">
            Contraseña
          </label>
          <input
            type="password"
            value={pass}
            placeholder="Tu contraseña"
            onFocus={() => setFocusP(true)}
            onBlur={() => setFocusP(false)}
            onChange={e => { setPass(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            className="w-full outline-none bg-white text-sm font-bold text-[#1A1A1A] placeholder-[#C8C8C8]"
            style={{
              border: `2px solid ${focusP ? '#ED1C24' : '#E0E0E0'}`,
              padding: '14px 16px',
              transition: 'border-color 0.15s',
            }}
          />
          <button className="mt-2 text-[10px] font-bold text-[#9A9A9A] uppercase tracking-wide">
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {error && (
          <div className="border-l-4 border-[#ED1C24] bg-[#FDE4E5] px-4 py-3">
            <p className="text-[11px] font-black text-[#ED1C24] uppercase tracking-wide">{error}</p>
          </div>
        )}

        <div className="flex-1" />

        <button
          onClick={handleLogin}
          disabled={!ok || loading}
          className="w-full font-black uppercase tracking-widest transition-colors"
          style={{
            fontSize: '12px',
            letterSpacing: '0.14em',
            paddingTop: '17px',
            paddingBottom: '17px',
            background: ok && !loading ? '#ED1C24' : '#E0E0E0',
            color: ok && !loading ? 'white' : '#9A9A9A',
          }}
        >
          {loading
            ? <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white animate-spin inline-block" style={{borderRadius:'50%'}}/>
                Verificando...
              </span>
            : 'Iniciar sesión'
          }
        </button>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-[#E0E0E0]" />
          <span className="text-[10px] font-black text-[#C8C8C8] uppercase tracking-widest">o</span>
          <div className="flex-1 h-px bg-[#E0E0E0]" />
        </div>

        <button
          onClick={() => setRegister(true)}
          className="w-full font-black uppercase tracking-widest border-2 border-[#E0E0E0] text-[#4F4F4F] active:bg-[#F5F5F5] transition-colors"
          style={{ fontSize: '12px', letterSpacing: '0.14em', paddingTop: '15px', paddingBottom: '15px' }}
        >
          Crear cuenta nueva
        </button>
      </div>
    </div>
  );
}