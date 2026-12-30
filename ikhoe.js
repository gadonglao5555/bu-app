import * as SC from './score.js';
import * as WT from './watch.js';
import * as RP from './rpe.js';
import * as CO from './coach.js';
import * as QT from './quotes.js';
// I-KHOE: màn chính 6 ô, Hôm nay (mục tiêu, lịch sử), Thở, Vận động. Hình vẽ là đồ vật, không có hình người.
const svg=(vb,s,c='')=>`<svg class="${c}" viewBox="${vb}" aria-hidden="true" fill="none">${s}</svg>`;
/* ---------- Hình vẽ ---------- */
const petals=(n,rx,ry,off,col,op)=>Array.from({length:n},(_,i)=>`<ellipse cx="50" cy="${50-off}" rx="${rx}" ry="${ry}" transform="rotate(${i*360/n} 50 50)" fill="${col}" opacity="${op}"/>`).join('');
const lotus=petals(8,11,20,19,'#f08aa0',.55)+petals(8,7,13,12,'#fff',.5)+'<circle cx="50" cy="50" r="7" fill="#12704a"/>';
const face=(x,y,on)=>on?`<g stroke="#0b3d28" stroke-width="2.6" stroke-linecap="round"><path d="M${x-5} ${y-3}v.1M${x+5} ${y-3}v.1" stroke-width="4"/><path d="M${x-5} ${y+3}q5 5.5 10 0"/></g>`:`<g stroke="#0b3d28" stroke-width="2.200" stroke-linecap="round"><path d="M${x-7.5} ${y-2}q2.500 2.500 5 0M${x+2.5} ${y-2}q2.500 2.500 5 0M${x-2} ${y+5}h4"/></g>`;
const lotusDay=on=>petals(8,11,20,21,on?'#c92f5c':'#f08aa0',on?.8:.55)+petals(8,8,15,15,on?'#ffd9e2':'#fff',on?.95:.6)+`<circle cx="50" cy="50" r="14" fill="#fff"/>`+face(50,50,on);
const bellDay=on=>`<ellipse cx="50" cy="90" rx="31" ry="4" fill="#0b3d28" opacity=".2"/><path d="M34 46 32 27q0-13 18-13t18 13l-2 19" stroke="#0b3d28" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="61" r="28" fill="#12704a"/><path d="M50 33a28 28 0 0 1 0 56 33 33 0 0 0 0-56Z" fill="#0b3d28"/><circle cx="49" cy="61" r="16" fill="${on?'#ffb3c5':'#fff'}"/>`+face(49,61,on);
const ART={
breath:lotus,
move:'<ellipse cx="50" cy="88" rx="31" ry="4" fill="#0b3d28" opacity=".22"/><path d="M34 46 32 27q0-13 18-13t18 13l-2 19" stroke="#0b3d28" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="61" r="27" fill="#12704a"/><path d="M50 34a27 27 0 0 1 0 54 32 32 0 0 0 0-54Z" fill="#0b3d28"/><circle cx="46" cy="61" r="13" fill="#ffcbd5"/>',
body:'<rect x="15" y="20" width="70" height="66" rx="16" fill="#12704a"/><rect x="15" y="20" width="70" height="60" rx="16" fill="#35a86b"/><path d="M27 55a23 23 0 0 1 46 0Z" fill="#fff"/><path d="M50 53 60 38" stroke="#f08aa0" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="54" r="5" fill="#8a2745"/><path d="M32 48l4 2M41 38l2 4M68 48l-4 2" stroke="#12704a" stroke-width="2.5" stroke-linecap="round"/>',
food:'<ellipse cx="50" cy="88" rx="26" ry="4" fill="#8a2745" opacity=".16"/><circle cx="38" cy="43" r="14" fill="#f08aa0"/><circle cx="62" cy="42" r="12" fill="#fff"/><circle cx="62" cy="42" r="5.5" fill="#ffc861"/><path d="M50 47q-4-24 10-34 10 17-4 34Z" fill="#35a86b"/><path d="M14 47h72q0 38-36 38T14 47Z" fill="#12704a"/><path d="M66 47h20q0 38-36 38 16-9 16-38Z" fill="#0b3d28"/>',
note:'<rect x="22" y="18" width="58" height="70" rx="10" fill="#a9dcb4"/><rect x="17" y="13" width="58" height="70" rx="10" fill="#e3f4e4"/><path d="M28 40h36M28 52h36M28 64h22" stroke="#35a86b" stroke-width="5" stroke-linecap="round"/><path d="M56 9h15v27l-7.500-6-7.500 6Z" fill="#f08aa0"/>',
box:'<rect x="22" y="22" width="56" height="56" rx="12" stroke="#fff" stroke-width="9"/><path d="M22 58V34q0-12 12-12h32" stroke="#12704a" stroke-width="9" stroke-linecap="round"/><circle cx="68" cy="22" r="9" fill="#8a2745"/>',
wim:'<circle cx="50" cy="50" r="44" fill="#fff"/><circle cx="50" cy="45" r="24" fill="#f08aa0"/><circle cx="44" cy="39" r="10" fill="#ffcbd5" opacity=".7"/><path d="M6 56q11-7 22 0t22 0 22 0 22 0A44 44 0 0 1 6 56Z" fill="#35a86b"/><path d="M10 69q10-6 20 0t20 0 20 0 20 0A44 44 0 0 1 10 69Z" fill="#12704a"/>',
reso:'<path d="M50 83Q14 60 14 38q0-19 18-19 12 0 18 12 6-12 18-12 18 0 18 19 0 22-36 45Z" fill="#f08aa0"/><path d="M8 51h23l8-16 12 31 9-15h32" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
belly:'<path d="M8 76q14 0 22-18 8-20 20-20t20 20q8 18 22 18Z" fill="#35a86b"/><path d="M50 38q12 0 20 20 8 18 22 18H64q-2-26-14-38Z" fill="#12704a"/><path d="M50 27V9M41 17l9-9 9 9" stroke="#f08aa0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
med:'<ellipse cx="50" cy="87" rx="28" ry="5" fill="#8a2745" opacity=".2"/><path d="M17 47h66q0 38-33 38T17 47Z" fill="#12704a"/><path d="M62 47h21q0 38-33 38 12-10 12-38Z" fill="#0b3d28"/><ellipse cx="50" cy="47" rx="33" ry="8" fill="#a9dcb4"/><path d="M66 40 82 12" stroke="#8a2745" stroke-width="5" stroke-linecap="round"/><path d="M63 45 69 34" stroke="#f08aa0" stroke-width="13" stroke-linecap="round"/><path d="M21 32q8-12 22-13M30 36q5-7 13-8" stroke="#f08aa0" stroke-width="4" stroke-linecap="round"/>',
book:'<path d="M50 27Q34 15 12 20v56q22-4 38 7Z" fill="#35a86b"/><path d="M50 27q16-12 38-7v56q-22-4-38 7Z" fill="#12704a"/><path d="M21 36q11-1 19 4M21 50q11-1 19 4M60 40q8-5 19-4M60 54q8-5 19-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
push:'<rect x="27" y="10" width="46" height="80" rx="11" fill="#0b3d28"/><rect x="32" y="19" width="36" height="62" rx="5" fill="#ffe6ea"/><circle cx="50" cy="46" r="12" fill="#f08aa0"/><path d="M36 38v-8h8M64 38v-8h-8M36 56v8h8M64 56v8h-8" stroke="#12704a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
pull:'<path d="M20 92V24M80 92V24" stroke="#0b3d28" stroke-width="7" stroke-linecap="round"/><path d="M10 24h80" stroke="#12704a" stroke-width="9" stroke-linecap="round"/><path d="M32 24h9M59 24h9" stroke="#f08aa0" stroke-width="13" stroke-linecap="round"/><path d="M50 76V48M39 58l11-11 11 11" stroke="#f08aa0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
hang:'<path d="M10 18h80" stroke="#0b3d28" stroke-width="9" stroke-linecap="round"/><path d="M50 20v16" stroke="#12704a" stroke-width="6"/><circle cx="50" cy="62" r="27" fill="#12704a"/><circle cx="50" cy="62" r="20" fill="#fff"/><path d="M50 62V49M50 62l9 6" stroke="#8a2745" stroke-width="5" stroke-linecap="round"/>',
gym:'<path d="M4 52h92" stroke="#0b3d28" stroke-width="6" stroke-linecap="round"/><rect x="14" y="24" width="13" height="56" rx="6" fill="#12704a"/><rect x="73" y="24" width="13" height="56" rx="6" fill="#12704a"/><rect x="29" y="34" width="9" height="36" rx="4" fill="#f08aa0"/><rect x="62" y="34" width="9" height="36" rx="4" fill="#f08aa0"/>',
cardio:'<path d="M20 30v28q0 28 30 28t30-28V30" stroke="#f08aa0" stroke-width="6" stroke-linecap="round"/><rect x="14" y="9" width="12" height="32" rx="6" fill="#0b3d28"/><rect x="74" y="9" width="12" height="32" rx="6" fill="#0b3d28"/><path d="M53 27 40 50h9l-4 18 16-24H51Z" fill="#12704a"/>',
home:'<path d="M20 46v40h60V46" fill="#fff"/><path d="M50 14 9 50h82Z" fill="#12704a"/><path d="M50 14 91 50H68Z" fill="#0b3d28"/><rect x="40" y="58" width="20" height="28" rx="5" fill="#f08aa0"/>',
run:'<path d="M12 38q9 6 19 0l7-9q3-3 6 1 11 19 34 24 12 3 12 15H12Z" fill="#12704a"/><path d="M12 56q30 12 78 9v5H12Z" fill="#ffcbd5"/><rect x="10" y="68" width="82" height="10" rx="5" fill="#0b3d28"/><path d="m44 44 9-6M52 51l9-6" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>',
walk:'<path d="M50 88V48" stroke="#0b3d28" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="36" r="26" fill="#35a86b"/><path d="M50 10a26 26 0 0 1 0 52 34 34 0 0 0 0-52Z" fill="#12704a"/><path d="M10 88h80" stroke="#f08aa0" stroke-width="7" stroke-linecap="round"/>',
stretch:'<rect x="10" y="44" width="70" height="26" rx="7" fill="#35a86b"/><circle cx="78" cy="57" r="16" fill="#12704a"/><circle cx="78" cy="57" r="8" fill="#ffcbd5"/>'};
ART.sun='<circle cx="50" cy="50" r="20" fill="#f08aa0"/><circle cx="50" cy="50" r="11" fill="#fff"/><path d="M50 10v12M50 78v12M10 50h12M78 50h12M22 22l8 8M70 70l8 8M22 78l8-8M70 30l8-8" stroke="#12704a" stroke-width="7" stroke-linecap="round"/>';
ART.npp='<path d="M18 56V48a32 32 0 0 1 64 0v8" stroke="#0b3d28" stroke-width="8" stroke-linecap="round"/><rect x="10" y="52" width="20" height="32" rx="10" fill="#12704a"/><rect x="70" y="52" width="20" height="32" rx="10" fill="#12704a"/><path d="M42 56v18M50 48v34M58 56v18" stroke="#f08aa0" stroke-width="5" stroke-linecap="round"/>';
ART.chart='<rect x="16" y="52" width="16" height="34" rx="6" fill="#a9dcb4"/><rect x="42" y="34" width="16" height="52" rx="6" fill="#35a86b"/><rect x="68" y="14" width="16" height="72" rx="6" fill="#12704a"/>';
ART.watch='<path d="M34 30 38 8h24l4 22M34 70l4 22h24l4-22" fill="#0b3d28"/><rect x="22" y="24" width="56" height="52" rx="15" fill="#12704a"/><rect x="29" y="31" width="42" height="38" rx="9" fill="#fff"/><path d="M33 51h8l5-10 7 18 5-8h9" stroke="#f08aa0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
ART.coach='<path d="M18 20h64q10 0 10 10v30q0 10-10 10H50L30 88V70H18Q8 70 8 60V30q0-10 10-10Z" fill="#12704a"/><circle cx="34" cy="42" r="5" fill="#fff"/><circle cx="66" cy="42" r="5" fill="#fff"/><path d="M36 53q14 11 28 0" stroke="#f08aa0" stroke-width="5" stroke-linecap="round"/>';
const art=k=>svg('0 0 100 100',ART[k],'art');
const I={back:'<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="16" cy="7" r="3" stroke="currentColor" stroke-width="2.400"/><circle cx="8" cy="17" r="3" stroke="currentColor" stroke-width="2.400"/>',
ok:'<path d="M5 12.500l5 5 9-11" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
q:'<path d="M9 9a3 3 0 1 1 4.500 2.600Q12 12.500 12 14.500M12 18v.1" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
on:'<path d="M4 10v4h4l5 4V6L8 10ZM17 9q2 3 0 6" fill="currentColor" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"/>',
stop:'<rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor"/>',
off:'<path d="M4 10v4h4l5 4V6L8 10Z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'};
const ico=k=>svg('0 0 24 24',I[k]);

/* ---------- Bài thở: cách tập và nguồn ---------- */
const BR={
box:{n:'Thở 4 thì',en:'box breathing',s:'Bình tĩnh, tập trung',c:'b',opts:[['m','Thời gian',[2,5,10],5,' phút'],['s','Mỗi thì',[3,4,5],4,' giây']],
 how:['Ngồi thẳng, vai thả lỏng. Thở ra chậm cho hết hơi.','Hít vào bằng mũi, đếm chậm tới 4.','Giữ hơi, đếm tới 4.','Thở ra, đếm tới 4.','Giữ hơi lần nữa, đếm tới 4, rồi lặp lại. Thở nhẹ, không gồng.'],
 src:[['Cleveland Clinic, Box Breathing','https://health.clevelandclinic.org/box-breathing-benefits']],extra:'Nguồn khuyên 3 đến 4 vòng, ngày 1 đến 2 lần.',cyc:o=>[['Hít vào',o.s,1],['Giữ hơi',o.s,1],['Thở ra',o.s,0],['Giữ hơi',o.s,0]]},
wim:{n:'Thở Wim Hof',en:'Wim Hof Method',s:'Tỉnh táo, khoẻ',c:'e',opts:[['r','Số vòng',[1,3,4],3,' vòng'],['b','Mỗi vòng',[20,30,40],30,' hơi']],
 how:['Ngồi hoặc nằm thoải mái trên giường, ghế hay sàn nhà, bụng đói. Không tập dưới nước hay khi lái xe.','Hít sâu bằng mũi hoặc miệng cho bụng phồng lên, thở ra bằng miệng, không đẩy mạnh. Làm 30 hơi liên tục.','Sau lần thở ra cuối, nín thở tới khi thấy cần thở, không cố quá sức.','Hít một hơi thật đầy, giữ 15 giây rồi thả ra. Vậy là xong một vòng.','Lặp lại 3 đến 4 vòng.'],
 src:[['Wim Hof Method, Breathing Exercises','https://www.wimhofmethod.com/breathing-exercises']],extra:'Nguồn không quy định nhịp hít thở. Bài trong app đặt sẵn nhịp để dễ theo.'},
reso:{n:'Cộng hưởng',en:'resonance breathing',s:'Điều hoà nhịp tim',c:'c',opts:[['m','Thời gian',[5,10,20],5,' phút'],['b','Nhịp thở mỗi phút',[5,5.5,6],6,'']],
 how:['Ngồi thoải mái, thả lỏng vai và hàm.','Hít vào nhẹ nhàng theo hình hoa mở ra.','Thở ra chậm và dài hơn lúc hít một chút, theo hình hoa khép lại.','Thở êm và dễ chịu, không cần thật sâu, đừng cố.','Thấy choáng thì thở nông và nhẹ hơn. Thử các mức nhịp để chọn mức dễ chịu nhất.'],
 src:[['Shaffer và Meehan, Frontiers in Neuroscience, 2020','https://pmc.ncbi.nlm.nih.gov/articles/PMC7578229']],extra:'Tần số cộng hưởng của người lớn thường nằm trong khoảng 4,5 đến 6,5 nhịp mỗi phút. Trẻ em nhanh hơn: 6,5 đến 9,5.',cyc:o=>[['Hít vào',24/o.b,1],['Thở ra',36/o.b,0]]},
belly:{n:'Thở bụng',en:'diaphragmatic breathing',s:'Tức thở cơ hoành',c:'d',opts:[['m','Thời gian',[3,5,10],5,' phút']],
 how:['Nằm ngửa, co gối, kê đầu. Khi đã quen thì tập ngồi.','Một tay đặt trên ngực, tay kia đặt ngay dưới xương sườn.','Hít chậm bằng mũi để bụng đẩy tay dưới lên. Tay trên ngực giữ yên.','Siết nhẹ bụng, thở ra qua môi chúm, tay dưới hạ xuống. Tay trên ngực vẫn yên.'],
 src:[['Cleveland Clinic, Diaphragmatic Breathing','https://my.clevelandclinic.org/health/articles/9445-diaphragmatic-breathing']],extra:'Nguồn khuyên 5 đến 10 phút mỗi lần, ngày 3 đến 4 lần. Nhịp hít 4 giây, thở ra 6 giây do app đặt để dễ theo.',cyc:()=>[['Hít vào',4,1],['Thở ra',6,0]]},
med:{n:'Thiền',en:'meditation',s:'Hẹn giờ, có chuông',c:'b',opts:[['m','Thời gian',[5,10,15,20],5,' phút'],['i','Chuông nhắc giữa giờ',[0,1,5],0,' phút']],
 how:['Ngồi tựa lưng, bàn chân đặt sàn, hoặc ngồi trên đệm. Vai thả lỏng.','Nhắm mắt hoặc nhìn nhẹ xuống.','Để ý bụng và ngực phồng lên, hạ xuống theo hơi thở.','Tâm trí đi lang thang là bình thường. Nhận ra rồi nhẹ nhàng quay về hơi thở.','Khi chuông kết thúc, ngồi yên một lát rồi mới đứng dậy.'],
 src:[['Harvard Health, Meditation techniques','https://www.health.harvard.edu/mental-health/meditation-techniques-how-to-meditate-for-stress-sleep-and-focus']],extra:'Nguồn khuyên bắt đầu khoảng 5 phút mỗi ngày, tăng dần lên 10 đến 20 phút.',cyc:()=>[['Thở tự nhiên',1e9,0]]}};

const FIG={
box:`<svg viewBox="0 0 240 240" aria-hidden="true" fill="none"><rect x="30" y="30" width="180" height="180" rx="12" fill="#ffe6ea" stroke="#ffcbd5" stroke-width="16"/><circle id="dot" r="17" fill="#12704a" cx="0" cy="0" style="transform:translate(30px,210px)"/></svg>`,
wim:`<svg viewBox="0 0 320 220" aria-hidden="true"><defs><clipPath id="cp"><rect width="320" height="220" rx="32"/></clipPath></defs><g clip-path="url(#cp)"><rect width="320" height="220" fill="#ffe6ea"/><circle id="mv" class="mv" cx="160" cy="110" r="72" fill="#f08aa0" data-a="translateY(100px)" data-b="translateY(0)"/><path d="M0 160q20-13 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v60H0Z" fill="#35a86b"/><path d="M0 184q20-13 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v40H0Z" fill="#12704a"/></g></svg>`,
reso:`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#e3f4e4"/><g id="mv" class="mv" style="transform-origin:50px 50px" data-a="scale(.45)" data-b="scale(1.1)">${lotus}</g></svg>`,
belly:`<svg viewBox="0 0 320 220" aria-hidden="true"><rect width="320" height="220" rx="32" fill="#ffe6ea"/><path id="mv" class="mv" style="transform-origin:160px 180px" data-a="scaleY(.4)" data-b="scaleY(1)" d="M20 180q50 0 75-70 22-64 65-64t65 64q25 70 75 70Z" fill="#35a86b"/><path d="M0 178h320v10q0 32-32 32H32q-32 0-32-32Z" fill="#12704a"/></svg>`,
med:`<svg viewBox="0 0 100 100" aria-hidden="true" fill="none"><circle cx="50" cy="50" r="45" stroke="#e3f4e4" stroke-width="5"/><circle id="arc" cx="50" cy="50" r="45" stroke="#f08aa0" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/><g transform="translate(22 20) scale(.56)">${ART.med}</g></svg>`};
/* ---------- Môn tập: tên, đơn vị, màu ô, số gợi ý ---------- */
export const ACT = { walk: ['Đi bộ', 'phút', 'td', 30], run: ['Chạy bộ', 'km', 'tc', 2], stretch: ['Giãn cơ', 'phút', 'te', 10], push: ['Chống đẩy', 'rep', 'tc', 30], pull: ['Hít xà', 'rep', 'td', 10], hang: ['Treo xà', 'giây', 'te', 60], gym: ['Gym', 'phút', 'tc', 60], cardio: ['Cardio', 'phút', 'te', 20], home: ['Tại nhà', 'phút', 'td', 15], breath: ['Thở', 'phút', 'tb', 5], med: ['Thiền', 'phút', 'te', 10] };
const CALM = ['breath', 'med', 'other'];
export const isMove = x => !CALM.includes(x.a);
// Loại trong lịch sử (type của buổi đếm) ↔ môn ở đây
const OF = { pushup: 'push', pullup: 'pull', hang: 'hang', gym: 'gym', run: 'run', home: 'home' };
const TY = { push: 'pushup', pull: 'pullup', hang: 'hang' };

// Gợi ý theo buổi hôm qua: [câu giải thích, các lựa chọn]. Nguyên tắc: hôm qua nặng thì hôm nay nhẹ hoặc đổi nhóm cơ.
const PLAN = {
  gym: ['Hôm qua bạn tập gym. Hôm nay vận động nhẹ để cơ được nghỉ.', ['walk', 'run', 'stretch']],
  run: ['Hôm qua bạn chạy bộ. Hôm nay để chân nghỉ, tập thân trên.', ['push', 'pull', 'gym']],
  body: ['Hôm qua bạn tập sức mạnh. Hôm nay để tay nghỉ, vận động nhẹ hoặc chạy.', ['walk', 'run', 'stretch']],
  light: ['Hôm qua bạn vận động nhẹ. Hôm nay sẵn sàng cho một buổi chính.', ['gym', 'home', 'run']],
  none: ['Hôm qua bạn nghỉ. Hôm nay sẵn sàng cho một buổi chính.', ['gym', 'home', 'run']],
  first: ['Bắt đầu nhẹ nhàng. Chọn một bài cho hôm nay.', ['walk', 'home', 'push']] };

const XI = { wim: 'chinh', box: 'tho4', npp: 'thien', sun: 'as4', hold: 'ninvui' };
const nf = v => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/** c: những thứ lấy từ app.js { D(), pid(), h, uid, dkey, save, toast, go, render, app, items, N, wake, histList, streak, chal, PNAME(), PCOL() } */
export function create(c) {
  const { h: esc, app } = c, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  let xi = false, dDay = 0, aiOn = false, hf = '', R = null, tk = 0;
  const IK = () => { const D = c.D(); return D.ik && D.ik.xiMax ? D.ik : (D.ik = { skip: {}, opt: {}, snd: true, goals: [], d: '', xiMax: {}, ...D.ik }); };

  const WA = WT.create({ D: c.D, get N() { return c.N; }, h: esc, dkey: c.dkey, save: c.save, render: c.render, tab: c.tab, toast: c.toast, ico, art: svg('-8 -8 116 116', ART.watch) });

  const MQ = QT.create({ D: c.D, pid: c.pid, h: esc, uid: c.uid, save: c.save, render: c.render, toast: c.toast, tab: c.tab, ico, sheet });
  const CH = CO.create({ D: c.D, h: esc, dkey: c.dkey, save: c.save, render: c.render, tab: c.tab, toast: c.toast, ico, items: c.items, streak: c.streak, gemini: c.gemini, consent: c.consent, info: c.info, art: svg('-8 -8 116 116', ART.coach),
    didToday: a => done({ a }) > 0 });

  /* ---------- Mục tiêu ngày: tiến độ luôn tính lại từ lịch sử, nên xoá hay thêm buổi đều khớp ---------- */
  const dayItems = k => c.items().filter(i => c.dkey(i.t) === k);
  function amount(i) { // [môn, số lượng theo đơn vị của môn]
    const x = i.x;
    if (i.k === 'acts') return [x.a, x.a === 'other' ? x.v : (x.dur || 0) / 60, x.n];
    if (i.k === 'runs') return ['run', +x.km || 0];
    if (i.k === 'sessions') return [OF[x.type] || x.type, x.type === 'hang' ? x.secs || 0 : x.reps || 0];
    return [i.k, (x.dur || 0) / 60];
  }
  function done(g) {
    const k = c.dkey(Date.now()); let s = 0;
    for (const i of dayItems(k)) { const [a, v, n] = amount(i); if (a === g.a && (a !== 'other' || n === g.n)) s += v; }
    if (TY[g.a]) for (const s2 of c.D().sessions) if (s2.src === 'home' && s2.type === TY[g.a] && c.dkey(s2.t) === k) s += s2.reps || 0; // rep nằm trong buổi tại nhà
    return Math.round(s * 10) / 10;
  }
  function yesterday() {
    const y = new Date(); y.setDate(y.getDate() - 1); const all = c.items();
    if (!all.some(i => !CALM.includes(i.ty))) return 'first';
    const s = new Set(dayItems(c.dkey(y)).map(i => amount(i)[0]));
    return s.has('gym') ? 'gym' : s.has('run') ? 'run' : ['push', 'pull', 'hang', 'home', 'squat', 'situp'].some(a => s.has(a)) ? 'body' : ['walk', 'stretch', 'cardio'].some(a => s.has(a)) ? 'light' : 'none';
  }
  // Mức gợi ý = trung bình 3 lần gần nhất của chính bài đó; chưa có thì dùng mức khởi đầu
  function level(a) {
    const v = c.items().map(amount).filter(x => x[0] === a && x[1] > 0).slice(0, 3).map(x => x[1]); if (!v.length) return ACT[a][3];
    const m = v.reduce((x, y) => x + y, 0) / v.length, st = a === 'run' ? .5 : ['walk', 'gym', 'home', 'cardio', 'stretch', 'hang', 'push'].includes(a) ? 5 : 1; return Math.max(st, Math.round(m / st) * st);
  }
  function plan() { const [t, as] = PLAN[yesterday()]; return [t, as.map(a => [a, level(a)])]; }
  function goals() {
    const S = IK(), k = c.dkey(Date.now());
    if (S.d !== k) {
      const [a, v] = plan()[1][0], keep = S.d ? S.goals.filter(g => !g.main && !g.once) : [{ a: 'breath', v: 5 }, { a: 'med', v: 5 }];
      S.goals = [{ a, v, main: 1 }, ...keep]; S.d = k; c.save();
    }
    return S.goals.map(g => ({ g, done: done(g) }));
  }
  const pct = L => L.length ? Math.floor(L.reduce((s, x) => s + Math.min(1, x.done / x.g.v), 0) / L.length * 100) : 0;
  const nameOf = g => g.a === 'other' ? g.n : ACT[g.a][0], unitOf = g => g.a === 'other' ? g.u : ACT[g.a][1];

  /* ---------- Ghi một buổi ---------- */
  function addAct(a, min, n, k, more) { const D = c.D(); D.acts.push({ id: c.uid(), t: Date.now(), a, k: k || '', n: n || ACT[a][0], dur: Math.round(min * 60), ...more }); D.acts.sort((x, y) => x.t - y.t); c.save(); }
  function record(a, v, more = {}) {
    const D = c.D(), b = { id: c.uid(), t: Date.now(), src: 'hand', ...(more.rpe ? { rpe: more.rpe } : {}) };
    if (TY[a]) D.sessions.push({ ...b, dur: a === 'hang' ? v : 0, type: TY[a], reps: a === 'hang' ? 0 : v, secs: a === 'hang' ? v : 0, best: 0, bad: 0, score: null, faults: {} });
    else if (a === 'run') D.runs.push({ ...b, src: 'manual', km: v, sec: (more.min || 0) * 60 });
    else if (a === 'gym') D.gym.push({ ...b, name: 'Buổi gym', dur: v * 60, ex: [] });
    else if (a === 'home') D.home.log.push({ ...b, name: 'Tập tại nhà', dur: v * 60, items: [] });
    else if (a === 'other') return addAct('other', 0, more.n, '', { v, u: more.u });
    else return addAct(a, v, '', '', more.rpe ? { rpe: more.rpe } : {});
    c.save();
  }

  /* ---------- Nhập các buổi từ bộ bài thở có tiếng dẫn ---------- */
  const OPENS = 'ikhoe-tho-mo'; // ai mở bộ bài thở lúc nào: để buổi tập vào đúng hồ sơ khi máy có nhiều người dùng
  const opens = () => { try { return JSON.parse(localStorage.getItem(OPENS)) || []; } catch { return []; } };
  function parseXi(r) {
    const out = [], add = (k, a, n, t, dur, x) => { if (t > 1e12 && dur >= 1) out.push({ id: `xi-${k}-${t}`, t, a, k, n, dur: Math.round(dur), src: 'xi', ...x }); };
    const rows = s => String(s || '').split('\n').map(l => l.split('\t'));
    for (const p of rows(r.wim)) add('wim', 'breath', 'Thở Wim Hof', +p[0], (p[1] - p[0]) / 1000, { note: `${p[6] ? p[6].split(',').filter(Boolean).length + ' vòng' : ''}${p[2] === '1' ? '' : ' (dừng giữa chừng)'}`.trim() });
    for (const p of rows(r.box)) if (/^\d+$/.test(p[1])) add('box', 'breath', 'Thở 4 thì', +p[1], (p[2] - p[1]) / 1000);
    for (const p of rows(r.med)) if (p[0] === 'b') add('npp', 'med', 'Thiền Nguyễn Phi Hùng', +p[1], +p[3] || (p[2] - p[1]) / 1000);
    for (const p of rows(r.hold)) add('hold', 'breath', 'Nín thở vui', +p[0], p[1] / 1000);
    return out;
  }
  function merge(list) {
    const D = c.D(), S = IK(), O = opens(), has = new Set([...D.acts, ...D.trash.map(e => e.x)].map(x => x.id)); let n = 0;
    for (const x of list.sort((a, b) => a.t - b.t)) {
      const who = O.filter(o => o.t <= x.t).pop(); if (who && who.p !== c.pid()) continue;
      if (x.t <= (S.xiMax[x.k] || 0) || has.has(x.id)) continue;
      S.xiMax[x.k] = x.t; if (x.dur < 20 && x.k !== 'hold') continue; D.acts.push(x); n++;
    }
    if (n) D.acts.sort((a, b) => a.t - b.t); if (n) c.save(); return n;
  }
  /* ---------- Kho tiếng: bài thiền có lời dẫn thêm sau, để tệp cài đặt nhỏ ---------- */
  let packs = false, KT = null, ktMsg = '', ktOn = false;
  async function ktLoad() { try { KT = await c.N.sounds(); } catch { KT = { goi: [], xi: false }; } if (c.tab() === 'kho') c.render(); }
  async function ktRun(f, wait) {
    if (ktOn) return; ktOn = true; ktMsg = wait; c.render();
    try { const { n } = await c.N[f](); ktMsg = n < 0 ? '' : n ? 'Đã thêm xong.' : 'Không có tệp tiếng mới trong đó. Hãy chọn tệp tải từ trang tải I-KHOE, hoặc tệp Xi.apk.'; } catch (e) { ktMsg = e.message || 'Chưa thêm được, hãy thử lại.'; }
    ktOn = false; await ktLoad();
  }
  let busy = false;
  async function sync() { if (!c.N || !c.D() || busy) return; busy = true; try { const r = await c.N.breathLogs(), was = xi; xi = !!r.available; packs = !!r.packs; if (r.next && has(r.next) && c.tab() !== r.next) c.go(r.next); const n = c.D() ? merge(parseXi(r)) : 0; if ((n || was !== xi) && ['nha', 'hom', 'tho'].includes(c.tab())) c.render(); } catch { } busy = false; }
  function openXi(k) { const O = [...opens(), { p: c.pid(), t: Date.now() }].slice(-300); try { localStorage.setItem(OPENS, JSON.stringify(O)); } catch { } c.N.openBreath({ screen: XI[k] }).catch(e => c.toast(e.message)); }

  /* ---------- Âm thanh ---------- */
  let ac;
  function tone(f, dur, vol) { if (!IK().snd) return; try { ac = ac || new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); } catch { } }
  const bell = () => [[220, 6, .3], [441, 5, .16], [660, 3.5, .1], [1187, 2, .05]].forEach(x => tone(...x));
  const cue = s => tone(s === 'Hít vào' || s === 'Hít thật đầy' ? 523 : s === 'Thở ra' ? 349 : 440, .7, .14);

  /* ---------- Màn hình ---------- */
  const tile = (go, cls, pic, t, s, at = 'data-go') => `<button class="tile ${cls}" ${at}="${go}">${pic}<b>${t}</b><span>${s}</span></button>`;
  // Ô Thở và Vận động: hôm nay chưa làm thì mờ và nhắm mắt, làm rồi thì rực rỡ và mỉm cười
  const dayTile = (go, cls, art, t, idle, done) => tile(go, `${cls} ${done ? 'lit' : 'off'}`, svg('0 0 100 100', art(!!done), 'art') + (done ? `<i class="tk">${ico('ok')}</i>` : ''), t, done || idle);
  let shown = ''; const newDay = () => c.tab() === 'nha' && shown !== c.dkey(Date.now()); // mở lại app sang ngày mới thì vẽ lại
  const today = () => {
    const L = dayItems(c.dkey(Date.now())), B = L.filter(i => i.ty === 'breath' || i.ty === 'med'), M = L.filter(i => !CALM.includes(i.ty)), m = B.reduce((a, i) => a + amount(i)[1], 0);
    return { b: B.length ? (m >= 1 ? `${nf(Math.round(m))} phút hôm nay` : 'Đã thở hôm nay') : '', m: M.length ? `${M.length} buổi hôm nay` : '' };
  };
  const ring = (p, k = 'art') => svg('0 0 100 100', `<circle cx="50" cy="50" r="36" stroke="#fff" stroke-opacity=".22" stroke-width="12"/><circle cx="50" cy="50" r="36" stroke="#ffcbd5" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${p} 100" ${p ? '' : 'stroke-opacity="0"'} transform="rotate(-90 50 50)"/><text x="50" y="58" text-anchor="middle" font-size="23" font-weight="800" fill="#fff" font-family="inherit">${p}%</text>`, k);
  const hello = () => { const x = new Date().getHours(); return x < 11 ? 'Chào buổi sáng' : x < 14 ? 'Chào buổi trưa' : x < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; };
  const date = () => { const s = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }); return s[0].toUpperCase() + s.slice(1); };
  const pic = k => `<div class="pic">${svg('0 0 100 100', ART[k])}</div>`;
  const icon = (k, cls) => `<div class="ic ${cls}">${svg('-8 -8 116 116', ART[k] || ART.note)}</div>`;
  /* ---------- Điểm vận động (score.js) ---------- */
  const prof = () => c.D().settings.profile, scoreOf = (t, L = c.items()) => SC.score(L, t, prof().age || 30);
  const pt = v => String(v).replace('.', ',');
  const dial = r => svg('0 0 100 100', `<circle cx="50" cy="50" r="40" stroke="#12704a" stroke-opacity=".16" stroke-width="11"/><circle cx="50" cy="50" r="40" stroke="#12704a" stroke-width="11" stroke-linecap="round" pathLength="100" stroke-dasharray="${r.total * 10} 100" ${r.total ? '' : 'stroke-opacity="0"'} transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="30" font-weight="800" fill="#0b3d28" font-family="inherit">${pt(r.total)}</text><text x="50" y="72" text-anchor="middle" font-size="12" fill="#0b3d28" font-family="inherit">trên 10</text>`);
  const dayAt = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
  const scoreCard = () => { const r = scoreOf(Date.now()); return `<button class="sc" id="scGo">${dial(r)}<div><small>Điểm vận động</small><b>${r.level}</b><p>${r.note}</p></div><span class="go">${ico('back')}</span></button>`; };
  // Tên bài gửi cho AI chỉ lấy tên chung của môn, không gửi tên người dùng tự đặt
  const actsOf = t => dayItems(c.dkey(t)).filter(i => i.ty !== 'other').map(i => { const [a, v] = amount(i), r = SC.rate(i); return { bai: { squat: 'Squat', situp: 'Gập bụng' }[a] || ACT[a]?.[0] || a, luong: Math.round(v * 10) / 10, don_vi: ACT[a]?.[1] || 'rep', cuong_do: ['nhẹ', 'vừa', 'mạnh'][r.f] }; });
  function aiScore() {
    if (aiOn) return; const n = dDay, t = dayAt(n), k = c.dkey(t);
    c.consent(async () => {
      if (aiOn) return; aiOn = true; const D = c.D(), r = scoreOf(t), out = $('#scAi'), b = $('#scGoAi'); if (b) { b.disabled = true; b.textContent = 'AI đang viết…'; } let err = '';
      try {
        const x = (await c.gemini(SC.prompt(r, actsOf(t), prof(), !n), { fast: true, max: 400 })).replace(/[*#]/g, '').split(/(?<=[.!?])\s+/).map(t => CO.fill(t, {})).filter(y => y.ok).map(y => y.text).join(' ').slice(0, 600); if (!x) throw new Error('AI tự viết số nên app không hiển thị, hãy thử lại');
        if (D === c.D()) { const S = IK(); S.ai = { ...S.ai, [k]: { x, s: SC.sig(r) } }; Object.keys(S.ai).sort().slice(0, -60).forEach(d => delete S.ai[d]); c.save(); }
      } catch (e) { err = e.message; }
      aiOn = false; if (c.tab() !== 'diem' || D !== c.D()) return; c.render(); if (err) $('#scAi').innerHTML = `<p class="err">Chưa nhận xét được: ${esc(err)}</p>`;
    });
  }
  const V = {
    diem() {
      const L = c.items(), t = dayAt(dDay), r = scoreOf(t, L), k = c.dkey(t), a = IK().ai?.[k], old = a && a.s !== SC.sig(r);
      const days = Array.from({ length: 7 }, (_, i) => { const n = 6 - i, u = dayAt(n), s = scoreOf(u, L), d = new Date(u); return `<button data-day="${n}" aria-pressed="${n === dDay}" aria-label="${d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })}: ${pt(s.total)} điểm"><em>${pt(s.total)}</em><span class="col"><i style="height:${s.total * 10}%"></i></span><small>${n ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] : 'Nay'}</small></button>`; }).join('');
      return `<section class="sc big">${dial(r)}<div><b>${r.level}</b><p>${r.note}</p></div></section>
<div class="wk" role="group" aria-label="Điểm 7 ngày qua">${days}</div>
<h2>Vì sao ${pt(r.total)} điểm</h2>${r.parts.map(p => `<div class="sp"><div class="top"><b>${p.n}</b><b>${pt(p.p)}/${p.max}</b></div><div class="bar"><i style="width:${p.p / p.max * 100}%"></i></div><small>${Math.round(p.v)} trên ${Math.round(p.t)} ${p.u}</small></div>`).join('')}
${r.day.est ? '<p class="mut sm">Có buổi tự điền thiếu thời gian nên số phút được ước lượng.</p>' : ''}${r.day.light >= 1 ? `<p class="mut sm">${Math.round(r.day.light)} phút thở, thiền, giãn cơ hoặc đi rất chậm vẫn tốt cho bạn, nhưng dưới 3 MET nên không tính điểm.</p>` : ''}
${dDay ? `<h2>AI nhận xét</h2><div id="scAi">${a ? `<p class="tip g">${esc(a.x)}</p>${old ? '<p class="mut sm">Bạn đã ghi thêm sau lời nhận xét này.</p>' : ''}` : '<p class="mut">AI đọc số liệu trong ngày và góp ý hai câu ngắn. Điểm do app tính, AI không đổi điểm.</p>'}</div>
${a && !old ? '' : `<button class="btn ai wide" id="scGoAi" style="margin-top:12px" ${aiOn ? 'disabled' : ''}>${aiOn ? 'AI đang viết…' : a ? 'Nhận xét lại' : 'Nhờ AI nhận xét'}</button>`}` : `<h2>AI nhận xét</h2><button class="btn ai wide" data-go="nx">Nhận xét hôm nay và gợi ý 7 ngày</button>`}
<details class="how2"><summary>Cách tính điểm</summary><p>${r.kid ? 'Mốc cho tuổi 5 đến 17: trung bình 60 phút vận động vừa tới mạnh mỗi ngày; ít nhất 3 ngày mỗi tuần có bài sức bền mạnh và bài khoẻ cơ, xương.' : 'Mốc cho người lớn: mỗi tuần ít nhất 150 phút sức bền mức vừa (hoặc 75 phút mức mạnh) và 2 ngày tập sức mạnh. App chia 150 phút cho 7 ngày, được khoảng 21 phút mỗi ngày.'}</p>
<p><b>Phút quy đổi:</b> 1 phút mức mạnh (chạy, nhảy dây, đạp xe) tính bằng 2 phút mức vừa (đi bộ nhanh, gym, chống đẩy). Mức vừa là từ 3 tới dưới 6 MET, mức mạnh từ 6 MET. MET (metabolic equivalent) là số lần năng lượng tiêu hao so với lúc ngồi yên.</p>
<p>Các nguồn dưới đây đặt mốc chủ yếu theo tuần và không có thang điểm ngày. Cách chia 6, 2 và 2 điểm là của app, chỉ để theo dõi, không phải đánh giá y khoa. Phút tập sức mạnh được cộng vào phần trong ngày, còn phần sức bền chỉ tính đi bộ, chạy và cardio. Ngày tập sức mạnh là ngày có từ 5 phút hoặc 20 rep. Mục "Việc khác" chưa được tính.</p></details>
<div class="src">Nguồn: ${SC.SRC.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(', ')}</div>`;
    },
    nha() {
      const L = goals(), left = L.filter(x => x.done < x.g.v).length, D = c.D(), nt = (D.notes || []).length;
      const T = today(); shown = c.dkey(Date.now());
      return `<div class="grid">${MQ.card()}${tile('hom', 'ta', ring(pct(L)), 'Hôm nay', !L.length ? 'Đặt mục tiêu' : left ? `Còn ${left} mục tiêu` : 'Đã xong mục tiêu')}${dayTile('tho', 'tb', lotusDay, 'Thở', 'Hôm nay chưa thở', T.b)}${dayTile('vd', 'tc', bellDay, 'Vận động', 'Hôm nay chưa tập', T.m)}${tile('body', 'td', art('body'), 'Chỉ số cơ thể', 'Cân nặng, vòng đo')}${tile('food', 'te', art('food'), 'Dinh dưỡng', 'Sổ ăn, calo, đạm')}${tile('note', 'tf', art('note'), 'Ghi chú', nt ? `${nt} ghi chú` : 'Điều quan trọng')}</div>`;
    },
    hom() {
      const L = goals(), p = pct(L), n = L.filter(x => x.done >= x.g.v).length, [why, sug] = plan(), m = IK().goals.find(g => g.main), sk = c.streak();
      return `<section class="prog">${ring(p, '')}<div><b>${!L.length ? 'Chưa có mục tiêu' : n === L.length ? 'Xong hết mục tiêu hôm nay' : `Đã xong ${n} trên ${L.length} mục tiêu`}</b><p>${sk > 1 ? `Chuỗi ${sk} ngày liên tục có vận động.` : 'Bài nào tập xong sẽ tự cộng vào đây.'}</p></div></section>${scoreCard()}${CH.card()}${WA.card()}
<section class="tip"><p>${why}</p><div class="chips">${sug.map(([a, v]) => `<button class="chip" data-sug="${a},${v}" aria-pressed="${!!m && m.a === a}">${ACT[a][0]} ${nf(v)} ${ACT[a][1]}</button>`).join('')}</div></section>${c.chal()}
<h2>Mục tiêu</h2>${L.map(({ g, done: d }, i) => `<div class="goal">${icon(ART[g.a] ? g.a : 'note', ACT[g.a]?.[2] || 'td')}<div><div class="top">${esc(nameOf(g))}<span>${nf(d)}/${nf(g.v)} ${esc(unitOf(g))}</span></div><div class="bar"><i style="width:${Math.min(100, d / g.v * 100)}%"></i></div></div><button class="sq ${d >= g.v ? 'on' : ''}" data-goal="${i}" aria-label="Cập nhật ${esc(nameOf(g))}">${d >= g.v ? ico('ok') : '+'}</button></div>`).join('')}
<button class="btn soft wide" id="newGoal" style="margin-top:14px">Tự điền mục tiêu</button>
<h2>Lịch sử hoàn thành</h2><div class="chips" id="hfl">${[['', 'Tất cả'], ['v', 'Vận động'], ['breath', 'Thở'], ['med', 'Thiền']].map(([v, t]) => `<button class="chip" data-f="${v}" aria-pressed="${hf === v}">${t}</button>`).join('')}</div>${hist()}
<div class="grid" style="margin-top:14px"><button class="btn soft" data-hist="all">Xem tất cả</button><button class="btn soft" data-go="sum">Thống kê</button></div>`;
    },
    tho() {
      return `<div class="grid">${xi
        ? tile('g-wim', 'te', art('wim'), 'Wim Hof', 'Có giọng dẫn') + tile('g-box', 'tb', art('box'), 'Thở 4 thì', 'Có giọng dẫn') + tile('npp', 'td', art('npp'), 'Thiền nằm', 'Nguyễn Phi Hùng dẫn', 'data-xi') + tile('sun', 'te', art('sun'), 'Ánh sáng', 'Chủ đề, ghi âm', 'data-xi')
        : tile('g-box', 'tb', art('box'), 'Thở 4 thì', BR.box.s) + tile('g-wim', 'te', art('wim'), 'Wim Hof', BR.wim.s)}${tile('g-reso', 'tc', art('reso'), BR.reso.n, BR.reso.s)}${tile('g-belly', xi ? 'tb' : 'td', art('belly'), BR.belly.n, BR.belly.s)}${tile('g-med', xi ? 'td' : 'tb', art('med'), 'Thiền', BR.med.s)}${xi ? tile('hold', 'tc', art('hang'), 'Nín thở vui', 'Bấm giờ, kỷ lục', 'data-xi') : ''}${tile('kt', 'tf', art('book'), 'Hướng dẫn', 'Tập đúng kỹ thuật')}${xi && packs ? tile('kho', 'tf', art('npp'), 'Kho tiếng', 'Thêm bài thiền') : ''}${xi ? tile('tkt', 'tf', art('chart'), 'Thống kê thở', 'Lịch tập, kỷ lục') : ''}</div>`;
    },
    tkt() {
      const D = c.D(), k7 = Date.now() - 7 * 864e5, S = (a, t0) => { const x = D.acts.filter(y => y.a === a && y.t >= t0); return [x.length, x.reduce((s, y) => s + (y.dur || 0) / 60, 0)]; };
      const hold = Math.max(0, ...D.acts.filter(x => x.k === 'hold').map(x => x.dur)), row = (n, [k, m]) => `<div class="kt"><span class="k">${n}</span><b>${nf(m)}</b><span class="t">phút, ${k} lần</span></div>`;
      return `<div class="ktiles">${row('Thở, 7 ngày', S('breath', k7))}${row('Thiền, 7 ngày', S('med', k7))}${row('Thở, từ trước tới nay', S('breath', 0))}${row('Thiền, từ trước tới nay', S('med', 0))}</div>${hold ? `<p class="mut">Nín thở vui lâu nhất: <b>${mmss(hold)}</b></p>` : ''}
<h2>Thống kê từng bài</h2>${[['thongke', 'Wim Hof', 'wim', 'te'], ['tk4', 'Thở 4 thì', 'box', 'tb'], ['tkthien', 'Thiền Nguyễn Phi Hùng', 'npp', 'td']].map(([m, n, k, l]) => `<button class="lk" data-xm="${m}">${icon(k, l)}<div><b>${n}</b><small>Lịch tập, kỷ lục</small></div><span class="go">${ico('back')}</span></button>`).join('')}`;
    },
    kho() {
      if (!KT) { ktLoad(); return '<p class="mut">Đang xem kho…</p>'; }
      const L = KT.goi, left = L.filter(p => !p.co), dis = ktOn ? 'disabled' : '';
      return `<section class="tip g"><p>${left.length ? 'Hai bài thiền có lời dẫn được để riêng cho tệp cài đặt nhẹ. Thêm một lần ở đây là nghe được mãi, chất lượng giữ nguyên.' : 'Máy đã có đủ bài thiền.'}</p></section>
${ktMsg ? `<p class="note" role="status" style="margin-top:12px">${esc(ktMsg)}</p>` : ''}
${left.length ? `${KT.xi ? `<button class="btn pri wide" id="ktXi" style="margin-top:14px" ${dis}>Lấy hết từ app Xi trên máy</button><p class="mut sm">Không cần tải gì thêm. Lấy xong có thể gỡ app Xi.</p>` : ''}<button class="btn ${KT.xi ? 'soft' : 'pri'} wide" id="ktPick" style="margin-top:10px" ${dis}>Chọn tệp đã tải</button><p class="mut sm">Chọn được nhiều tệp một lúc: các tệp .zip ở trang tải I-KHOE, hoặc tệp Xi.apk nếu còn trong máy.</p>` : ''}
<h2>Trong kho</h2>${L.map(p => `<div class="lk">${icon(p.loai === 'thien' ? 'npp' : 'wim', p.loai === 'thien' ? 'td' : 'te')}<div><b>${esc(p.ten)}</b><small>${p.co ? 'Đã có' : p.daCo ? `Mới có ${p.daCo} trên ${p.soPhan} phần` : `Chưa có, ${nf(p.mb)} MB`}</small></div><span>${p.co ? ico('ok') : ''}</span></div>`).join('')}`;
    },
    dh: () => WA.view(), nx: () => CH.view(), nho: () => CH.memView(), cau: () => MQ.view(),
    kt() { return Object.entries(BR).map(([k, b]) => `<button class="lk" data-go="h-${k}">${icon(k, 't' + b.c)}<div><b>${b.n}</b><small>${b.en}</small></div><span class="go">${ico('back')}</span></button>`).join('') + `<h2>Hiện hướng dẫn trước khi tập</h2>${Object.entries(BR).map(([k, b]) => `<label class="sw"><input type="checkbox" data-show="${k}" ${IK().skip[k] ? '' : 'checked'}>${b.n}</label>`).join('')}`; },
    vd() { return `<div class="grid">${[['push', 'Khuôn mặt, tự điền'], ['pull', 'AI đếm, tự điền'], ['hang', 'AI bấm giờ, tự điền']].map(([k, s]) => tile(k, ACT[k][2], art(k), ACT[k][0], s, 'data-act')).join('')}${tile('gym', 'tc', art('gym'), 'Gym', 'Giáo án, set, kỷ lục')}${tile('cardio', 'te', art('cardio'), 'Cardio', 'Nhảy dây, đạp xe', 'data-act')}${tile('home', 'td', art('home'), 'Tại nhà', 'Không cần dụng cụ')}${tile('run', 'tc', art('run'), 'Chạy bộ', 'Đo đường bằng GPS')}${tile('walk', 'td', art('walk'), 'Đi bộ', 'Vận động nhẹ', 'data-act')}${tile('stretch', 'te', art('stretch'), 'Giãn cơ', 'Thả lỏng sau tập', 'data-act')}</div>`; } };
  function hist() {
    const L = c.items().filter(i => !hf || (hf === 'v' ? !CALM.includes(i.ty) : i.ty === hf));
    return L.length ? `<div class="hl-list">${c.histList(L.slice(0, 12), L)}</div>` : '<p class="mut" style="margin-top:12px">Chưa có bài nào.</p>';
  }

  /* ---------- Hướng dẫn và màn tập ---------- */
  function guide(k, only) {
    const b = BR[k], x = xi && XI[k];
    return `${pic(k)}<h2>Cách tập đúng</h2><ol class="how">${b.how.map(t => `<li><p>${t}</p></li>`).join('')}</ol>${x && k === 'box' ? '<p class="note">Bài có giọng dẫn đặt sẵn 5, 15, 15, 10 giây. Mới tập thì chỉnh cả bốn về 4 giây ở phần Cài đặt ngay dưới nút Bắt đầu.</p>' : ''}<div class="src">${x && k === 'wim' ? '' : b.extra + ' '}Nguồn: ${b.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join(', ')}</div>
<div class="foot">${only ? '' : `<label class="sw"><input type="checkbox" id="skip" ${IK().skip[k] ? 'checked' : ''}>Bỏ qua hướng dẫn lần tới</label>`}<button class="btn pri wide" id="toSet">Bắt đầu tập</button></div>`;
  }
  const opt = k => { const o = {}; BR[k].opts.forEach(([i, , , d]) => o[i] = IK().opt[k]?.[i] ?? d); return o; };
  function player(k) {
    const b = BR[k], o = opt(k); R = { k, o, on: false, ph: null, el: 0, tot: 0, i: -1, rd: 1, br: 0 };
    return `<div class="play"><div class="fig">${FIG[k]}</div>
<div id="setx">${b.opts.map(([i, t, vs, , u]) => `<div class="opt"><h3>${t}</h3><div class="chips">${vs.map(v => `<button class="chip" data-o="${i},${v}" aria-pressed="${o[i] === v}">${i === 'i' && !v ? 'Tắt' : nf(v) + u}</button>`).join('')}</div></div>`).join('')}<button class="btn pri wide" id="goP">Bắt đầu</button></div>
<div id="live" hidden><div class="lab"><b id="lb" aria-live="polite"></b><i id="ct"></i><span id="sb"></span></div><div class="row"><button class="btn soft grow" id="pa">Tạm dừng</button><button class="btn pri grow" id="ho" hidden>Nín thở</button><button class="btn pink grow" id="en">Kết thúc</button></div></div></div>`;
  }
  function phase(l, sec, v) { R.ph = { l, sec, v }; R.el = 0; $('#lb').textContent = l; draw(sec, v); if (R.k !== 'med') cue(l); paint(); }
  function draw(sec, v) {
    const m = $('#mv'), d = $('#dot'), s = Math.min(sec, 60); if (m) { m.style.transition = `transform ${s}s ease-in-out`; m.style.transform = v ? m.dataset.b : m.dataset.a; }
    if (d) { const P = [[30, 30], [210, 30], [210, 210], [30, 210]][(R.i % 4 + 4) % 4]; d.style.transition = `transform ${s}s linear`; d.style.transform = `translate(${P[0]}px,${P[1]}px)`; }
  }
  function next() {
    const { k, o } = R;
    if (k === 'wim') {
      const l = R.ph?.l;
      if (!l || l === 'Thả ra') { if (l) { R.rd++; if (R.rd > o.r) return finish(); } R.br = 1; return phase('Hít vào', 2, 1); }
      if (l === 'Hít vào') return phase('Thở ra', 2, 0);
      if (l === 'Thở ra') { if (R.br >= o.b) return phase('Nín thở', 1e9, 0); R.br++; return phase('Hít vào', 2, 1); }
      if (l === 'Nín thở') return phase('Hít thật đầy', 3, 1);
      if (l === 'Hít thật đầy') return phase('Giữ hơi', 15, 1);
      return phase('Thả ra', 4, 0);
    }
    const y = BR[k].cyc(o); if ((R.i + 1) % y.length === 0 && R.tot >= o.m * 60 - .5) return finish(); R.i++; phase(...y[R.i % y.length]);
  }
  function paint() {
    const { k, o, ph } = R; if (!ph) return; const left = ph.sec - R.el; let ct, sb;
    if (k === 'wim') { const hd = ph.l === 'Nín thở', b = ph.l === 'Hít vào' || ph.l === 'Thở ra'; ct = hd ? mmss(Math.floor(R.el)) : b ? R.br : Math.ceil(left); sb = `Vòng ${R.rd} trên ${o.r}. ` + (hd ? 'Cần thở thì chạm Thở lại' : b ? `Hơi thứ ${R.br} trên ${o.b}` : 'Hơi hồi phục'); $('#ho').hidden = !(hd || b); $('#ho').textContent = hd ? 'Thở lại' : 'Nín thở'; }
    else if (k === 'med') { ct = mmss(Math.ceil(o.m * 60 - R.tot)); sb = 'Để ý hơi thở, không cần điều khiển'; $('#arc').setAttribute('stroke-dasharray', Math.min(100, R.tot / (o.m * .6)) + ' 100'); }
    else { ct = Math.max(1, Math.ceil(left)); sb = 'Còn ' + mmss(Math.max(0, o.m * 60 - R.tot)); }
    $('#ct').textContent = ct; $('#sb').textContent = sb;
  }
  function tick() {
    if (!R?.on) return; if (!$('#ct')) return stop(); const n = performance.now(), d = (n - R.last) / 1000, m0 = R.tot; R.last = n; R.el += d; R.tot += d;
    if (R.k === 'med') { const i = R.o.i * 60; if (R.tot >= R.o.m * 60) return finish(); if (i && Math.floor(m0 / i) < Math.floor(R.tot / i) && R.o.m * 60 - R.tot > 5) bell(); }
    if (R.el >= R.ph.sec) next(); else paint();
  }
  function log() { if (!R || R.tot < 20 || R.saved) return 0; R.saved = true; const v = R.tot / 60; addAct(R.k === 'med' ? 'med' : 'breath', v, BR[R.k].n === 'Thở Wim Hof' ? 'Thở Wim Hof' : R.k === 'reso' ? 'Thở cộng hưởng' : BR[R.k].n, R.k); return v; }
  function finish() {
    const { k } = R, v = log(); stop(); bell();
    $('#main .ik').innerHTML = `${pic(k)}<div class="fin"><h1>${v ? `Xong ${v < 1 ? mmss(v * 60) : nf(v) + ' phút'}` : 'Đã dừng'}</h1><p class="mut">${v ? `Đã ghi vào lịch sử. Mục tiêu hôm nay đạt ${pct(goals())}%.` : 'Dưới 20 giây nên chưa ghi vào lịch sử.'}</p></div><button class="btn pri wide" data-go="hom">Xem Hôm nay</button><button class="btn soft wide" id="again" style="margin-top:10px">Tập lại</button>`;
    $('[data-go=hom]').onclick = () => c.go('hom'); $('#again').onclick = () => c.render();
  }
  /** Rời màn tập: dừng đồng hồ, buổi đang dở từ 20 giây trở lên vẫn được ghi. */
  function stop() { clearInterval(tk); MQ.stop(); if (R) { if (R.on || R.tot) c.wake(false); log(); R.on = false; } R = null; }

  /* ---------- Bảng nhập tay ---------- */
  function sheet(html) { const d = document.createElement('div'); d.className = 'dlg ik'; d.innerHTML = `<div class="in" role="dialog" aria-modal="true">${html}</div>`; document.body.append(d); d.onclick = e => { if (e.target === d) d.remove(); }; const x = d.querySelector('#cx'); if (x) x.onclick = () => d.remove(); return d; }
  function entry(a, o = {}) {
    const n = a === 'other' ? o.g.n : ACT[a][0], u = a === 'other' ? o.g.u : ACT[a][1], st = u === 'km' ? .5 : u === 'giây' || u === 'phút' ? 5 : 1;
    const auto = { push: 'Đếm bằng khuôn mặt', pull: 'Đếm bằng AI', hang: 'Bấm giờ bằng AI', gym: 'Mở giáo án và ghi set', home: 'Mở bài tập tại nhà', run: 'Đo bằng GPS', breath: 'Mở các bài thở', med: 'Mở bài thiền' }[a];
    const d = sheet(`<h2>${esc(n)}</h2>${auto ? `<button class="btn pink wide" id="cam">${auto}</button><p class="sm mut" style="margin-top:12px">Hoặc tự điền kết quả (${esc(u)}):</p>` : `<p class="mut">Bạn đã tập được bao nhiêu ${esc(u)}?</p>`}
<div class="stp"><button id="mi" aria-label="Bớt">−</button><input id="ev" inputmode="decimal" value="${String(o.v || level2(a, o)).replace('.', ',')}" aria-label="Kết quả, ${esc(u)}"><button id="pl" aria-label="Thêm">+</button></div>
${a === 'run' ? '<label class="f">Thời gian chạy (phút, có thể bỏ trống)<input id="em" inputmode="decimal"></label>' : ''}${isMove({ a }) && a !== 'stretch' ? `<p class="rq2">Nặng cỡ nào? RPE, mức gắng sức tự cảm nhận (bỏ qua cũng được)</p>${RP.pad('data-rp', 0)}<p class="rpt" id="rpT" aria-live="polite">Nhẹ là 2, vừa là 3, nặng là 5, rất nặng là 7</p>` : ''}<button class="btn pri wide" id="ok" style="margin-top:14px">Lưu</button>${o.g ? '<button class="btn soft wide" id="ed" style="margin-top:10px">Sửa mục tiêu</button><button class="btn danger wide" id="rm" style="margin-top:10px">Bỏ mục tiêu này</button>' : ''}<button class="btn wide" id="cx" style="margin-top:10px">Đóng</button>`);
    const q = s => d.querySelector(s), e = q('#ev'), rd = i => +String(i.value).replace(',', '.') || 0, wr = v => e.value = String(Math.round(v * 10) / 10).replace('.', ',');
    q('#mi').onclick = () => wr(Math.max(0, rd(e) - st)); q('#pl').onclick = () => wr(rd(e) + st);
    let rpe = 0; d.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { const v = +b.dataset.rp; rpe = v === rpe ? 0 : v; d.querySelectorAll('[data-rp]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.rp === rpe)); q('#rpT').textContent = rpe ? RP.SES[rpe] : 'Chưa chấm'; });
    if (auto) q('#cam').onclick = () => { d.remove(); TY[a] ? c.count(TY[a]) : c.go({ breath: 'tho', med: 'tho' }[a] || a); };
    q('#ok').onclick = () => { const v = rd(e); if (!(v > 0)) return e.focus(); record(a, v, { min: q('#em') ? rd(q('#em')) : 0, n, u, rpe }); d.remove(); c.toast(`Đã ghi ${n.toLowerCase()} ${nf(v)} ${u}`); c.go('hom'); };
    if (o.g) { q('#rm').onclick = () => { const S = IK(); S.goals = S.goals.filter(g => g !== o.g); c.save(); d.remove(); c.render(); }; q('#ed').onclick = () => { d.remove(); goalForm(o.g); }; }
  }
  const level2 = (a, o) => a === 'other' ? 1 : level(a);
  function goalForm(g) {
    const A = g?.a || 'walk', own = A === 'other';
    const d = sheet(`<h2>${g ? 'Sửa mục tiêu' : 'Tự điền mục tiêu'}</h2><label class="f">Bài tập<select id="ga">${Object.entries(ACT).map(([k, x]) => `<option value="${k}" ${k === A ? 'selected' : ''}>${x[0]} (${x[1]})</option>`).join('')}<option value="other" ${own ? 'selected' : ''}>Việc khác…</option></select></label>
<div id="own" ${own ? '' : 'hidden'}><label class="f">Tên việc<input id="gn" maxlength="40" placeholder="Ví dụ: Uống nước" value="${esc(own ? g.n : '')}"></label><label class="f">Đơn vị<input id="gu" maxlength="10" placeholder="Ví dụ: cốc" value="${esc(own ? g.u : '')}"></label></div>
<label class="f">Mục tiêu mỗi ngày<input inputmode="decimal" id="gv" value="${String(g ? g.v : level(A)).replace('.', ',')}"></label><label class="sw"><input type="checkbox" id="gr" ${g?.once || g?.main ? '' : 'checked'}>Lặp lại các ngày sau</label><button class="btn pri wide" id="ok" style="margin-top:8px">${g ? 'Lưu' : 'Thêm mục tiêu'}</button><button class="btn wide" id="cx" style="margin-top:10px">Đóng</button>`);
    const q = s => d.querySelector(s);
    q('#ga').onchange = e => { const a = e.target.value; q('#own').hidden = a !== 'other'; if (ACT[a]) q('#gv').value = String(level(a)).replace('.', ','); };
    q('#ok').onclick = () => {
      const a = q('#ga').value, v = +q('#gv').value.replace(',', '.'), n = q('#gn').value.trim(), S = IK(); if (!(v > 0)) return q('#gv').focus(); if (a === 'other' && !n) return q('#gn').focus();
      const x = { a, v, ...(a === 'other' ? { n, u: q('#gu').value.trim() || 'lần' } : {}), ...(q('#gr').checked ? {} : g?.main ? { main: 1 } : { once: 1 }) };
      if (g && S.goals.includes(g)) S.goals[S.goals.indexOf(g)] = x; else S.goals.push(x); c.save(); d.remove(); c.render();
    };
  }

  /* ---------- Gắn nút ---------- */
  const TITLE = { hom: ['Hôm nay', () => date()], diem: ['Điểm vận động', () => dDay ? new Date(dayAt(dDay)).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }) : 'Hôm nay'], tho: ['Thở', () => 'Chọn một bài để bắt đầu'], vd: ['Vận động', () => 'Chọn môn để tập hoặc ghi lại'], kt: ['Hướng dẫn', () => 'Mở lại lúc nào cũng được'], tkt: ['Thống kê thở', () => ''], kho: ['Kho tiếng', () => 'Bài thiền có lời dẫn'], dh: ['Kho sức khoẻ', () => 'Số liệu từ đồng hồ'], nx: ['AI nhận xét', () => 'Hôm nay'], nho: ['Bộ nhớ AI', () => 'Lời dặn và điều cần nhớ'], cau: ['Câu truyền động lực', () => 'Ô chữ ở màn chính'] };
  const split = t => { const [m, k] = t.split('-'); return ['g', 'h', 'p'].includes(m) && BR[k] ? [m, k] : [t, '']; };
  const has = t => !!V[t] || !!split(t)[1];
  /** Bài đã chọn "bỏ qua hướng dẫn" thì vào thẳng. Trả tên màn cần mở, hoặc '' nếu đã mở bộ bài có tiếng dẫn. */
  function route(t) { const [m, k] = split(t); if (m !== 'g' || !IK().skip[k]) return t; if (xi && XI[k]) { openXi(k); return ''; } return 'p-' + k; }
  function head(t) { const [m, k] = split(t); return k ? [BR[k].n, BR[k].en, m === 'p' ? `<button class="ib" id="mute" aria-label="Âm thanh">${ico(IK().snd ? 'on' : 'off')}</button><button class="ib" data-go="h-${k}" aria-label="Hướng dẫn kỹ thuật">${ico('q')}</button>` : ''] : [TITLE[t]?.[0] || '', TITLE[t]?.[1]() || '', '']; }
  function view(t) { const [m, k] = split(t); return `<div class="ik">${k ? m === 'p' ? player(k) : guide(k, m === 'h') : V[t]()}</div>`; }
  function start(k) { if (xi && XI[k]) return openXi(k); c.go('p-' + k); }
  function bind(t) {
    const [m, k] = split(t), on = (s, f) => { const e = $(s); if (e) e.onclick = f; }, S = IK();
    $$('[data-act]').forEach(b => b.onclick = () => entry(b.dataset.act)); $$('[data-xi]').forEach(b => b.onclick = () => openXi(b.dataset.xi));
    $$('[data-xm]').forEach(b => b.onclick = () => c.N.openBreath({ screen: b.dataset.xm }).catch(e => c.toast(e.message)));
    $$('[data-sug]').forEach(b => b.onclick = () => { const [a, v] = b.dataset.sug.split(','), i = S.goals.findIndex(g => g.main), n = { a, v: +v, main: 1 }; if (i >= 0) S.goals[i] = n; else S.goals.unshift(n); c.save(); c.render(); });
    $$('[data-goal]').forEach(b => b.onclick = () => { const g = S.goals[b.dataset.goal]; entry(g.a, { g, v: Math.max(g.a === 'run' ? .5 : 1, Math.round((g.v - done(g)) * 10) / 10) }); });
    $$('[data-f]').forEach(b => b.onclick = () => { hf = b.dataset.f; c.render(); }); $$('[data-show]').forEach(b => b.onchange = () => { S.skip[b.dataset.show] = !b.checked; c.save(); });
    on('#scGo', () => { dDay = 0; c.go('diem'); }); on('#scGoAi', aiScore); $$('[data-day]').forEach(b => b.onclick = () => { dDay = +b.dataset.day; const y = scrollY; c.render(); scrollTo(0, y); });
    on('#newGoal', () => goalForm()); const sk = $('#skip'); if (sk) sk.onchange = () => { S.skip[k] = sk.checked; c.save(); };
    if (t === 'dh') WA.bind(); if (t === 'nx' || t === 'nho') CH.bind(t); if (t === 'nha') MQ.bindCard(); if (t === 'cau') MQ.bind();
    on('#ktXi', () => ktRun('soundsFromXi', 'Đang chép tiếng từ app Xi…')); on('#ktPick', () => ktRun('soundsPick', 'Đang chờ bạn chọn tệp, chọn xong app sẽ chép vào…'));
    on('#toSet', () => start(k)); on('#mute', () => { S.snd = !S.snd; c.save(); $('#mute').innerHTML = ico(S.snd ? 'on' : 'off'); });
    if (m !== 'p') return;
    $$('[data-o]').forEach(b => b.onclick = () => { const [i, v] = b.dataset.o.split(','); (S.opt[k] = S.opt[k] || {})[i] = +v; R.o = opt(k); c.save(); $$('[data-o]').forEach(x => { const [j, w] = x.dataset.o.split(','); x.setAttribute('aria-pressed', R.o[j] === +w); }); });
    if ($('#mv')) $('#mv').style.transform = $('#mv').dataset.a;
    on('#goP', () => { $('#setx').hidden = true; $('#live').hidden = false; R.on = true; R.last = performance.now(); c.wake(true); if (R.k === 'med') bell(); next(); clearInterval(tk); tk = setInterval(tick, 100); });
    on('#pa', () => { R.on = !R.on; $('#pa').textContent = R.on ? 'Tạm dừng' : 'Tiếp tục'; const e = $('#mv') || $('#dot'); if (R.on) { R.last = performance.now(); draw(Math.max(.1, R.ph.sec - R.el), R.ph.v); } else if (e) { e.style.transform = getComputedStyle(e).transform; e.style.transition = 'none'; } });
    on('#ho', () => { if (!R.on) return; if (R.ph.l === 'Nín thở') next(); else phase('Nín thở', 1e9, 0); });
    on('#en', finish);
  }
  return { motOpen: () => MQ.open(), motVisible: v => MQ.visible(v), watchCard: () => WA.card(), watchSync: () => WA.sync(), has, view, bind, head, route, stop, newDay, sync, parseXi, merge, hello, date, ico };
}
