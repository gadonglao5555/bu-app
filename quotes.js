// I-KHOE: ô câu truyền động lực ở màn chính, 30 câu có sẵn, câu tự viết và câu ghi âm.
// 20 câu có tên người nói đều đã đối chiếu với nguồn ghi ở u. Câu tiếng nước ngoài do I-KHOE dịch, nguyên văn (o) hiện trong danh sách.
import * as V from './store.js';
import * as VC from './voice.js';
const own = 'I-KHOE';
export const Q = [
  ['a1', 'Hôm nay chỉ cần hơn hôm qua một chút.', own], ['a2', 'Mệt thì đi chậm lại, đừng quay về.', own], ['a3', 'Mười phút cũng là tập.', own],
  ['a4', 'Cơ thể nhớ từng lần bạn không bỏ cuộc.', own], ['a5', 'Không cần hứng, cần xỏ giày.', own], ['a6', 'Tuổi 40 là lúc bắt đầu khoẻ có chủ đích.', own, , , 35],
  ['a7', 'Nghỉ ngơi cũng là một phần của bài tập.', own], ['a8', 'Cục tạ không biết bạn bận, nó chỉ biết đợi.', own], ['a9', 'Thở sâu một hơi, chuyện khó nhỏ lại một nửa.', own],
  ['a10', 'Người bạn muốn trở thành đang chờ bạn tập xong.', own],
  ['b1', 'Mỗi một người dân yếu ớt, tức là cả nước yếu ớt, mỗi một người dân mạnh khoẻ tức là cả nước mạnh khoẻ.', 'Hồ Chí Minh, Sức khoẻ và thể dục, báo Cứu quốc, 27/3/1946', 'https://nhandan.vn/tu-loi-keu-goi-cua-bac-ho-post258856.html'],
  ['b2', 'Tự tôi, ngày nào tôi cũng tập.', 'Hồ Chí Minh, lời kêu gọi tập thể dục, 3/1946', 'https://nhandan.vn/tu-loi-keu-goi-cua-bac-ho-post258856.html'],
  ['b3', 'Không có việc gì khó, chỉ sợ lòng không bền, đào núi và lấp biển, quyết chí ắt làm nên.', 'Hồ Chí Minh, thơ tặng Thanh niên xung phong, 28/3/1951', 'https://www.sggp.org.vn/nhan-ky-niem-60-nam-bai-tho-cua-bac-ho-tang-tnxp-2831951-2832011-chu-at-lam-nen-lich-su-99612.html'],
  ['b4', 'Gian nan rèn luyện mới thành công.', 'Hồ Chí Minh, Nghe tiếng giã gạo, Nhật ký trong tù', 'https://hoatieu.vn/phan-tich-bai-tho-nghe-tieng-gia-gao-226554'],
  ['b5', 'Có công mài sắt, có ngày nên kim.', 'Tục ngữ Việt Nam', 'https://voh.com.vn/song-dep/co-cong-mai-sat-co-ngay-nen-kim-453392.html'],
  ['b6', 'Đường đi ngàn dặm bắt đầu từ một bước chân.', 'Lão Tử, Đạo đức kinh, chương 64', 'https://www.yellowbridge.com/onlinelit/daodejing64.php', '千里之行，始于足下'],
  ['b7', 'Thắng được người là có sức, thắng được mình mới là mạnh.', 'Lão Tử, Đạo đức kinh, chương 33', 'https://www.yellowbridge.com/onlinelit/daodejing33.php', '胜人者有力，自胜者强'],
  ['b8', 'Thật hổ thẹn khi già đi chỉ vì buông thả, mà chưa kịp thấy mình có thể trở thành người thế nào.', 'Socrates, theo Xenophon, Memorabilia 3.12', 'https://cts.perseids.org/read/greekLit/tlg0032/tlg002/perseus-eng2/3.12.1-3.12.8', 'It is a disgrace to grow old through sheer carelessness before seeing what manner of man you may become'],
  ['b9', 'Mọi thói quen và năng lực đều vững thêm nhờ chính những việc làm tương ứng.', 'Epictetus, Luận đàm, quyển 2, chương 18', 'https://sacred-texts.com/cla/dep/dep050.htm', 'Every habit and every faculty is confirmed and strengthened by the corresponding acts'],
  ['b10', 'Không phải vì khó mà ta thiếu tự tin, chính vì ta thiếu tự tin nên mới thấy khó.', 'Seneca, Thư gửi Lucilius, thư 104', 'https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere/text/letter-104', 'Our lack of confidence is not the result of difficulty; the difficulty comes from our lack of confidence.'],
  ['b11', 'Tâm trí biến mọi trở ngại thành trợ lực cho việc của mình.', 'Marcus Aurelius, Suy tưởng 5.20', 'https://lexundria.com/m_aur_med/5.20/lg', 'The mind converts and changes every hindrance to its activity into an aid'],
  ['b12', 'Điều nên cầu là một tinh thần minh mẫn trong một thân thể khoẻ mạnh.', 'Juvenal, Trào phúng 10, câu 356', 'https://pages.pomona.edu/~cmc24747/sources/juvenal/juv_10.htm', 'Your prayer must be that you may have a sound mind in a sound body.'],
  ['b13', 'Việc lớn làm nên không phải bằng sức mạnh, mà bằng sự bền bỉ.', 'Samuel Johnson, Rasselas, chương 13, 1759', 'https://wist.info/johnson-samuel/2141/', 'Great works are performed, not by strength, but by perseverance.'],
  ['b14', 'Vinh quang thuộc về người thật sự ở trong đấu trường, mặt lấm bụi, mồ hôi và máu.', 'Theodore Roosevelt, diễn văn tại Sorbonne, 23/4/1910', 'https://www.theodorerooseveltcenter.org/encyclopedia/culture-and-society/man-in-the-arena/', 'The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood'],
  ['b15', 'Con người cũng như đi xe đạp: chỉ khi đang đi mới giữ được thăng bằng dễ dàng.', 'Albert Einstein, thư gửi con trai Eduard, 5/2/1930', 'https://quoteinvestigator.com/2015/06/28/bicycle/', 'Beim Menschen ist es wie beim Velo. Nur wenn er faehrt, kann er bequem die Balance halten.'],
  ['b16', 'Đừng bao giờ khuất phục, trừ trước danh dự và lẽ phải.', 'Winston Churchill, nói tại trường Harrow, 29/10/1941', 'https://winstonchurchill.org/1941/10/29/never-give-in/', 'Never give in except to convictions of honour and good sense.'],
  ['b17', 'Thể lực là một trong những chìa khoá quan trọng nhất của thân thể khoẻ mạnh, và còn là nền tảng của trí tuệ năng động, sáng tạo.', 'John F. Kennedy, The Soft American, 1960', 'https://archive.org/stream/the-soft-american-kennedy/The%20Soft%20American%20-%20Kennedy_djvu.txt', 'Physical fitness is not only one of the most important keys to a healthy body; it is the basis of dynamic and creative intellectual activity.'],
  ['b18', 'Chúng ta chọn lên Mặt Trăng và làm những việc khác, không phải vì chúng dễ, mà vì chúng khó.', 'John F. Kennedy, nói tại Đại học Rice, 12/9/1962', 'https://www.presidency.ucsb.edu/documents/address-rice-university-houston-the-nations-space-effort', 'We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard'],
  ['b19', 'Vận động có thể thêm năm tháng cho cuộc sống và thêm sức sống cho năm tháng.', 'Tedros Adhanom Ghebreyesus, Tổng Giám đốc WHO, 25/11/2020', 'https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who', 'Being physically active is critical for health and well-being – it can help to add years to life and life to years'],
  ['b20', 'Không con người nào bị giới hạn.', 'Eliud Kipchoge, Vienna, 10/2019', 'https://www.ineos.com/inch-magazine/articles/eliud-kipchoge/history-is-made/', 'No human is limited'],
].map(([id, t, by, u, o, min]) => ({ id, t, by, u, o, min }));
const MAX = 30; // giây mỗi bản ghi

/** c: { D(), pid(), h, uid, save, render, toast, tab(), ico(k), sheet(html) } */
export function create(c) {
  const $ = s => document.querySelector(s), S = () => { const D = c.D(); return D.mot && D.mot.mine ? D.mot : (D.mot = { mine: [], off: [], auto: false, q: [], cur: '', ...D.mot }); };
  let ids = null, idsOf = '', hideAt = 0, mic = null, playing = '', autoDue = false;
  const all = () => [...S().mine.map(x => ({ ...x, by: x.by || '', own: 1 })), ...Q];
  const pool = () => { const s = S(), age = c.D().settings.profile.age || 0; return all().filter(x => !s.off.includes(x.id) && !(x.min > age)); };
  const cur = () => { const P = pool(); return P.find(x => x.id === S().cur) || P[0] || null; };
  /** Lấy câu kế tiếp trong bộ bài đã xáo: đi hết một lượt mới lặp lại. */
  function next() {
    stop(); const s = S(), P = pool().map(x => x.id), last = s.cur; if (!P.length) { s.cur = ''; return; }
    s.q = s.q.filter(i => P.includes(i) && i !== last);
    if (!s.q.length) { s.q = P.filter(i => i !== last || P.length === 1); for (let i = s.q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s.q[i], s.q[j]] = [s.q[j], s.q[i]]; } }
    s.cur = s.q.shift(); c.save();
  }
  async function load() { const p = c.pid(); const a = new Set(await V.quoteIds(p)); if (p !== c.pid()) return; ids = a; idsOf = p; }
  /** Mỗi lần mở app: một câu mới. Rời app dưới 30 giây rồi quay lại thì giữ nguyên câu. */
  async function open() { next(); autoDue = true; await load(); if (c.D() && c.tab() === 'nha') { c.render(); auto(); } }
  function visible(on) { if (!on) { hideAt = Date.now(); stop(); micOff(); } else if (hideAt && Date.now() - hideAt > 30000) { hideAt = 0; open(); } }
  const hasRec = id => !!ids && idsOf === c.pid() && ids.has(id);
  function auto() { const q = cur(); if (autoDue && S().auto && q && hasRec(q.id)) play(q.id); autoDue = false; }
  function stop() { if (playing) { playing = ''; VC.stop(); paint(); } }
  async function play(id) {
    if (playing === id) return stop(); const p = c.pid(), r = await V.getQuote(p, id).catch(() => null); if (p !== c.pid()) return; if (!r) return c.toast('Không mở được bản ghi');
    playing = id; paint(); VC.playRec(r, 1, () => { if (playing === id) { playing = ''; paint(); } });
  }
  const paint = () => document.querySelectorAll('[data-qp]').forEach(b => { const on = b.dataset.qp === playing; b.setAttribute('aria-label', on ? 'Dừng' : 'Nghe câu ghi âm'); b.innerHTML = c.ico(on ? 'stop' : 'on') + (b.dataset.lb ? (on ? 'Dừng' : 'Nghe') : ''); });
  const text = q => q.t || 'Câu ghi âm của bạn. Bấm loa để nghe.';
  function card() {
    const q = cur(), n = q ? text(q).length : 0;
    return `<section class="mot" aria-label="Câu truyền động lực"><button class="mq" id="mqNext" ${q ? '' : 'data-go="cau"'} aria-live="polite"><span class="mt ${n > 105 ? 's' : n > 60 ? 'm' : ''}">${q ? c.h(text(q)) : 'Thêm câu truyền động lực của bạn.'}</span><small>${q ? c.h(q.own ? q.by || 'Câu của bạn' : q.by) : ''}</small></button>${q && hasRec(q.id) ? `<button class="ib mp" data-qp="${q.id}"></button>` : ''}</section>`;
  }
  function bindCard() { const b = $('#mqNext'); if (b && cur()) b.onclick = () => { next(); c.render(); }; bindPlay(); }
  const bindPlay = () => { document.querySelectorAll('[data-qp]').forEach(b => b.onclick = () => play(b.dataset.qp)); paint(); };

  /* ---------- Màn cài đặt câu ---------- */
  const item = q => `<div class="qi ${S().off.includes(q.id) ? 'off' : ''}"><p>${c.h(text(q))}</p>${q.by ? `<small>${q.u ? `<a href="${q.u}" target="_blank" rel="noopener noreferrer">${c.h(q.by)}</a>` : c.h(q.by)}</small>` : ''}${q.o ? `<small lang="und">Nguyên văn: ${c.h(q.o)}</small>` : ''}
<div class="chips">${hasRec(q.id) ? `<button class="chip" data-qp="${q.id}" data-lb="1"></button>` : ''}<button class="chip" data-qr="${q.id}">${hasRec(q.id) ? 'Ghi lại' : 'Ghi âm'}</button>${q.own ? `<button class="chip" data-qe="${q.id}">Sửa</button>` : `<button class="chip" data-qo="${q.id}" aria-pressed="${!S().off.includes(q.id)}">${S().off.includes(q.id) ? 'Đang ẩn' : 'Đang hiện'}</button>`}</div></div>`;
  function view() {
    if (!ids || idsOf !== c.pid()) { load().then(() => { if (c.D() && c.tab() === 'cau') c.render(); }); return '<p class="mut">Đang mở…</p>'; }
    const s = S();
    return `<button class="btn pri wide" id="qNew">Viết câu mới</button><button class="btn pink wide" id="qRec" style="margin-top:10px">Ghi âm câu mới</button>
<h2>Câu có ghi âm</h2><div class="seg two" role="group" aria-label="Cách phát câu ghi âm"><button data-qa="0" aria-pressed="${!s.auto}">Chỉ khi bấm loa</button><button data-qa="1" aria-pressed="${!!s.auto}">Tự phát khi mở</button></div>
<p class="mut sm">Bản ghi nằm trên máy, được mã hoá, và đi kèm khi bạn tạo tệp sao lưu.</p>
<h2>Câu của bạn</h2>${s.mine.length ? s.mine.map(item).join('') : '<p class="mut">Chưa có câu nào.</p>'}
<h2>Câu có nguồn</h2><p class="mut sm">Chạm tên người nói để mở nguồn. Câu tiếng nước ngoài do I-KHOE dịch.</p>${Q.filter(q => q.u).map(item).join('')}
<h2>Câu I-KHOE tự viết</h2>${Q.filter(q => !q.u).map(item).join('')}`;
  }
  function edit(q) {
    const d = c.sheet(`<h2>${q ? 'Sửa câu' : 'Viết câu mới'}</h2><label class="f">Câu nói<textarea id="qT" rows="3" maxlength="200">${c.h(q?.t || '')}</textarea></label><label class="f">Của ai (có thể bỏ trống)<input id="qB" maxlength="60" value="${c.h(q?.by || '')}"></label><button class="btn pri wide" id="qOk" style="margin-top:14px">Lưu</button>${q ? '<button class="btn danger wide" id="qDel" style="margin-top:10px">Xoá câu này</button>' : ''}<button class="btn wide" id="cx" style="margin-top:10px">Đóng</button>`), x = s => d.querySelector(s), s = S();
    x('#qOk').onclick = () => { const t = x('#qT').value.trim().replace(/\s+/g, ' '), by = x('#qB').value.trim(); if (!t && !(q && hasRec(q.id))) return x('#qT').focus(); const m = q && s.mine.find(y => y.id === q.id); if (m) Object.assign(m, { t, by }); else { const id = 'm' + c.uid(); s.mine.unshift({ id, t, by }); s.cur = id; } c.save(); d.remove(); c.render(); };
    if (q) x('#qDel').onclick = async () => { if (!confirm('Xoá câu này và bản ghi âm của nó?')) return; stop(); await V.delQuote(c.pid(), q.id); ids.delete(q.id); s.mine = s.mine.filter(y => y.id !== q.id); c.save(); d.remove(); c.render(); };
  }
  function micOff() { if (mic) { const m = mic; mic = null; m.close(); } }
  /** Ghi âm cho câu id, hoặc tạo câu mới khi không có id. */
  function record(id) {
    stop(); const q = id && all().find(x => x.id === id), p = c.pid();
    const d = c.sheet(`<h2>${q ? 'Ghi âm câu này' : 'Ghi âm câu mới'}</h2>${q && q.t ? `<p class="rq">${c.h(q.t)}</p>` : ''}${q ? '' : '<label class="f">Chữ hiện trên ô (có thể bỏ trống)<input id="qT" maxlength="200"></label>'}<div class="meter" style="height:14px;margin:14px 0"><i id="qM" style="width:0%"></i></div><p id="qS" role="status" class="mut">Tối đa ${MAX} giây.</p><button class="btn pri wide" id="qGo">Bắt đầu ghi</button>${q && hasRec(id) ? '<button class="btn danger wide" id="qDr" style="margin-top:10px">Xoá bản ghi</button>' : ''}<button class="btn wide" id="cx" style="margin-top:10px">Đóng</button>`), x = s => d.querySelector(s);
    let buf = [], n = 0, busy = false; const st = t => x('#qS').textContent = t;
    async function save() {
      if (!mic) return; const r = mic.rate; micOff(); x('#qGo').disabled = true; st('Đang lưu…');
      const pcm = new Float32Array(n); let o = 0; for (const b of buf) { pcm.set(b, o); o += b.length; }
      const t = n ? VC.tidy(pcm, r) : null; if (!t || t.length < r * .3) { x('#qGo').disabled = false; x('#qGo').textContent = 'Ghi lại'; return st('Chưa nghe thấy tiếng, thử nói to hơn.'); }
      const k = id || 'm' + c.uid(); try { await V.putQuote(p, k, VC.toRec(t, r)); } catch { x('#qGo').disabled = false; return st('Chưa lưu được, hãy thử lại.'); }
      if (p !== c.pid()) return d.remove(); ids.add(k); if (!id) { const s = S(); s.mine.unshift({ id: k, t: x('#qT').value.trim(), by: '' }); s.cur = k; } c.save(); d.remove(); c.toast('Đã lưu bản ghi'); c.render();
    }
    x('#qGo').onclick = async () => {
      if (mic) return save(); if (busy) return; busy = true; buf = []; n = 0;
      try {
        const m = await VC.openMic(ch => { if (!mic) return; buf.push(ch); n += ch.length; let e = 0; for (const y of ch) e += y * y; x('#qM').style.width = Math.min(100, Math.sqrt(e / ch.length) * 500) + '%'; const s = n / mic.rate; st(`Đang ghi, ${Math.floor(s)} trên ${MAX} giây`); if (s >= MAX) save(); });
        if (!d.isConnected) { m.close(); return; } mic = m; x('#qGo').textContent = 'Dừng và lưu';
      } catch (e) { st(e.name === 'NotAllowedError' ? 'Chưa cho phép dùng micro. Mở cài đặt của app trong điện thoại, mục Quyền, rồi bật Micro.' : 'Không mở được micro: ' + e.message); }
      busy = false;
    };
    // Đóng bảng bằng bất kỳ cách nào (nút, chạm ra ngoài, nút Back) đều tắt micro
    const ob = new MutationObserver(() => { if (!d.isConnected) { ob.disconnect(); micOff(); } }); ob.observe(document.body, { childList: true });
    const dr = x('#qDr'); if (dr) dr.onclick = async () => { await V.delQuote(p, id); ids.delete(id); const s = S(), m = s.mine.find(y => y.id === id); if (m && !m.t) s.mine = s.mine.filter(y => y !== m); c.save(); d.remove(); c.render(); };
  }
  function bind() {
    const s = S(), on = (a, f) => document.querySelectorAll(a).forEach(b => b.onclick = () => f(b)), keep = () => { const y = scrollY; c.render(); scrollTo(0, y); };
    on('#qNew', () => edit()); on('#qRec', () => record()); on('[data-qa]', b => { s.auto = b.dataset.qa === '1'; c.save(); keep(); });
    on('[data-qe]', b => edit(s.mine.find(q => q.id === b.dataset.qe))); on('[data-qr]', b => record(b.dataset.qr));
    on('[data-qo]', b => { const i = b.dataset.qo; s.off = s.off.includes(i) ? s.off.filter(x => x !== i) : [...s.off, i]; c.save(); keep(); }); bindPlay();
  }
  return { card, bindCard, view, bind, open, visible, stop };
}
