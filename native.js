// Cầu nối tới app Android gốc (Capacitor). Trên bản web (GitHub Pages) N = null và app chạy như cũ.
export const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
let plugin = null;
if (isNative) {
  try { const m = await import('./capacitor-core.js'); plugin = m.registerPlugin('BuNative'); }
  catch (e) { console.warn('Không nạp được cầu nối gốc', e); }
}
export const N = plugin;
