// Cầu nối tới app Android gốc (Capacitor). Trên bản web (GitHub Pages) N = null và app chạy như cũ.
export const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export let N = null;  // cầu nối tới BuNativePlugin
export let LN = null; // thông báo hẹn giờ của hệ thống (@capacitor/local-notifications): báo đúng giờ kể cả khi app đã tắt
// Không dùng await ở cấp cao nhất: WebView trước bản 89 không hiểu và app sẽ đứng ở màn chờ. app.js đợi "ready" rồi mới mở.
export const ready = !isNative ? Promise.resolve() : import('./capacitor-core.js').then(m => { N = m.registerPlugin('BuNative'); LN = m.registerPlugin('LocalNotifications'); return 0; })
  .catch(e => { console.warn('Không nạp được cầu nối gốc', e); });
