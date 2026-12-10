// Bự — đếm rep bằng AI nhận diện tư thế (MediaPipe Pose Landmarker), chạy hoàn toàn trên máy.
// Không gửi hình ảnh đi đâu: mô hình + WASM nằm cùng thư mục ứng dụng.
let landmarker = null, loading = null;

export async function loadPose(onStatus) {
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
    try { landmarker = await PoseLandmarker.createFromOptions(fs, opts('GPU')); }
    catch (e) { landmarker = await PoseLandmarker.createFromOptions(fs, opts('CPU')); }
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
  pushup: { n: 'Chống đẩy (Push-up)', tip: 'Đặt điện thoại dưới sàn cách đầu 1,5–2 m, dựng nghiêng để thấy vai, khuỷu tay, hông. Đặt chéo 30–45° sẽ chấm lỗi võng lưng chính xác hơn.' },
  squat: { n: 'Squat (Squat)', tip: 'Dựng điện thoại cao ngang hông, cách 2–3 m, thấy toàn thân. Đặt chéo 45° để đo độ sâu tốt nhất.' },
  situp: { n: 'Gập bụng (Sit-up)', tip: 'Đặt điện thoại bên hông, cách 1,5–2 m, thấy vai – hông – gối.' },
  pullup: { n: 'Hít xà (Pull-up)', tip: 'Dựng điện thoại phía trước xà, cách 2–3 m, thấy cả tay trên xà và hông.' },
  hang: { n: 'Treo xà (Dead Hang)', tip: 'Dựng điện thoại phía trước xà, thấy tay trên xà và người. Đồng hồ chạy khi tay duỗi trên đầu.' },
};

// Bộ đếm theo máy trạng thái (state machine). Trả về sự kiện để giao diện đọc/hiển thị.
export function makeCounter(type) {
  const S = { type, reps: 0, bad: 0, scores: [], faults: {}, phase: 'up', min: 999, max: 0, worst: 0, t0: 0, hangMs: 0, lastT: 0, ema: null, msg: '', swing: [0, 0] };
  const fault = k => (S.faults[k] = (S.faults[k] || 0) + 1);
  const smooth = v => (S.ema = S.ema == null ? v : S.ema * 0.5 + v * 0.5);
  const finish = (ok, score, msgs, now) => {
    if (ok) { S.reps++; S.scores.push(score); } else S.bad++;
    msgs.forEach(fault); S.msg = msgs.length ? msgs.join(' · ') : 'Tốt';
    S.min = 999; S.max = 0; S.worst = 0; S.t0 = now; S.swing = [1, 0];
    return { rep: ok, n: S.reps, score, msgs };
  };

  function step(lm, w, now) { // lm: landmark ảnh (0..1), w: world landmark (mét)
    if (!lm || !w) return null;
    const L = vis(lm, [11, 13, 15, 23]), R = vis(lm, [12, 14, 16, 24]);
    const [sh, el, wr, hp, kn, an] = L >= R ? [11, 13, 15, 23, 25, 27] : [12, 14, 16, 24, 26, 28];
    if (Math.max(L, R) < 0.45) { S.msg = 'Không thấy rõ người — chỉnh lại vị trí điện thoại'; return { lost: true }; }
    if (!S.t0) S.t0 = now;

    if (type === 'pushup') {
      const e = smooth(ang(w[sh], w[el], w[wr]));
      const legOk = (lm[an].visibility ?? 0) > 0.5, end = legOk ? an : kn;
      const body = ang(w[sh], w[hp], w[end]);
      // hông thấp hơn đường vai–chân (trục y hướng xuống) => võng lưng; cao hơn => mông cao
      const t = 0.5, lineY = w[sh].y + (w[end].y - w[sh].y) * t, sag = w[hp].y - lineY;
      if (S.phase === 'up' && e < 140) { S.phase = 'down'; }
      if (S.phase === 'down') {
        S.min = Math.min(S.min, e);
        if (body < S.worst || !S.worst) S.worst = body;
        if (body < 160) S.swing[1] = sag > 0 ? 1 : -1;
        if (e > 155) {
          S.phase = 'up'; const m = []; let sc = 100;
          const deep = S.min <= 95;
          if (!deep) m.push('Chưa đủ sâu');
          if (S.worst && S.worst < 160) { if (S.swing[1] > 0) { m.push('Võng lưng'); sc -= 25; } else { m.push('Mông quá cao'); sc -= 15; } }
          if (now - S.t0 < 700) { m.push('Quá nhanh'); sc -= 10; }
          if (S.min > 80 && S.min <= 95) sc -= 5;
          return finish(deep, Math.max(0, sc), m, now);
        }
      }
      return { angle: e, body };
    }
    if (type === 'squat') {
      const k = smooth(ang(w[hp], w[kn], w[an]));
      const torso = Math.atan2(Math.abs(w[sh].x - w[hp].x), Math.abs(w[sh].y - w[hp].y)) * 180 / Math.PI;
      const kneeW = Math.abs(w[25].x - w[26].x), ankW = Math.abs(w[27].x - w[28].x);
      if (S.phase === 'up' && k < 140) S.phase = 'down';
      if (S.phase === 'down') {
        S.min = Math.min(S.min, k); S.max = Math.max(S.max, torso);
        if (ankW > 0.05 && kneeW < ankW * 0.8) S.swing[1] = 1;
        if (k > 160) {
          S.phase = 'up'; const m = []; let sc = 100; const deep = S.min <= 100;
          if (!deep) m.push('Chưa đủ sâu');
          if (S.max > 50) { m.push('Đổ người quá nhiều'); sc -= 15; }
          if (S.swing[1] === 1) { m.push('Gối chụm vào trong'); sc -= 20; }
          if (now - S.t0 < 900) { m.push('Quá nhanh'); sc -= 10; }
          return finish(deep, Math.max(0, sc), m, now);
        }
      }
      return { angle: k };
    }
    if (type === 'situp') {
      const h = smooth(ang(w[sh], w[hp], w[kn]));
      if (S.phase === 'up' && h > 120) S.phase = 'lying';
      if (S.phase === 'lying' && h < 110) S.phase = 'rising';
      if (S.phase === 'rising') {
        S.min = Math.min(S.min, h);
        if (h > 120) {
          S.phase = 'lying'; const m = []; const ok = S.min <= 75; let sc = 100;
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
      if (S.phase === 'up' && e > 150) S.phase = 'hang';
      if (S.phase === 'hang' && e < 120) { S.phase = 'pull'; S.swing = [hx, hx]; S.max = 0; }
      if (S.phase === 'pull') {
        if (chinOver) S.max = 1;
        S.swing[0] = Math.min(S.swing[0], hx); S.swing[1] = Math.max(S.swing[1], hx);
        if (e > 150) {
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

export function detect(video, ts) {
  if (!landmarker) return null;
  const r = landmarker.detectForVideo(video, ts);
  return r && r.landmarks && r.landmarks[0] ? { lm: r.landmarks[0], w: r.worldLandmarks[0] } : null;
}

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
