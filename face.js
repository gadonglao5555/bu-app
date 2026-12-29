// I-KHOE — đếm chống đẩy bằng khoảng cách từ mặt tới camera trước.
// Mặt càng gần máy thì khuôn mặt trong hình càng to: mặt đi xuống (to dần), dừng, rồi đi lên (nhỏ dần) = 1 rep.
// Dùng MediaPipe Face Detector (BlazeFace, 0,2 MB), nhẹ hơn nhiều so với nhận diện cả người. Chỉ tìm vị trí khuôn mặt, không nhận ra là ai, không lưu hình.
let det = null, loading = null, rot = 0, miss = 0;

export async function loadFace() {
  if (det) return det;
  if (loading) return loading;
  loading = (async () => {
    const { FilesetResolver, FaceDetector } = await import('./vision_bundle.mjs');
    const fs = await FilesetResolver.forVisionTasks(new URL('./wasm', import.meta.url).href);
    const buf = Uint8Array.from(atob((await import('./face_model.js')).default), c => c.charCodeAt(0));
    return (det = await FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetBuffer: buf, delegate: 'CPU' }, runningMode: 'VIDEO', minDetectionConfidence: 0.45 }));
  })();
  try { return await loading; } finally { loading = null; }
}
export function resetFace() { try { det && det.close(); } catch {} det = null; rot = 0; miss = 0; }

// Trả về { size } = bề ngang khuôn mặt / cạnh dài khung hình, hoặc null khi không thấy mặt.
// search: chưa thấy mặt thì thử xoay hình, vì máy nằm dưới sàn có thể quay đầu về hướng nào cũng được.
// Hình được thu nhỏ còn 256 điểm ảnh trước khi xử lý cho nhẹ (mô hình chỉ dùng 128).
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { alpha: false });
export function detectFace(video, ts, search) {
  if (!det) return null;
  const W = video.videoWidth || video.width, H = video.videoHeight || video.height, k = 256 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), side = rot % 180 !== 0;
  const cw = side ? h : w, ch = side ? w : h; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.translate(cw / 2, ch / 2); cx.rotate(rot * Math.PI / 180); cx.drawImage(video, -w / 2, -h / 2, w, h);
  const r = det.detectForVideo(cv, ts);
  let b = null; for (const d of r?.detections || []) if (d.boundingBox && (!b || d.boundingBox.width > b.width)) b = d.boundingBox; // người gần máy nhất
  if (!b || !(b.width > 0 && b.height > 0)) { if (search && ++miss >= 6) { miss = 0; rot = (rot + 90) % 360; } return null; }
  miss = 0; return { size: Math.sqrt(b.width * b.height) / 256 };
}

// Khoảng cách ước tính (cm): giả định mặt rộng khoảng 15 cm và ống kính góc nhìn thường gặp, chỉ để người dùng canh chỗ đặt máy.
export const estCm = size => Math.round(15 * 0.8 / size);

// Bộ đếm. x = ln(kích thước mặt): cùng một quãng hạ người cho cùng mức thay đổi dù máy đặt gần hay xa.
// wait: chờ mặt đứng yên ~0,8 giây (tránh đếm nhầm lúc đang vào tư thế) → up: tay thẳng → down: đã hạ xuống → lên lại = 1 rep.
export function faceCounter(sens = 3) {
  const T = [0.36, 0.27, 0.2, 0.15, 0.11][Math.min(5, Math.max(1, sens | 0)) - 1];
  const S = { phase: 'wait', x: null, lo: 0, hi: 0, reps: 0, seen: 0, downAt: 0, lastRep: 0, win: [], exc: [], lum: null, hist: [], T };
  const typ = () => { const a = [...S.exc].sort((p, q) => p - q); return a.length > 1 ? a[a.length >> 1] : 0; }; // quãng hạ người quen thuộc
  const need = () => Math.max(T, typ() * 0.45);
  let raw = [], lt = 0;
  const toWait = () => { S.phase = 'wait'; S.win = []; raw = []; S.x = null; };
  return { S, push(size, lum, now) {
    const dt = lt ? Math.min(400, now - lt) : 0; lt = now; const ev = {};
    if (size) {
      const v = Math.log(size), gap = now - S.seen; if (gap > 400) { raw = []; S.x = null; }
      S.seen = now; raw.push(v); if (raw.length > 3) raw.shift();
      const m = raw.length < 3 ? raw[raw.length - 1] : [...raw].sort((a, b) => a - b)[1]; // trung vị 3 hình: bỏ hình nhận sai lẻ
      S.x = S.x == null ? m : S.x + (m - S.x) * (1 - Math.exp(-dt / 60));
      if (S.phase === 'wait') {
        S.win.push([now, S.x]); while (now - S.win[0][0] > 1000) S.win.shift();
        const xs = S.win.map(w => w[1]);
        if (xs.length >= 5 && now - S.win[0][0] >= 800 && Math.max(...xs) - Math.min(...xs) < 0.12) { S.phase = 'up'; S.lo = S.x; S.lum = lum; ev.ready = true; }
      } else if (S.phase === 'up') {
        S.lo = Math.min(S.x, S.lo + 0.02 * dt / 1000); // theo kịp khi người nhích dần lại gần
        if (S.lum != null) S.lum += (lum - S.lum) * Math.min(1, dt / 2000);
        if (S.x > S.lo + need()) { S.phase = 'down'; S.hi = S.x; S.downAt = now; ev.down = true; }
      } else {
        S.hi = Math.max(S.hi, S.x);
        if (S.hi - S.x >= Math.max(T * 0.75, 0.45 * (typ() || S.hi - S.lo)) && now - S.downAt >= 250 && now - S.lastRep >= 500) {
          S.exc.push(S.hi - S.lo); if (S.exc.length > 5) S.exc.shift();
          S.reps++; S.lastRep = now; S.phase = 'up'; S.lo = S.x; ev.rep = true;
        }
      }
    } else if (S.phase !== 'wait') {
      const lost = now - S.seen;
      // Xuống thấp thì mặt tràn khung hình hoặc che tối camera nên không nhận ra được nữa: vẫn tính là đang ở dưới.
      if (S.phase === 'up') {
        if (lost >= 200 && lost < 1500 && ((S.x != null && S.x > S.lo + need() * 0.5) || (S.lum && lum < S.lum * 0.65))) { S.phase = 'down'; S.hi = Math.max(S.x ?? S.lo, S.lo + need()); S.downAt = S.seen; ev.down = true; }
        else if (lost > 3000) { toWait(); ev.gone = true; }
      } else if (lost > 8000) { toWait(); ev.gone = true; }
    }
    ev.face = !!size; ev.phase = S.phase;
    const span = Math.max(typ(), T * 2); ev.near = S.phase === 'wait' || S.x == null ? 0 : !size && S.phase === 'down' ? 1 : Math.max(0, Math.min(1, (S.x - S.lo) / span));
    S.hist.push(ev.near); if (S.hist.length > 150) S.hist.shift();
    return ev;
  } };
}
