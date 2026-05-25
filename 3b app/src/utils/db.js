const DB_NAME    = '3bquest';
const DB_VERSION = 1;
const STORE      = 'usuarios';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'telefono' });
        store.createIndex('email', 'email', { unique: true });
      }
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}

export async function register({ nombre, apellido, telefono, email, pass, colonia }) {
  const db   = await openDB();
  const user = { nombre, apellido, telefono: telefono.trim(), email, pass, colonia, creadoEn: Date.now() };
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readwrite');
    const req = tx.objectStore(STORE).add(user);
    req.onsuccess = () => resolve(user);
    req.onerror   = () => reject(new Error('El teléfono ya está registrado.'));
  });
}

export async function login(telefono, pass) {
  const db   = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(telefono.trim());
    req.onsuccess = e => {
      const user = e.target.result;
      if (!user)            return reject(new Error('Usuario no encontrado.'));
      if (user.pass !== pass) return reject(new Error('Contraseña incorrecta.'));
      resolve(user);
    };
    req.onerror = () => reject(new Error('Error al acceder a la base de datos.'));
  });
}

export async function getUser(telefono) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(telefono.trim());
    req.onsuccess = e => resolve(e.target.result || null);
    req.onerror   = () => reject(new Error('Error al leer usuario.'));
  });
}