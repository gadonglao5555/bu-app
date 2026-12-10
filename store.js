// Bự — kho dữ liệu mã hoá. AES-GCM 256-bit (Web Crypto), khoá dữ liệu (DEK) ngẫu nhiên,
// được bọc (wrap) bằng khoá sinh từ mã PIN qua PBKDF2-SHA256 600.000 vòng (mức OWASP khuyến nghị).
// Vân tay/khuôn mặt: dùng WebAuthn — dữ liệu sinh trắc học KHÔNG BAO GIỜ rời chip bảo mật của máy;
// ứng dụng chỉ nhận chữ ký "đã xác thực". Sao lưu = tệp mã hoá bằng mật khẩu riêng, không chứa khoá sinh trắc.
import { N } from './native.js';
const enc = new TextEncoder(), dec = new TextDecoder();
const ITER = 600000;
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));

// IndexedDB đơn giản, có dự phòng bộ nhớ tạm nếu trình duyệt chặn
let mem = {}, dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise(res => {
    try { const r = indexedDB.open('bu-vault', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); }
  });
  return dbp;
}
async function get(k) { const d = await db(); if (!d) return mem[k]; return new Promise(r => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(undefined); }); }
async function put(k, v) { const d = await db(); if (!d) { mem[k] = v; return; } return new Promise(r => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = r; t.onerror = r; }); }
async function del(k) { const d = await db(); if (!d) { delete mem[k]; return; } return new Promise(r => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = r; t.onerror = r; }); }
export const persistent = async () => !!(await db());

async function kek(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey', 'encrypt', 'decrypt']);
}
let DEK = null;
export const isSetup = async () => !!(await get('meta'));
export const unlocked = () => !!DEK;
export function lock() { DEK = null; }

export async function setup(pin) {
  const salt = rnd(16), iv = rnd(12), k = await kek(pin, salt);
  const dek = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const wrapped = await crypto.subtle.wrapKey('raw', dek, k, { name: 'AES-GCM', iv });
  await put('meta', { v: 1, salt: b64(salt), iv: b64(iv), wrapped: b64(wrapped), fails: 0 });
  DEK = await crypto.subtle.importKey('raw', await crypto.subtle.exportKey('raw', dek), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return true;
}
export async function unlockPin(pin) {
  const m = await get('meta'); if (!m) return false;
  if (m.until && Date.now() < m.until) throw new Error(`Bị khoá tạm vì nhập sai nhiều lần. Thử lại sau ${Math.ceil((m.until - Date.now()) / 1000)} giây.`);
  try {
    const k = await kek(pin, unb64(m.salt));
    DEK = await crypto.subtle.unwrapKey('raw', unb64(m.wrapped), k, { name: 'AES-GCM', iv: unb64(m.iv) }, 'AES-GCM', false, ['encrypt', 'decrypt']);
    m.fails = 0; m.until = 0; await put('meta', m); return true;
  } catch {
    m.fails = (m.fails || 0) + 1; if (m.fails >= 5) m.until = Date.now() + 30000 * 2 ** (m.fails - 5); await put('meta', m); return false;
  }
}
export async function changePin(oldPin, newPin) {
  const m = await get('meta'); const k = await kek(oldPin, unb64(m.salt));
  const raw = await crypto.subtle.unwrapKey('raw', unb64(m.wrapped), k, { name: 'AES-GCM', iv: unb64(m.iv) }, 'AES-GCM', true, ['encrypt', 'decrypt']);
  const salt = rnd(16), iv = rnd(12), k2 = await kek(newPin, salt);
  const wrapped = await crypto.subtle.wrapKey('raw', raw, k2, { name: 'AES-GCM', iv });
  await put('meta', { ...m, salt: b64(salt), iv: b64(iv), wrapped: b64(wrapped) });
}

// Sinh trắc học.
// • Trong APK: BiometricPrompt + khoá AES-256-GCM trong Android Keystore (chip bảo mật). Khoá dữ liệu (DEK)
//   được mã hoá bằng khoá Keystore; chỉ giải mã được ngay sau khi quét đúng vân tay. Thêm/xoá vân tay trong
//   Cài đặt máy sẽ làm khoá vô hiệu (phải bật lại bằng PIN). Vân tay không bao giờ rời chip bảo mật.
// • Trên web: WebAuthn (passkey nền tảng), bản sao DEK không xuất được (non-extractable) trong IndexedDB.
export const bioNeedsPin = () => !!N;
export const bioAvailable = async () => {
  if (N) { try { return !!(await N.bioStatus()).available; } catch { return false; } }
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; }
};
export async function bioEnroll(pin) {
  if (!DEK) throw new Error('Cần mở khoá trước');
  if (N) {
    const m = await get('meta'); let raw;
    try { const k = await kek(String(pin || ''), unb64(m.salt));
      const ext = await crypto.subtle.unwrapKey('raw', unb64(m.wrapped), k, { name: 'AES-GCM', iv: unb64(m.iv) }, 'AES-GCM', true, ['encrypt', 'decrypt']);
      raw = new Uint8Array(await crypto.subtle.exportKey('raw', ext)); } catch { throw new Error('PIN không đúng'); }
    try { await N.bioEnroll({ secret: b64(raw) }); } finally { raw.fill(0); }
    m.bio = 'android-keystore'; await put('meta', m); await del('bioKey'); return true;
  }
  const cred = await navigator.credentials.create({ publicKey: {
    challenge: rnd(32), rp: { name: 'Bự' }, user: { id: rnd(16), name: 'bu-local', displayName: 'Bự' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
  const m = await get('meta'); m.bio = b64(cred.rawId); await put('meta', m);
  // bản sao DEK không xuất được, chỉ dùng trên máy này
  await put('bioKey', DEK);
  return true;
}
export async function bioUnlock() {
  const m = await get('meta'); if (!m || !m.bio) return false;
  if (N) {
    let r; try { r = await N.bioUnlock(); } catch (e) {
      if (e && e.code === 'INVALIDATED') { delete m.bio; await put('meta', m); }
      if (e && String(e.code || '').startsWith('CANCEL_')) return false; throw e; }
    const raw = unb64(r.secret);
    try { DEK = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); } finally { raw.fill(0); }
    return true;
  }
  const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(m.bio) }], userVerification: 'required', timeout: 60000 } });
  if (!a || !(a.response.authenticatorData && (new Uint8Array(a.response.authenticatorData)[32] & 0x04))) return false; // cờ UV = người dùng đã xác minh
  const k = await get('bioKey'); if (!k) return false; DEK = k; return true;
}
export const bioEnrolled = async () => {
  const m = (await get('meta')) || {}; if (!m.bio) return false;
  if (N) { try { return !!(await N.bioStatus()).enrolled; } catch { return false; } }
  return true;
};
export async function bioRemove() { const m = await get('meta'); delete m.bio; await put('meta', m); await del('bioKey'); if (N) try { await N.bioRemove(); } catch {} }

export async function load() {
  const b = await get('vault'); if (!b) return null;
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.iv) }, DEK, unb64(b.ct));
  return JSON.parse(dec.decode(pt));
}
export async function save(obj) {
  if (!DEK) return; const iv = rnd(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, DEK, enc.encode(JSON.stringify(obj)));
  await put('vault', { iv: b64(iv), ct: b64(ct) });
}

// Sao lưu để chuyển máy: mã hoá bằng mật khẩu sao lưu riêng (không phải khoá trên máy)
export async function exportBackup(obj, pass) {
  const salt = rnd(16), iv = rnd(12), k = await kek(pass, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  return JSON.stringify({ app: 'Bu', v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}
export async function importBackup(text, pass) {
  const j = JSON.parse(text); if (j.app !== 'Bu') throw new Error('Không phải tệp sao lưu của Bự');
  const k = await kek(pass, unb64(j.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, k, unb64(j.ct));
  return JSON.parse(dec.decode(pt));
}
export async function wipe() { for (const k of ['meta', 'vault', 'bioKey']) await del(k); DEK = null; if (N) try { await N.bioRemove(); } catch {} }
