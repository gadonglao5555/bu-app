// SKHOE — đếm rep bằng AI nhận diện tư thế (MediaPipe Pose Landmarker), chạy hoàn toàn trên máy.
// Không gửi hình ảnh đi đâu: mô hình + WASM nằm cùng thư mục ứng dụng.
let landmarker = null, loading = null;

export let delegateUsed = '';
export async function loadPose(onStatus, pref = 'CPU') {
  if (landmarker) return landmarker;
  if (loading) return loading;
  loading = (async () => {
    onStatus && onStatus('Đang nạp bộ nhận diện tư thế (~25 MB, chỉ lần đầu)…');
    const { FilesetResolver, PoseLandmarker } = await import('./vision_bundle.mjs');
    const base = new URL('./wasm', import.meta.url).href;
    const fs = await FilesetResolver.forVisionTasks(base);
    const b64 = (await import('./pose_model.js')).default;
    const bin = atob(b64), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const opts = d => ({ baseOptions: { modelAssetBuffer: buf, delegate: d },
      runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
    try { landmarker = await PoseLandmarker.createFromOptions(fs, opts(pref)); delegateUsed = pref; }
    catch (e) { landmarker = await PoseLandmarker.createFromOptions(fs, opts('CPU')); delegateUsed = 'CPU'; }
    onStatus && onStatus('Sẵn sàng');
    return landmarker;
  })();
  try { return await loading; } finally { loading = null; }
}

const ang = (a, b, c) => { // góc ABC, độ, 3D
  const v1 = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)], v2 = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const d = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], m = Math.hypot(...v1) * Math.hypot(...v2);
  return m ? Math.acos(Math.max(-1, Math.min(1, d / m))) * 180 / Math.PI : 180;
};
const vis = (lm, ids) => ids.reduce((s, i) => s + (lm[i].visibility ?? 1), 0) / ids.length;

export const EXERCISES = {
  pushup: { n: 'Chống đẩy (Push-up)', tip: 'Đặt máy dưới sàn cách 1–1,5 m, nghiêng 30–45° so với người, dựng máy để thấy ít nhất vai, khuỷu, cổ tay và hông của bên gần máy. Hay đếm thiếu thì tăng Độ nhạy AI lên 4–5 trong Cài đặt (mức 5 tính cả rep chưa đủ sâu nhưng vẫn báo lỗi).' },
  squat: { n: 'Squat (Squat)', tip: 'Dựng điện thoại cao ngang hông, cách 2–3 m, thấy toàn thân. Đặt chéo 45° để đo độ sâu tốt nhất.' },
  situp: { n: 'Gập bụng (Sit-up)', tip: 'Đặt điện thoại bên hông, cách 1,5–2 m, thấy vai – hông – gối.' },
  pullup: { n: 'Hít xà (Pull-up)', tip: 'Dựng điện thoại phía trước xà, cách 2–3 m, thấy cả tay trên xà và hông.' },
  hang: { n: 'Treo xà (Dead Hang)', tip: 'Dựng điện thoại phía trước xà, thấy tay trên xà và người. Đồng hồ chạy khi tay duỗi trên đầu.' },
};

// Bộ đếm theo máy trạng thái (state machine). Trả về sự kiện để giao diện đọc/hiển thị.
// sens 1–5: càng cao càng dễ tính rep (dùng khi máy đặt xa/nghiêng và hay đếm thiếu)
export function makeCounter(type, sens = 3, countShallow = false) {
  const k = Math.min(5, Math.max(1, sens | 0)) - 1;
  const T = { pEnter: [0.7, 0.75, 0.8, 0.83, 0.86][k], pDeep: [0.4, 0.45, 0.55, 0.62, 0.7][k], eDeep: [90, 95, 105, 112, 120][k],
    sEnter: [0.8, 0.85, 0.88, 0.9, 0.92][k], kDeep: [95, 100, 108, 115, 120][k], dA: (k - 2) * 5 };
  const shallowOk = countShallow || k === 4;
  const S = { type, reps: 0, bad: 0, scores: [], faults: {}, phase: 'up', min: 999, max: 0, worst: 0, t0: 0, hangMs: 0, lastT: 0, ema: null, msg: '', swing: [0, 0] };
  const fault = k => (S.faults[k] = (S.faults[k] || 0) + 1);
  // Làm mượt theo thời gian thực: máy chậm (ít hình/giây) không bị trễ và "cùn" biên độ rep như khi làm mượt theo số hình.
  const smooth = v => (S.ema = S.ema == null ? v : S.ema + (v - S.ema) * S.a);
  const finish = (ok, score, msgs, now) => {
    if (ok) { S.reps++; S.scores.push(score); } else S.bad++;
    msgs.forEach(fault); S.msg = msgs.length ? msgs.join(' · ') : 'Tốt';
    S.min = 999; S.max = 0; S.worst = 0; S.t0 = now; S.swing = [1, 0];
    return { rep: ok, n: S.reps, score, msgs };
  };

  function step(lm, w, now) { // lm: landmark ảnh (0..1), w: world landmark (mét)
    if (!lm || !w) return null;
    S.a = S.pt ? Math.min(0.9, Math.max(0.2, 1 - Math.exp(-(now - S.pt) / 80))) : 1; S.pt = now;
    const L = vis(lm, [11, 13, 15, 23]), R = vis(lm, [12, 14, 16, 24]);
    const [sh, el, wr, hp, kn, an] = L >= R ? [11, 13, 15, 23, 25, 27] : [12, 14, 16, 24, 26, 28];
    const need = type === 'pushup' ? [sh, wr] : type === 'squat' ? [hp, an] : null;
    if ((need ? vis(lm, need) : Math.max(L, R)) < 0.45) { S.msg = 'Không thấy rõ người — chỉnh lại vị trí điện thoại'; return { lost: true }; }
    if (!S.t0) S.t0 = now;

    const V = i => lm[i].visibility ?? 0;
    if (type === 'pushup') {
      // Tín hiệu chính (đếm): khoảng cách dọc vai–cổ tay trên ảnh, chuẩn hoá theo mức cao nhất đã thấy.
      // Hoạt động cả khi máy đặt thẳng mặt dưới sàn (góc khuỷu 3D khi đó kém tin cậy).
      // dùng bên nhìn rõ hơn (máy đặt nghiêng 45° thì bên xa thường bị che)
      const both = Math.min(L, R) > 0.7, shY = both ? (lm[11].y + lm[12].y) / 2 : lm[sh].y, wrY = both ? (lm[15].y + lm[16].y) / 2 : lm[wr].y;
      const d = Math.max(0, wrY - shY);
      S.maxD = Math.max((S.maxD || 0) * 0.9995, d);
      const pr = S.maxD > 0.03 ? smooth(d / S.maxD) : 1;
      const e = ang(w[sh], w[el], w[wr]), elOk = V(el) > 0.5 && V(wr) > 0.5;
      const end = V(an) > 0.6 ? an : kn, bodyOk = V(hp) > 0.6 && V(end) > 0.6;
      const body = bodyOk ? ang(w[sh], w[hp], w[end]) : 180;
      const lineY = (w[sh].y + w[end].y) / 2, sag = w[hp].y - lineY;
      S.dbg = `tiến trình ${Math.round(pr * 100)}% · khuỷu ${Math.round(e)}°${bodyOk ? ' · thân ' + Math.round(body) + '°' : ''}`;
      if (S.phase === 'up' && pr < T.pEnter && S.maxD > 0.03) { S.phase = 'down'; S.min = 9; S.minE = 999; S.worst = 180; }
      if (S.phase === 'down') {
        S.min = Math.min(S.min, pr); if (elOk) S.minE = Math.min(S.minE, e);
        if (bodyOk && body < S.worst) { S.worst = body; S.swing[1] = sag > 0 ? 1 : -1; }
        if (pr > Math.min(0.95, T.pEnter + 0.1)) {
          S.phase = 'up'; const m = []; let sc = 100;
          const deep = S.min <= T.pDeep || S.minE <= T.eDeep;
          if (!deep) { m.push('Chưa đủ sâu'); sc -= 30; }
          if (S.worst < 160) { if (S.swing[1] > 0) { m.push('Võng lưng'); sc -= 25; } else { m.push('Mông quá cao'); sc -= 15; } }
          if (now - S.t0 < 700) { m.push('Quá nhanh'); sc -= 10; }
          return finish(deep || shallowOk, Math.max(0, sc), m, now);
        }
      }
      return { angle: e };
    }
    if (type === 'squat') {
      // Đếm theo độ hạ hông trên ảnh (hông–cổ chân), độ sâu: hông ngang/thấp hơn gối hoặc góc gối ≤ 100°
      const hy = (lm[23].y + lm[24].y) / 2, ay = (lm[27].y + lm[28].y) / 2, ky = (lm[25].y + lm[26].y) / 2;
      const d = Math.max(0, ay - hy); S.maxD = Math.max((S.maxD || 0) * 0.9995, d);
      const pr = S.maxD > 0.03 ? smooth(d / S.maxD) : 1;
      const k = ang(w[hp], w[kn], w[an]);
      const torso = Math.atan2(Math.abs(w[sh].x - w[hp].x), Math.abs(w[sh].y - w[hp].y)) * 180 / Math.PI;
      const kneeW = Math.abs(w[25].x - w[26].x), ankW = Math.abs(w[27].x - w[28].x);
      S.dbg = `tiến trình ${Math.round(pr * 100)}% · gối ${Math.round(k)}°`;
      if (S.phase === 'up' && pr < T.sEnter && S.maxD > 0.03) { S.phase = 'down'; S.min = 999; S.max = 0; S.deepY = 0; }
      if (S.phase === 'down') {
        S.min = Math.min(S.min, k); S.max = Math.max(S.max, torso);
        if (hy >= ky - 0.02) S.deepY = 1;
        if (ankW > 0.05 && kneeW < ankW * 0.8 && V(25) > 0.6 && V(26) > 0.6) S.swing[1] = 1;
        if (pr > Math.min(0.97, T.sEnter + 0.06)) {
          S.phase = 'up'; const m = []; let sc = 100; const deep = S.min <= T.kDeep || S.deepY === 1;
          if (!deep) { m.push('Chưa đủ sâu'); sc -= 30; }
          if (S.max > 50) { m.push('Đổ người quá nhiều'); sc -= 15; }
          if (S.swing[1] === 1) { m.push('Gối chụm vào trong'); sc -= 20; }
          if (now - S.t0 < 900) { m.push('Quá nhanh'); sc -= 10; }
          return finish(deep || shallowOk, Math.max(0, sc), m, now);
        }
      }
      return { angle: k };
    }
    if (type === 'situp') {
      const h = smooth(ang(w[sh], w[hp], w[kn]));
      if (S.phase === 'up' && h > 120) S.phase = 'lying';
      if (S.phase === 'lying' && h < 110 + T.dA) S.phase = 'rising';
      if (S.phase === 'rising') {
        S.min = Math.min(S.min, h);
        if (h > 120) {
          S.phase = 'lying'; const m = []; const ok = S.min <= 75 + T.dA * 2; let sc = 100;
          if (!ok) m.push('Chưa gập đủ'); if (now - S.t0 < 800) { m.push('Quá nhanh, dùng đà'); sc -= 15; }
          return finish(ok, sc, m, now);
        }
      }
      return { angle: h };
    }
    if (type === 'pullup') {
      const e = smooth(ang(w[sh], w[el], w[wr]));
      const chinOver = lm[0].y < Math.min(lm[15].y, lm[16].y) + 0.01;
      const hx = (lm[23].x + lm[24].x) / 2;
      if (S.phase === 'up' && e > 150 - T.dA) S.phase = 'hang';
      if (S.phase === 'hang' && e < 120 + T.dA) { S.phase = 'pull'; S.swing = [hx, hx]; S.max = 0; }
      if (S.phase === 'pull') {
        if (chinOver) S.max = 1;
        S.swing[0] = Math.min(S.swing[0], hx); S.swing[1] = Math.max(S.swing[1], hx);
        if (e > 150 - T.dA) {
          S.phase = 'hang'; const m = []; const ok = S.max === 1; let sc = 100;
          if (!ok) m.push('Cằm chưa qua xà');
          if (S.swing[1] - S.swing[0] > 0.12) { m.push('Đu người lấy đà'); sc -= 15; }
          return finish(ok, sc, m, now);
        }
      }
      return { angle: e };
    }
    if (type === 'hang') {
      const e = Math.min(ang(w[11], w[13], w[15]), ang(w[12], w[14], w[16]));
      const handsUp = lm[15].y < lm[0].y && lm[16].y < lm[0].y;
      const active = handsUp && e > 140;
      if (active && S.lastT) S.hangMs += now - S.lastT;
      S.lastT = active ? now : 0;
      S.msg = active ? 'Đang treo' : 'Đưa hai tay lên xà, duỗi thẳng tay';
      return { hang: active, secs: Math.floor(S.hangMs / 1000) };
    }
    return null;
  }
  const result = () => ({ type, reps: S.reps, bad: S.bad, secs: Math.round(S.hangMs / 1000),
    score: S.scores.length ? Math.round(S.scores.reduce((a, b) => a + b, 0) / S.scores.length) : (type === 'hang' ? null : 0), faults: { ...S.faults } });
  return { step, result, state: S };
}

export function resetPose() { try { landmarker && landmarker.close(); } catch {} landmarker = null; }
export function detect(video, ts) {
  if (!landmarker) return null;
  const r = landmarker.detectForVideo(video, ts);
  lastConf = r && r.landmarks && r.landmarks[0] ? r.landmarks[0].filter((_, i) => i >= 11 && i <= 28).reduce((a, p) => a + (p.visibility ?? 0), 0) / 18 : 0;
  return r && r.landmarks && r.landmarks[0] ? { lm: r.landmarks[0], w: r.worldLandmarks[0] } : null;
}

export let lastConf = 0;
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
export function draw(ctx, lm, W, H, mirror, color) {
  ctx.clearRect(0, 0, W, H);
  if (!lm) return;
  const X = p => (mirror ? 1 - p.x : p.x) * W, Y = p => p.y * H;
  ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (const [a, b] of BONES) { if ((lm[a].visibility ?? 1) < 0.4 || (lm[b].visibility ?? 1) < 0.4) continue; ctx.beginPath(); ctx.moveTo(X(lm[a]), Y(lm[a])); ctx.lineTo(X(lm[b]), Y(lm[b])); ctx.stroke(); }
  ctx.fillStyle = '#fff';
  for (const i of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { if ((lm[i].visibility ?? 1) < 0.4) continue; ctx.beginPath(); ctx.arc(X(lm[i]), Y(lm[i]), 6, 0, 7); ctx.fill(); }
}
