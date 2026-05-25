import { useState } from 'react';
import { register } from '../utils/db.js';

export default function RegisterScreen({ onRegister, onBack }) {
  const [form,    setForm]    = useState({ nombre:'', apellido:'', telefono:'', email:'', pass:'', colonia:'' });
  const [focused, setFocused] = useState('');
  const [step,    setStep]    = useState(1);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const ok = form.nombre.trim().length > 0 && form.telefono.trim().length >= 10 && form.pass.length >= 8;
  function update(field, val) { setForm(f => ({ ...f, [field]: val })); setError(''); }

  async function handleSubmit() {
    if (!ok) return;
    if (step === 1) { setStep(2); return; }
    setLoading(true); setError('');
    try {
      const user = await register(form);
      localStorage.setItem('3bq_name', user.nombre);
      localStorage.setItem('3bq_tel',  user.telefono);
      onRegister();
    } catch (e) { setError(e.message); setStep(1); }
    finally { setLoading(false); }
  }

  const fields = [
    { key:'nombre',   label:'Nombre',       type:'text',     placeholder:'Tu nombre',                  required:true  },
    { key:'apellido', label:'Apellido',      type:'text',     placeholder:'Tu apellido',                required:false },
    { key:'telefono', label:'Teléfono',      type:'tel',      placeholder:'55 1234 5678',               required:true  },
    { key:'email',    label:'Correo',        type:'email',    placeholder:'correo@ejemplo.com',         required:false },
    { key:'pass',     label:'Contraseña',    type:'password', placeholder:'Mínimo 8 caracteres',        required:true  },
    { key:'colonia',  label:'Colonia / CP',  type:'text',     placeholder:'Tu colonia o código postal', required:false },
  ];

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {}
      <div className="px-6 pb-7 flex-shrink-0" style={{ paddingTop: `calc(env(safe-area-inset-top, 0px) + 20px)` }}>
        <button onClick={onBack} className="flex items-center gap-1.5 text-[#9A9A9A] mb-6 active:text-[#ED1C24] transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-[10px] font-black uppercase tracking-[0.18em]">Volver</span>
        </button>
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#9A9A9A] mb-2">
          {step === 1 ? 'Paso 1 de 2' : 'Paso 2 de 2'}
        </p>
        <h1 className="font-black text-[#1A1A1A] leading-tight mb-5" style={{ fontSize: '24px' }}>
          {step === 1 ? 'Crear cuenta' : 'Confirma tus datos'}
        </h1>
        <div className="flex gap-1.5">
          <div className="h-1 flex-1 bg-[#ED1C24]" />
          <div className={`h-1 flex-1 transition-colors duration-400 ${step === 2 ? 'bg-[#ED1C24]' : 'bg-[#E0E0E0]'}`} />
        </div>
      </div>

      {}
      <div className="flex-shrink-0 border-t-2 border-[#F0F0F0]" />

      {}
      {step === 1 && (
        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-6 flex flex-col gap-4">
          {fields.map(f => (
            <div key={f.key}>
              <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-[#9A9A9A] mb-2">
                {f.label}{f.required && <span className="text-[#ED1C24] ml-0.5">*</span>}
              </label>
              <input
                type={f.type}
                value={form[f.key]}
                placeholder={f.placeholder}
                onFocus={() => setFocused(f.key)}
                onBlur={() => setFocused('')}
                onChange={e => update(f.key, e.target.value)}
                className="w-full outline-none bg-white text-sm font-bold text-[#1A1A1A] placeholder-[#C8C8C8]"
                style={{
                  border: `2px solid ${focused === f.key ? '#ED1C24' : '#E0E0E0'}`,
                  padding: '13px 16px',
                  transition: 'border-color 0.15s',
                }}
              />
            </div>
          ))}

          {error && (
            <div className="border-l-4 border-[#ED1C24] bg-[#FDE4E5] px-4 py-3">
              <p className="text-[11px] font-black text-[#ED1C24] uppercase tracking-wide">{error}</p>
            </div>
          )}

          <p className="text-[10px] text-[#BDBDBD] font-bold leading-snug">
            Al continuar aceptas los Términos y Condiciones de Tiendas 3B.
            Los campos con <span className="text-[#ED1C24]">*</span> son obligatorios.
          </p>

          <button
            onClick={handleSubmit}
            disabled={!ok}
            className="w-full font-black uppercase tracking-widest transition-colors"
            style={{
              fontSize: '12px',
              letterSpacing: '0.14em',
              paddingTop: '17px',
              paddingBottom: '17px',
              background: ok ? '#ED1C24' : '#E0E0E0',
              color: ok ? 'white' : '#9A9A9A',
            }}
          >
            Continuar
          </button>
        </div>
      )}

      {}
      {step === 2 && (
        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-6 flex flex-col gap-4">
          <div className="bg-[#ED1C24] px-5 py-4 flex items-center gap-4 flex-shrink-0">
            <img src="/mascota.png" alt="" className="w-12 h-12 object-contain shrink-0" />
            <div>
              <p className="text-white font-black text-sm leading-tight">¡Hola, {form.nombre}!</p>
              <p className="text-white/70 text-[11px] font-bold mt-0.5">Listo para ganar puntos en Tiendas 3B</p>
            </div>
          </div>

          <div className="border-2 border-[#E0E0E0]">
            <div className="px-4 py-3 bg-[#F5F5F5] border-b-2 border-[#E0E0E0]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#9A9A9A]">Tus datos</p>
            </div>
            {[
              { label:'Nombre',   value:`${form.nombre} ${form.apellido}`.trim() },
              { label:'Teléfono', value: form.telefono || '—' },
              { label:'Correo',   value: form.email    || '—' },
              { label:'Colonia',  value: form.colonia  || '—' },
            ].map((row, i, arr) => (
              <div key={row.label}
                className={`px-4 py-3 flex items-center justify-between ${i < arr.length - 1 ? 'border-b border-[#EBEBEB]' : ''}`}>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#9A9A9A] shrink-0">{row.label}</p>
                <p className="text-xs font-black text-[#1A1A1A] text-right truncate ml-4 max-w-[60%]">{row.value}</p>
              </div>
            ))}
          </div>

          {error && (
            <div className="border-l-4 border-[#ED1C24] bg-[#FDE4E5] px-4 py-3">
              <p className="text-[11px] font-black text-[#ED1C24] uppercase tracking-wide">{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-2.5 mt-auto">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full font-black uppercase tracking-widest transition-colors"
              style={{
                fontSize: '12px',
                letterSpacing: '0.14em',
                paddingTop: '17px',
                paddingBottom: '17px',
                background: loading ? '#E0E0E0' : '#ED1C24',
                color: loading ? '#9A9A9A' : 'white',
              }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white animate-spin inline-block" style={{borderRadius:'50%'}}/>
                    Guardando...
                  </span>
                : 'Crear cuenta'
              }
            </button>
            <button
              onClick={() => setStep(1)}
              className="w-full font-black uppercase tracking-widest border-2 border-[#E0E0E0] text-[#9A9A9A] active:bg-[#F5F5F5] transition-colors"
              style={{ fontSize: '11px', letterSpacing: '0.14em', paddingTop: '14px', paddingBottom: '14px' }}
            >
              Editar datos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}