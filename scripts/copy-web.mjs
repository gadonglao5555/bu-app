// Chép mã web (ở gốc kho, cũng là bản GitHub Pages) vào www/ để Capacitor đóng gói vào APK.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const FILES = ['index.html', 'app.js', 'ikhoe.js', 'score.js', 'watch.js', 'rpe.js', 'coach.js', 'quotes.js', 'data.js', 'plan.js', 'home.js', 'pose.js', 'pose_model.js', 'face.js', 'face_model.js', 'store.js', 'native.js', 'voice.js',
  'vision_bundle.mjs', 'manifest.json', 'icon-192.png', 'icon-512.png', 'fonts', 'wasm'];
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const f of FILES) cpSync(f, 'www/' + f, { recursive: true });
// thư viện cầu nối Capacitor (chỉ dùng khi chạy trong APK)
cpSync('node_modules/@capacitor/core/dist/index.js', 'www/capacitor-core.js');
console.log('Đã chép web vào www/');
