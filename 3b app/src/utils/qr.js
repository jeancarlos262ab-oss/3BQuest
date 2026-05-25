const SECRET = '3BQuest_Tiendas_MX_2025';

function simpleHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0').toUpperCase();
}

export function generateToken(storeId) {
  const hash = simpleHash(storeId + SECRET);
  return `3BQ-${storeId}-${hash}`;
}

export function validateToken(token) {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.trim().split('-');
  
  if (parts.length !== 3 || parts[0] !== '3BQ') return { valid: false };
  const [, storeId, hash] = parts;
  const expected = simpleHash(storeId + SECRET);
  if (hash !== expected) return { valid: false };
  return { valid: true, storeId };
}