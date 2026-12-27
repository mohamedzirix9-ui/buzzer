/* الأفاتار وحركات الفوز والخسارة والترتيب والتتويج */
(function () {
'use strict';
const INK='#2b1d2e';
const ANI={ // لون الفرو، اللون الفاتح
 cat:['#f4a24c','#ffe3bd'],dog:['#c98a55','#f7dfc2'],rabbit:['#f3eef5','#ffd3df'],panda:['#ffffff','#ffffff'],hamster:['#e9b872','#fff1d8'],fox:['#ea6a32','#fff3e4'],
 lion:['#f2b84b','#ffe9bd'],tiger:['#f08a24','#fff1dc'],bear:['#9a6a45','#e8cba6'],koala:['#a9b0bd','#eef1f6'],monkey:['#8b5a3c','#f3d3ae'],penguin:['#2f3552','#ffffff'],frog:['#6cc24a','#d6f3b8'],owl:['#a67c52','#f6e3c4']};
const E=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const L=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function ears(a,c,l){
 if(a=='lion'){let m='';for(let i=0;i<18;i++){const t=i*Math.PI/9;m+=E((100+72*Math.cos(t)).toFixed(1),(100+66*Math.sin(t)).toFixed(1),20,20,'#b9651f')}return m+E(100,100,76,68,'#b9651f')+E(48,50,17,17,c)+E(48,50,8,8,l)+E(152,50,17,17,c)+E(152,50,8,8,l)}
 if(a=='tiger')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${E(50,56,22,22,c)}${E(50,56,11,11,'#3b2430')}</g>`).join('');
 if(a=='koala')return [34,166].map(x=>E(x,70,33,33,c)+E(x,72,19,19,'#f4c6d2')).join('');
 if(a=='monkey')return [30,170].map(x=>E(x,100,23,25,c)+E(x,100,13,15,l)).join('');
 if(a=='penguin')return P('M84 46Q92 18 100 40Q108 16 118 46Z',c);
 if(a=='frog')return [60,140].map(x=>E(x,52,26,26,c,'stroke="rgba(60,30,50,.18)" stroke-width="3"')+E(x,48,11,11,'#fff')+E(x,48,5,6,INK)).join('');
 if(a=='owl')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M40 76L34 24L84 48Z','#7d5a38')}</g>`).join('');
 if(a=='cat'||a=='fox'){const d=a=='fox'?'#3b2430':c;return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M42 82Q34 26 46 20Q66 28 88 52Z',d)}${P('M50 70Q46 38 52 34Q64 40 76 54Z','#ff9fb0')}</g>`).join('')}
 if(a=='dog')return [1,-1].map(s=>`<g transform="translate(100 0) scale(${s} 1) translate(-100 0)">${P('M52 54Q14 46 18 98Q22 124 42 112Q50 84 66 64Z','#8a5530')}</g>`).join('');
 if(a=='rabbit')return E(72,34,15,42,c,'transform="rotate(-10 72 34)"')+E(72,36,7,30,l,'transform="rotate(-10 72 36)"')+E(128,34,15,42,c,'transform="rotate(10 128 34)"')+E(128,36,7,30,l,'transform="rotate(10 128 36)"');
 if(a=='panda')return E(52,54,22,22,INK)+E(148,54,22,22,INK);
 return E(52,58,19,19,c)+E(52,58,10,10,'#ff9fb0')+E(148,58,19,19,c)+E(148,58,10,10,'#ff9fb0');
}
function clothes(k){
 const body='M62 156Q100 138 138 156Q150 190 144 214Q100 226 56 214Q50 190 62 156Z';
 if(k=='jersey')return P(body,'#2f6fd0')+L('M86 150Q100 164 114 150','#fff',5)+`<text x="100" y="200" font-size="28" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">10</text>`;
 if(k=='hoodie')return P(body,'#8a5cc4')+P('M70 152Q100 182 130 152Q100 140 70 152Z','#6b41a3')+L('M90 170v20M110 170v20','#fff',3)+P('M76 196h48l8 18H68Z','#6b41a3');
 if(k=='djellaba')return P('M66 154Q100 138 134 154L150 226Q100 236 50 226Z','#2f8a78')+L('M100 154V226','#f4d58a',4)+L('M84 150L100 172L116 150','#f4d58a',5)+[182,198,214].map(y=>E(100,y,3.5,3.5,'#f4d58a')).join('');
 if(k=='suit')return P(body,'#27314f')+P('M84 148L100 188L116 148Z','#fff')+P('M100 160L84 152v18ZM100 160l16-8v18Z','#d8443c')+E(100,161,4,4,'#a82f2a');
 const dots=(ys,col)=>ys.map(y=>E(100,y,3.5,3.5,col)).join('');
 if(k=='kaftan')return P('M66 154Q100 138 134 154L156 228Q100 240 44 228Z','#a3275f')+L('M84 150L100 176L116 150','#ffd166',5)+L('M100 176V232','#ffd166',3)+P('M60 188h80v13H60Z','#ffc933')+E(100,194,9,9,'#2f8a78')+L('M50 222q50 12 100 0','#ffd166',4);
 if(k=='hero')return P('M70 150Q30 180 26 232Q60 214 80 226L96 170ZM130 150Q170 180 174 232Q140 214 120 226L104 170Z','#d8333f')+P(body,'#2456c9')+P('M100 162l24 14-24 30-24-30Z','#ffd166','stroke="#b9791a" stroke-width="3"')+E(100,180,6,6,'#d8333f')+L('M70 206q30 8 60 0','#ffd166',7);
 if(k=='sailor')return P(body,'#fdfdfd')+P('M68 152L100 188L132 152L142 172L100 198L58 172Z','#1f3a6e')+L('M66 168L100 192L134 168','#fff',2.5)+P('M92 186h16l6 24-14-8-14 8Z','#d8333f');
 if(k=='chef')return P(body,'#ffffff','stroke="#c9ccd8" stroke-width="3"')+L('M84 150L100 170L116 150','#c9ccd8',4)+[178,194,208].map(y=>E(86,y,4,4,'#3a3f55')+E(114,y,4,4,'#3a3f55')).join('')+P('M86 150l14 12 14-12-4 20-10-8-10 8Z','#d8333f');
 if(k=='astro')return P(body,'#eef1f7','stroke="#b9c0d0" stroke-width="3"')+L('M70 154Q100 176 130 154','#f08a24',8)+P('M78 180h44v24H78Z','#2f3660')+E(88,192,5,5,'#ff5d6c')+E(102,192,5,5,'#ffd166')+E(115,192,4,4,'#4ade80')+E(68,190,9,9,'#2456c9');
 if(k=='morocco')return P(body,'#c1272d')+L('M84 150Q100 164 116 150','#0a6b3b',6)+P('M100 170l7 22-19-14h24l-19 14Z','none','stroke="#0a6b3b" stroke-width="4" stroke-linejoin="round"')+L('M62 210q38 10 76 0','#0a6b3b',6);
 if(k=='karate')return P(body,'#fbfbf6','stroke="#cfcfc4" stroke-width="3"')+L('M82 150L116 196M118 150L84 196','#cfcfc4',5)+P('M62 194h76v11H62Z','#1c1c1c')+P('M92 202l-8 22h9l7-18 7 18h9l-8-22Z','#1c1c1c');
 if(k=='jacket')return P(body,'#6d3b25')+P('M82 148L100 214L118 148Z','#f4f4f4')+P('M82 148L70 176L92 172ZM118 148l12 28-22-4Z','#8a4e32')+L('M100 172v40','#c9c9c9',3)+dots([180,196],'#999');
 if(k=='princess')return P('M76 156Q100 144 124 156L120 178L164 228Q100 244 36 228L80 178Z','#e85aa0')+P('M80 176h40v9H80Z','#ffd166')+[[70,214],[100,206],[130,214],[86,226],[116,226]].map(([x,y])=>E(x,y,3.5,3.5,'#fff')).join('')+E(100,166,7,7,'#ffd166');
 return P(body,'#e85d5d')+L('M86 150Q100 162 114 150','#fff',4)+P('M100 176l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1Z','#ffd166');
}
function shoes(k){return [72,128].map((x,i)=>{
 if(k=='boots')return P(`M${x-17} 208h34v20q0 8-8 8h-18q-8 0-8-8Z`,'#7a4a2b')+L(`M${x-14} 214h28`,'#e2b07a',3)+E(x,234,19,4,'#4a2a17');
 if(k=='babouche')return P(`M${x-22} 232q0-16 22-16t22 16q-22 8-44 0Z`,'#f2b632')+P(`M${x+(i?14:-14)} 224q${i?16:-16}-2 ${i?14:-14}-14q${i?-2:2} 10 ${i?-12:12} 10Z`,'#f2b632')+L(`M${x-10} 221q10 6 20 0`,'#b97f12',2.5);
 return E(x,227,22,12,'#e8453c')+P(`M${x-22} 229q22 12 44 0v4q-22 12-44 0Z`,'#fff')+L(`M${x-7} 220l14 6M${x+7} 220l-14 6`,'#fff',2.5);
}).join('')}
function hat(k){
 if(k=='cap')return P('M54 62Q56 20 100 20T146 62Q100 46 54 62Z','#2f6fd0')+P('M96 56Q150 40 178 62Q150 66 140 62Q120 54 96 56Z','#1f4f9c')+E(100,22,7,6,'#1f4f9c');
 if(k=='fez')return P('M68 56L76 8Q100 2 124 8L132 56Q100 44 68 56Z','#c1272d')+L('M100 8Q134 8 138 42','#1c1c1c',3)+P('M132 38h12l2 20h-16Z','#1c1c1c');
 if(k=='crown')return P('M58 58L52 14L78 36L100 4L122 36L148 14L142 58Q100 46 58 58Z','#ffc933','stroke="#c98a10" stroke-width="3"')+E(100,40,7,7,'#e8453c')+E(74,45,5,5,'#2f9bd0')+E(126,45,5,5,'#2f9bd0');
 if(k=='grad')return P('M66 58v-18h68v18Q100 46 66 58Z','#232946')+P('M36 32L100 8L164 32L100 56Z','#2f3660')+L('M100 32L150 40V66','#ffc933',4)+E(150,70,6,9,'#ffc933');
 if(k=='beanie')return P('M52 64Q52 16 100 16T148 64Z','#2f9e6e')+P('M50 54Q100 38 150 54V68Q100 52 50 68Z','#23805a')+E(100,14,13,13,'#fff');
 if(k=='straw')return E(100,52,82,15,'#e9bd63')+P('M62 52Q60 12 100 12T138 52Q100 42 62 52Z','#f2cf7d')+P('M63 40Q100 28 137 40L138 50Q100 40 62 50Z','#d8443c');
 return ''}
function glasses(k){
 if(k=='round')return [72,128].map(x=>E(x,103,19,19,'rgba(180,225,255,.22)','stroke="#3a2a40" stroke-width="4"')).join('')+L('M91 101q9-7 18 0','#3a2a40',4);
 if(k=='sun')return P('M48 90h46q0 34-23 34T48 90ZM106 90h46q0 34-23 34t-23-34Z','#1d1a2b')+L('M92 94h16M48 92L32 88M152 92l16-4','#1d1a2b',5)+L('M57 98l12-3M115 98l12-3','#fff',3);
 if(k=='star')return [72,128].map(x=>{let p='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?12:25;p+=(i?'L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(104+r*Math.sin(a)).toFixed(1)}return P(p+'Z','rgba(255,120,180,.35)','stroke="#e0447f" stroke-width="4" stroke-linejoin="round"')}).join('')+L('M94 102h12','#e0447f',4);
 return ''}
function face(a,mood){
 let s='';
 if(a=='penguin'||a=='owl')s+=E(76,108,30,34,ANI[a][1])+E(124,108,30,34,ANI[a][1])+E(100,130,40,26,ANI[a][1]);
 if(a=='monkey')s+=E(77,104,28,28,ANI[a][1])+E(123,104,28,28,ANI[a][1])+E(100,134,40,26,ANI[a][1]);
 if(a=='tiger')s+=L('M100 42v24M84 46v14M116 46v14M34 96h20M36 110h14M166 96h-20M164 110h-14','#3b2430',7)+E(100,134,32,20,ANI[a][1]);
 if(a=='lion'||a=='bear'||a=='koala')s+=E(100,130,30,21,ANI[a][1]);
 if(a=='panda')s+=E(72,104,19,23,INK,'transform="rotate(28 72 104)"')+E(128,104,19,23,INK,'transform="rotate(-28 128 104)"');
 if(mood=='happy')s+=[72,128].map(x=>L(`M${x-11} 108q11-17 22 0`,a=='panda'?'#fff':INK,6)).join('');
 else{s+=[72,128].map(x=>E(x,104,10,12,INK,a=='panda'?'stroke="#fff" stroke-width="3"':'')+E(x+4,99,4,4.5,'#fff')+E(x-3,109,2,2,'#fff')).join('');
  if(mood=='sad')s+=L('M58 88l24-8M142 88l-24-8','#5a3b4e',4.5)+P('M62 118q-10 17 0 19q10-2 0-19Z','#5bc0f0');}
 s+=E(55,126,11,7,'#ff7f9c','opacity=".55"')+E(145,126,11,7,'#ff7f9c','opacity=".55"');
 if(a=='dog')s+=E(100,128,28,20,ANI.dog[1]);
 if(a=='penguin'||a=='owl'){s+=mood=='happy'?P('M82 120Q100 112 118 120L100 132Z','#ffa928')+P('M86 130Q100 156 114 130Q100 140 86 130Z','#e2801a'):P('M84 120Q100 112 116 120L100 140Z','#ffa928','stroke="#d9800f" stroke-width="2"');return s}
 if(a=='koala')s+=E(100,115,12,14,INK)+E(96,109,4,4,'#fff','opacity=".5"');else if(a=='frog')s+=E(92,118,3,3,INK)+E(108,118,3,3,INK);else s+=P('M92 118q8-6 16 0q-2 9-8 9t-8-9Z',a=='rabbit'?'#f0708f':INK);
 s+= mood=='happy'?P('M84 131q16 4 32 0q-4 22-16 22t-16-22Z','#7a2440')+P('M91 147q9-8 18 0q-9 9-18 0Z','#ff7f9c') : mood=='sad'?L('M86 144q14-13 28 0',INK,4.5):L('M86 133q7 11 14 0q7 11 14 0',INK,4);
 if(a=='rabbit'&&mood!='happy')s+=P('M94 141h12v9h-12Z','#fff','stroke="#c9bccf" stroke-width="1.5"');
 if(a=='cat'||a=='hamster'||a=='rabbit'||a=='tiger'||a=='lion')s+=L('M46 118l-26-5M46 128l-25 4M154 118l26-5M154 128l25 4','rgba(70,40,60,.45)',2.5);
 return s}
function avatar(o,mood='idle',size=200){
 const [c,l]=ANI[o.a];const armc=o.a=='panda'?INK:o.a=='penguin'?'#252a45':c;
 const arm=(x,r)=>E(x,184,13,24,armc,`transform="rotate(${r} ${x} 184)"`);
 const up=(x,r)=>E(x,146,13,30,armc,`transform="rotate(${r} ${x} 146)" stroke="rgba(60,30,50,.18)" stroke-width="3"`);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -8 212 252" width="${size}" height="${size*1.19}">`;
 if(o.a=='lion')s+=L('M140 204q48 6 36-44',c,9)+E(176,156,13,16,'#b9651f');
 if(o.a=='tiger'||o.a=='monkey')s+=L('M140 204q52 4 36-40q-8-18 10-22',c,13);
 if(o.a=='fox'||o.a=='cat'||o.a=='dog')s+=P('M136 196q50 8 40-40q-4-14 8-18q26 36-2 66q-22 20-48 8Z',c)+(o.a=='fox'?P('M176 156q-4-14 8-18q12 16 11 32q-10-2-19-14Z','#fff'):'');
 if(mood!='happy')s+=arm(56,38)+arm(144,-38);s+=shoes(o.s)+clothes(o.c)+ears(o.a,c,l)+E(100,100,68,60,c,'stroke="rgba(60,30,50,.18)" stroke-width="3"');
 if(o.a=='fox')s+=P('M34 108Q60 112 100 140Q140 112 166 108Q160 156 100 160Q40 156 34 108Z',l);
 if(o.a=='cat')s+=L('M88 46v14M100 42v18M112 46v14','#d97f2b',6)+E(100,134,30,19,l);
 if(o.a=='hamster')s+=E(64,128,30,24,l)+E(136,128,30,24,l)+E(100,136,30,20,l);
 return s+face(o.a,mood)+glasses(o.g)+hat(o.h)+(mood=='happy'?up(26,-42)+up(174,42):'')+'</svg>'}

const PARTS = { a: ['cat', 'dog', 'rabbit', 'panda', 'hamster', 'fox', 'lion', 'tiger', 'bear', 'koala', 'monkey', 'penguin', 'frog', 'owl'], h: ['none', 'cap', 'fez', 'crown', 'grad', 'beanie', 'straw'], g: ['none', 'round', 'sun', 'star'], c: ['shirt', 'jersey', 'hoodie', 'djellaba', 'suit', 'kaftan', 'morocco', 'hero', 'sailor', 'chef', 'astro', 'karate', 'jacket', 'princess'], s: ['sneakers', 'babouche', 'boots'] };
const def = (n) => { const i = Math.max(0, (Number(n) || 1) - 1); return { a: PARTS.a[i % PARTS.a.length], h: PARTS.h[(i + 1) % PARTS.h.length], g: PARTS.g[i % PARTS.g.length], c: PARTS.c[i % PARTS.c.length], s: PARTS.s[i % PARTS.s.length] }; };
// القيم القادمة من القاعدة تُفحص قبل رسمها
const clean = (o, n) => { const d = def(n); Object.keys(PARTS).forEach((k) => { if (o && PARTS[k].includes(o[k])) d[k] = o[k]; }); return d; };
const svg = (o, mood, size, n) => avatar(clean(o, n), mood || 'idle', size);
const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const col = (c) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : '#0284c7');
const T = (k) => esc(C.t(k));

const clamp = (x) => Math.max(0, Math.min(1, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const box = (x, y, w, h, html, st) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st || ''}">${html}</div>`;
const txt = (x, y, w, s, size, color, extra) => box(x, y, w, size * 1.5, s, `font-size:${size}px;font-weight:900;text-align:center;color:${color || '#3b1526'};${extra || ''}`);
const card = 'background:#fffaf2;border-radius:20px;box-shadow:0 8px 22px rgba(30,10,40,.3);color:#3b1526;';
function confetti(w, h, t, n, sd, ox, oy) {
  seed = sd; let s = ''; const K = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ff8fab', '#fff'];
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, v = 180 + rnd() * 380, r = rnd() * 360, k = t - rnd() * .25; if (k < 0) continue;
    const x = ox + Math.cos(a) * v * (1 - Math.exp(-2.2 * k)) * .7, y = oy + Math.sin(a) * v * (1 - Math.exp(-2.2 * k)) * .6 - 60 * Math.exp(-k) + 110 * k * k;
    if (y < h && x > -10 && x < w) s += box(x, y, 9, i % 3 ? 14 : 9, '', `background:${K[i % 6]};border-radius:${i % 3 ? 2 : 9}px;transform:rotate(${r + k * 400}deg)`);
  }
  return s;
}
const rays = (cx, cy, r, rot, color) => box(cx - r, cy - r, 2 * r, 2 * r, '', `border-radius:50%;background:repeating-conic-gradient(from ${rot}deg,${color} 0 10deg,transparent 10deg 30deg);-webkit-mask:radial-gradient(closest-side,#000 30%,transparent)`);
const who = (tm, mood, size) => svg(tm.av, mood, size, tm.n);

// كل مشهد دالة في الزمن، بمقاس ثابت ثم يُكبّر ليناسب الشاشة
const SCENES = {
  win: { w: 360, h: 640, bg: 'linear-gradient(#34d399,#047857)', draw(t, d) {
    const w = 360, h = 640, j = Math.abs(Math.sin(t * 5.2)) * 46, sq = 1 + Math.max(0, .12 - j / 260);
    return rays(180, 300, 320, t * 45, 'rgba(255,240,150,.8)') + txt(0, 34, w, T('wellDone'), 46, '#fff', `text-shadow:0 3px 0 #0b6b45;transform:scale(${back(seg(t, 0, .5))})`)
      + box(75, 185 - j, 210, 250, who(d.me, 'happy', 210), `transform-origin:50% 100%;transform:scale(${sq},${2 - sq}) rotate(${Math.sin(t * 5.2) * 7}deg)`)
      + txt(0, 448, w, esc(d.me.name), 30, '#fff') + (d.pts ? txt(0, 496, w, '+' + Number(d.pts), 54, '#ffe36b', 'text-shadow:0 3px 0 #7a4a00') : '')
      + txt(0, 580, w, T(d.champion ? 'champion' : 'youRight') + (d.champion ? ' 🏆' : ' ✓'), 24, '#fff') + confetti(w, h, t % 2.4, 90, 11, 180, 250);
  } },
  lose: { w: 360, h: 640, bg: 'linear-gradient(#475569,#1e293b)', draw(t, d) {
    const w = 360, shake = t < .6 ? Math.sin(t * 50) * 9 * (1 - t / .6) : 0, droop = ease(seg(t, .3, 1)) * 18;
    let rain = ''; seed = 5; for (let i = 0; i < 34; i++) { const x = 90 + rnd() * 180, q = (rnd() + t * 1.1) % 1; rain += box(x, 165 + q * 370, 4, 16, '', 'background:#9fd8ff;border-radius:4px;opacity:.85'); }
    const c = Math.sin(t * 2) * 10; let cloud = '';
    [[0, 30, 90], [50, 5, 115], [125, 28, 95], [45, 48, 125]].forEach((m) => { cloud += box(65 + m[0] + c, 75 + m[1], m[2], m[2] * .66, '', 'background:#6b7280;border-radius:50%'); });
    return rain + cloud + box(80 + shake, 220 + droop, 200, 240, who(d.me, 'sad', 200), `transform:rotate(${Math.sin(t * 2.4) * 4}deg);filter:saturate(.7)`)
      + txt(0, 28, w, T('hardLuck'), 38, '#dbe4f5') + txt(0, 478, w, esc(d.me.name), 28, '#fff') + txt(0, 530, w, T(d.champion ? 'champion' : d.none ? 'youNone' : d.left ? 'leftPage' : 'youWrong') + (d.champion ? ': ' + esc(d.champion) : ' ✗'), 24, '#fff') + txt(0, 576, w, T('nextRound') + ' 💪', 20, '#c9d4ea');
  } },
  tvwin: { w: 960, h: 540, bg: 'rgba(25,8,45,.86)', draw(t, d) {
    const W = 960, wn = d.winners.slice(0, 6), ls = d.losers.slice(0, 6); let s = '';
    if (wn.length) {
      s += rays(480, 230, 460, t * 30, 'rgba(255,225,120,.55)');
      const size = wn.length > 3 ? 125 : 180, gap = size + 30;
      wn.forEach((tm, i) => { const x = 480 - (wn.length * gap) / 2 + i * gap + 15; s += box(x, 120 - Math.abs(Math.sin(t * 5.2 + i)) * 40, size, size * 1.2, who(tm, 'happy', size), `transform:rotate(${Math.sin(t * 5.2 + i) * 6}deg)`); });
      s += box(130, 370, 700, 70, '🏅 ' + wn.map((x) => esc(x.name)).join(' · '), card + `text-align:center;line-height:70px;font-size:34px;font-weight:900;overflow:hidden;transform:scale(${back(seg(t, .1, .7))})`);
      [[180, 90, .2], [760, 100, .9], [330, 60, 1.6]].forEach((m, i) => { if (t > m[2]) s += confetti(W, 540, t - m[2], 40, 20 + i, m[0], m[1]); });
    } else s += txt(0, 110, W, T('nobody'), 52, '#fff');
    ls.forEach((tm, i) => { s += box(40 + i * 110 + (wn.length ? 0 : 480 - ls.length * 55 - 40), wn.length ? 440 : 240, 80, 96, who(tm, 'sad', wn.length ? 78 : 130), 'filter:saturate(.5)'); });
    return s;
  } },
  rank: { w: 960, h: 540, bg: 'rgba(25,8,45,.8)', draw(t, d) {
    const W = 960, H = 540, L = d.teams, n = L.length;
    const order = (key) => L.map((_, i) => i).sort((a, b) => L[b][key] - L[a][key] || a - b), r0 = order('before'), r1 = order('score');
    const max = Math.max(1, ...L.map((x) => Math.max(x.score, x.before))), grow = ease(seg(t, .8, 2.4)), move = ease(seg(t, 2.4, 3.5));
    const slot = Math.min(220, 900 / n), bw = slot * .68, left = (W - slot * n) / 2 + (slot - bw) / 2, asz = Math.min(115, bw);
    const rtl = document.documentElement.dir === 'rtl', xp = (p) => left + (rtl ? n - 1 - p : p) * slot;
    let s = box(230, 14, 500, 56, T('ranking'), card + 'text-align:center;line-height:56px;font-size:28px;font-weight:900'); const top = [];
    L.forEach((tm, i) => {
      const p0 = r0.indexOf(i), p1 = r1.indexOf(i), x = lerp(xp(p0), xp(p1), move), val = lerp(tm.before, tm.score, grow);
      const h = 46 + (Math.max(0, val) / max) * 165, up = p0 - p1, hop = up > 0 ? Math.sin(move * Math.PI) * 70 : 0, jump = t > 3.6 && up > 0 ? Math.abs(Math.sin((t - 3.6) * 6)) * 24 : 0;
      const y = H - 52 - h, mood = t > 2.6 ? (up > 0 ? 'happy' : up < 0 ? 'sad' : 'idle') : 'idle';
      top[i] = { x: x + bw / 2, y: y - asz * 1.45 - hop - jump };
      if (up > 0 && t > 2.4 && t < 5.6) s += rays(x + bw / 2, y - 80, 150, t * 60, 'rgba(255,235,140,.75)');
      const shown = Math.abs(val - tm.score) < .05 ? tm.score : Math.round(val);
      s += box(x, y, bw, h, `<div style="font-size:30px;padding-top:2px">${shown}</div>`, `background:linear-gradient(180deg,${col(tm.color)},#2a1030);border-radius:18px 18px 0 0;color:#fff;text-align:center;font-weight:900;border:3px solid #fffaf2;border-bottom:0`)
        + box(x - 4, H - 46, bw + 8, 36, esc(tm.name), card + `border-radius:12px;text-align:center;line-height:36px;font-size:${n > 4 ? 15 : 19}px;font-weight:900;overflow:hidden;text-overflow:ellipsis`)
        + box(x + (bw - asz) / 2, y - asz * 1.17 - hop - jump, asz, asz * 1.2, who(tm, mood, asz));
      if (t > 3.3 && up) s += box(x + bw - 30, y - 34, 56, 34, (up > 0 ? '▲ ' : '▼ ') + Math.abs(up), `background:${up > 0 ? '#0e9f6e' : '#d6334c'};color:#fff;font-weight:900;font-size:19px;border-radius:99px;text-align:center;line-height:30px;transform:scale(${back(seg(t, 3.3, 3.8))});border:2px solid #fff;direction:ltr`);
    });
    const lead = L[r1[0]], solo = n > 1 && lead.score > L[r1[1]].score && lead.score > 0;
    if (solo) {
      const a = top[r0[0]], b = top[r1[0]], k = ease(seg(t, 3.5, 4.5)), moved = r0[0] !== r1[0];
      s += box(lerp(a.x, b.x, k) - 30, lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * (moved ? 110 : 0), 60, 50, '👑', `font-size:44px;transform:rotate(${moved ? k * 360 : 0}deg);filter:drop-shadow(0 0 14px #ffd84d)`);
      if (t > 4.5) s += (moved ? confetti(W, H, t - 4.5, 60, 7, b.x, b.y + 40) : '') + box(230, 86, 500, 48, (moved ? '🚀 ' : '👑 ') + esc(lead.name) + ' ' + T('leads'), `background:#c2502c;color:#fff;border-radius:99px;font-size:25px;font-weight:900;text-align:center;line-height:42px;overflow:hidden;transform:scale(${back(seg(t, 4.5, 5))});border:3px solid #fff`);
    }
    return s;
  } },
  champ: { w: 960, h: 540, bg: 'rgba(25,8,45,.82)', draw(t, d) {
    const H = 540, rank = d.teams.slice().sort((a, b) => b.score - a.score || (d.winners.includes(b.n) ? 1 : 0) - (d.winners.includes(a.n) ? 1 : 0));
    const P = [[2, 610, 120, '3', '#b97a44', .6], [1, 200, 165, '2', '#b9c3d3', 1.4], [0, 405, 235, '1', '#ffc933', 2.6]];
    let s = t > 3.6 ? rays(480, 200, 460, t * 25, 'rgba(255,225,120,.5)') : '';
    P.forEach(([i, x, h, num, color, dl]) => {
      const tm = rank[i]; if (!tm) return;
      const first = tm.score === rank[0].score, y = H - h * back(seg(t, dl, dl + .6)), drop = ease(seg(t, dl + .5, dl + 1.1));
      if (t <= dl) return;
      s += box(x, y, 150, h, `<div style="font-size:60px;padding-top:10px">${first ? '1' : num}</div>`, `background:linear-gradient(${color},#5a3355);border-radius:16px 16px 0 0;text-align:center;font-weight:900;color:#fff;border:3px solid #fff;border-bottom:0`)
        + box(x - 10, H - 46, 170, 36, esc(tm.name) + ' · ' + tm.score, card + `text-align:center;line-height:36px;font-weight:900;font-size:18px;overflow:hidden;opacity:${seg(t, dl + .3, dl + .7)}`);
      if (t > dl + .5) { const j = t > dl + 1.1 ? Math.abs(Math.sin((t - dl) * 5)) * (i === 0 ? 30 : 12) : 0, sz = i === 0 ? 130 : 118; s += box(x + (150 - sz) / 2, lerp(-200, H - h - sz * 1.15, drop) - j, sz, sz * 1.2, who(tm, 'happy', sz)); }
    });
    if (t > 3.5) s += box(450, lerp(-80, H - 235 - 205, ease(seg(t, 3.5, 4.1))) - Math.abs(Math.sin((t - 2.6) * 5)) * 30, 60, 50, '👑', 'font-size:52px;filter:drop-shadow(0 0 16px #ffd84d)');
    if (t > 3.8) {
      s += box(160, 16, 640, 70, '🏆 ' + rank.filter((x) => d.winners.includes(x.n)).map((x) => esc(x.name)).join(' · '), card + `text-align:center;line-height:70px;font-size:32px;font-weight:900;overflow:hidden;transform:scale(${back(seg(t, 3.8, 4.4))})`);
      [[150, 130, 3.8], [820, 140, 4.1], [300, 220, 4.6], [690, 200, 5], [480, 120, 4.3]].forEach(([fx, fy, dl], i) => { if (t > dl) s += confetti(960, H, ((t - dl) % 3.2), 45, 40 + i, fx, fy); });
    }
    return s;
  } },
  banner: { w: 360, h: 300, bg: 'transparent', draw(t, d) {
    const w = d.winners[0];
    return (w ? rays(180, 120, 170, t * 40, 'rgba(255,215,90,.8)') : '') + box(20, 20, 320, 260, '', card + `transform:scale(${back(seg(t, 0, .5))})`)
      + (w ? box(120, 36 - Math.abs(Math.sin(t * 5.2)) * 22, 120, 145, who(w, 'happy', 120)) + txt(20, 186, 320, d.winners.map((x) => esc(x.name)).join(' · '), 26, col(w.color), 'overflow:hidden') + txt(20, 232, 320, T('youRight') + ' 🎉', 20, '#0e9f6e') + confetti(360, 300, t % 2.4, 30, 3, 180, 100)
        : box(120, 40, 120, 145, d.losers[0] ? who(d.losers[0], 'sad', 120) : '') + txt(20, 190, 320, d.losers.map((x) => esc(x.name)).join(' · '), 24, '#3b1526', 'overflow:hidden') + txt(20, 232, 320, T(d.losers.length ? 'youWrong' : 'nobody') + ' ✗', 20, '#d6334c'));
  } }
};

let el = null, stage = null, job = null, timer = null, forced = null;
function frame(t) {
  if (!job) return;
  const sc = SCENES[job.kind], hb = job.opts.bottom || 0, s = Math.min(innerWidth / sc.w, (innerHeight - hb) / sc.h, job.opts.max || 9);
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  stage.innerHTML = sc.draw(t, job.data);
}
function loop(now) {
  if (!job) return;
  if (forced === null) {
    const t = (now - job.start) / 1000;
    if (job.opts.duration && t > job.opts.duration) { const next = job.opts.next; stop(); if (next) next(); return; }
    if (now - job.last > 30) { job.last = now; frame(t); }
  }
  job.raf = requestAnimationFrame(loop);
}
let voice = null, muted = false;
const SOUND = { win: ['fx_win', .55], lose: ['fx_lose', .9], tvwin: ['fx_tv', .5], rank: ['fx_rank', 0], champ: ['fx_champ', 0] };
function stop() {
  if (voice) { try { voice.stop(); } catch (e) {} voice = null; }
  if (job) cancelAnimationFrame(job.raf);
  job = null; clearTimeout(timer);
  if (el) el.remove();
  el = stage = null;
}
function play(kind, data, opts) {
  stop();
  const sc = SCENES[kind];
  el = document.createElement('div'); el.id = 'fx'; el.className = 'fx-' + kind;
  el.style.background = sc.bg;
  if (opts && opts.bottom) el.style.bottom = opts.bottom + 'px';
  stage = document.createElement('div'); stage.className = 'fx-stage';
  stage.style.width = sc.w + 'px'; stage.style.height = sc.h + 'px';
  el.appendChild(stage); document.body.appendChild(el);
  job = { kind, data, opts: opts || {}, start: performance.now(), last: 0 };
  frame(0);
  // الصوت يتبع إعداد الأصوات في هاتف التحكم
  if (!muted && SOUND[kind] && window.Sounds && C.audioReady && C.audioReady()) voice = Sounds.play(C.audio(), SOUND[kind][0], 1, SOUND[kind][1]);
  job.raf = requestAnimationFrame(loop);
}
window.Fx = { mute: (m) => { muted = !!m; }, svg, clean, def, parts: PARTS, esc, play, stop, kind: () => (job ? job.kind : ''), frame: (t) => { forced = t; frame(t); } };
})();
