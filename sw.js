// SKHOE — service worker: chạy ngoại tuyến. Mã ứng dụng lấy bản mới từ mạng trước (để nhận bản sửa), mất mạng thì dùng bản đã lưu.
// Mô hình AI và WASM (lớn, ít đổi) lấy từ bộ nhớ đệm trước. Không lưu dữ liệu người dùng ở đây.
const C='bu-v10',F=['./','index.html','app.js','store.js','native.js','plan.js','home.js','data.js','pose.js','vision_bundle.mjs','pose_model.js','wasm/vision_wasm_internal.js','wasm/vision_wasm_internal.wasm','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const big=/pose_model\.js|\.wasm$|vision_bundle|vision_wasm/.test(u.pathname);
  e.respondWith(big?caches.match(e.request).then(r=>r||fetch(e.request)):fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));});
