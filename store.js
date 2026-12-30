// I-KHOE — kho dữ liệu mã hoá, KHÔNG cần PIN hay vân tay (theo yêu cầu: mở app là tập được ngay).
// Mỗi hồ sơ người tập là một khối dữ liệu riêng, mã hoá AES-256-GCM bằng "khoá máy":
//  • Trong APK: khoá ngẫu nhiên 256-bit được bọc bởi khoá trong Android Keystore (chip bảo mật của máy),
//    không xuất ra được và không nằm trong bản sao lưu của Android.
//  • Trên web: CryptoKey không xuất được (non-extractable) lưu trong IndexedDB của trình duyệt.
// Đánh đổi: ai cầm được điện thoại đang mở khoá thì mở được app; mã hoá chỉ chống đọc trộm tệp dữ liệu.
// Sao lưu/chuyển máy = tệp mã hoá bằng mật khẩu riêng (PBKDF2-SHA256 600.000 vòng).
import { N } from './native.js';
const enc = new TextEncoder(), dec = new TextDecoder();
const ITER = 600000;
const b64 = u => { const a = new Uint8Array(u); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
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
// Các khoá bắt đầu bằng một tiền tố
async function keysOf(pre) { const d = await db(); if (!d) return Object.keys(mem).filter(k => k.startsWith(pre)); return new Promise(r => { const q = d.transaction('kv').objectStore('kv').getAllKeys(IDBKeyRange.bound(pre, pre + '\uffff')); q.onsuccess = () => r(q.result); q.onerror = () => r([]); }); }
export const persistent = async () => !!(await db());

async function kek(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey', 'encrypt', 'decrypt']);
}

// ---------- Khoá máy ----------
let DK = null;
async function deviceKey() {
  if (DK) return DK;
  if (N) {
    const r = await N.deviceKey(); const raw = unb64(r.key);
    try { DK = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); } finally { raw.fill(0); }
    return DK;
  }
  let k = await get('devkey');
  if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await put('devkey', k); }
  return (DK = k);
}
async function encObj(obj) { const iv = rnd(12); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deviceKey(), enc.encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function decObj(b) { if (!b) return null; const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.iv) }, await deviceKey(), unb64(b.ct)); return JSON.parse(dec.decode(pt)); }

// ---------- Hồ sơ người tập ----------
// index = { profiles: [{ id, name, color }], last } — cũng được mã hoá
export async function getIndex() { return (await decObj(await get('index'))) || { profiles: [], last: null }; }
export async function setIndex(ix) { await put('index', await encObj(ix)); }
export async function loadProfile(id) { return decObj(await get('vault:' + id)); }
export async function saveProfile(id, obj) { if (id && obj) await put('vault:' + id, await encObj(obj)); }
// Giọng thật: mỗi đoạn thu là một bản ghi mã hoá riêng, để thu câu nào chỉ ghi câu đó
const vk = (pid, id) => `voice:${pid}:${id}`;
export async function putVoice(pid, id, rec) { await put(vk(pid, id), await encObj(rec)); }
export async function delVoice(pid, id) { await del(vk(pid, id)); }
export async function voiceIds(pid) { const p = vk(pid, ''); return (await keysOf(p)).map(k => k.slice(p.length)); }
export async function allVoice(pid) { const o = {}; for (const id of await voiceIds(pid)) { try { o[id] = await decObj(await get(vk(pid, id))); } catch {} } return o; }
export async function clearVoice(pid) { for (const id of await voiceIds(pid)) await delVoice(pid, id); }

// Câu truyền động lực dạng ghi âm: tiền tố riêng để không lẫn với giọng đếm rep
const qk = (pid, id) => `quote:${pid}:${id}`;
export async function putQuote(pid, id, rec) { await put(qk(pid, id), await encObj(rec)); }
export async function getQuote(pid, id) { return decObj(await get(qk(pid, id))); }
export async function delQuote(pid, id) { await del(qk(pid, id)); }
export async function quoteIds(pid) { const p = qk(pid, ''); return (await keysOf(p)).map(k => k.slice(p.length)); }
export async function allQuotes(pid) { const o = {}; for (const id of await quoteIds(pid)) { try { o[id] = await getQuote(pid, id); } catch {} } return o; }
export async function clearQuotes(pid) { for (const id of await quoteIds(pid)) await delQuote(pid, id); }

export async function deleteProfile(id) {
  await del('vault:' + id); await clearVoice(id); await clearQuotes(id); const ix = await getIndex();
  ix.profiles = ix.profiles.filter(p => p.id !== id); if (ix.last === id) ix.last = ix.profiles[0]?.id || null; await setIndex(ix);
}

// ---------- Dữ liệu bản cũ (có PIN) ----------
export const hasLegacy = async () => !!(await get('meta'));
export async function openLegacy(pin) {
  const m = await get('meta'); if (!m) return null;
  const k = await kek(pin, unb64(m.salt));
  const dek = await crypto.subtle.unwrapKey('raw', unb64(m.wrapped), k, { name: 'AES-GCM', iv: unb64(m.iv) }, 'AES-GCM', false, ['decrypt']);
  const b = await get('vault'); if (!b) return {};
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.iv) }, dek, unb64(b.ct))));
}
export async function dropLegacy() { for (const k of ['meta', 'vault', 'bioKey']) await del(k); }

// Sao lưu để chuyển máy: mã hoá bằng mật khẩu sao lưu riêng (không phải khoá trên máy)
export async function exportBackup(obj, pass) {
  const salt = rnd(16), iv = rnd(12), k = await kek(pass, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  return JSON.stringify({ app: 'Bu', v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}
export async function importBackup(text, pass) {
  const j = JSON.parse(text); if (j.app !== 'Bu') throw new Error('Không phải tệp sao lưu của I-KHOE');
  const k = await kek(pass, unb64(j.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, k, unb64(j.ct));
  return JSON.parse(dec.decode(pt));
}
export async function wipeAll() {
  const ix = await getIndex(); for (const p of ix.profiles) await del('vault:' + p.id);
  for (const k of [...await keysOf('voice:'), ...await keysOf('quote:')]) await del(k);
  await del('index'); await dropLegacy();
}
