// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 道のりの曼荼羅のエンジン。手本は金剛界曼荼羅（九会）。中身は data.js（KONGOKAI）に書く。ふつうはこのファイルを変えない。
{
const X=KONGOKAI,T=X.groups||{},esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),bad=[];
// 9つの置き場所。中央から下へ降り、時計回りに右下まで。order:'up' なら逆からたどる
const PL=[[1,1,'中央'],[1,2,'下'],[0,2,'左下'],[0,1,'左'],[0,0,'左上'],[1,0,'上'],[2,0,'右上'],[2,1,'右'],[2,2,'右下']];
if(X.order==='up')PL.reverse();const CE=X.order==='up'?8:0;
if(X.cells.length!==9)bad.push('cells は9つ必要。いまは '+X.cells.length);
const K=X.cells.slice(0,9).map((c,i)=>{const it=c.items||[],co=c.corners||[];if(it.length>11)bad.push(c.name+' の円が多い（11個まで）: '+it.length);if(co.length>4)bad.push(c.name+' の四隅は4つまで: '+co.length);it.forEach(d=>{if(d.key&&!T[d.key])bad.push(c.name+'「'+d.name+'」の key が groups にない: '+d.key)});co.forEach(d=>{if(d.key)bad.push(c.name+'「'+d.name+'」は四隅の円なので key で結べない。結ぶなら items に置く: '+d.key)});
return[i,c.name.replace(/\|/g,''),PL[i][2],PL[i][0],PL[i][1],c.when||'',c.desc||'',it.map(d=>[d.key||'',d.label||d.name,d.name,d.text||'',d.back]),co.slice(0,4).map(d=>[d.label||d.name,d.name,d.text||'',d.back]),c.back,c.name]});
// 巡る向き。dir 1 が cells に書いた順、-1 がその逆。会の置き場所と番号 i は変えず、たどる順だけを逆にする
let dir=1;const NM={out:'真ん中から外へ',in:'外から真ん中へ'},way=()=>(X.order==='up')===(dir>0)?'in':'out',ord=()=>dir>0?[0,1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1,0],say=(t,b)=>dir<0&&typeof b==='string'?b:t,step=()=>cur<0?ord()[0]:cur+dir,has=i=>i>=0&&i<9;
const NS=PL.map(p=>p[2]),$=i=>document.getElementById(i),S=400,G=18,M=44,W=S*3+G*2+M*2,HT=W+60,pos=k=>[M+k[3]*(S+G)+S/2,M+k[4]*(S+G)+S/2];
// 字の大きさは円の形に合わせて決める。| がない4字以上の名前は、3行までで字が大きくなる所で折る。1字だけの行は作らず、行の頭に小さいかなや長音は置かない。「・」や空白がある名前は、まずそこで折り（行の終わりの「・」は書かない）、字が小さくなりすぎるときだけ語の途中でも折る。2字ずつの行は、縦に読み違えないよう行の間を広げる
const len=t=>[...t].reduce((q,c)=>q+(/[MW]/.test(c)?.95:/[A-Z]/.test(c)?.78:/[ -~]/.test(c)?.58:1),0),gap=a=>Math.max(...a.map(len))>2?1.06:1.28,size=(a,r)=>Math.min(r*.72,r*.93/Math.max(...a.map((t,i)=>Math.hypot(len(t)/2-.04,Math.abs(i-(a.length-1)/2)*gap(a)+.42))));
const kind=c=>/[ -~]/.test(c)?0:/[ァ-ヺー]/.test(c)?1:/[ぁ-ゖ]/.test(c)?2:3;
const wrap=(s,r)=>{if(s.includes('|'))return s.split('|');const g=s.match(/[!-~]+[・＝\s]*|.[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー・＝、。」』）\s]*/gu)||[s],n=g.length,brk=g.map(t=>/[・＝\s]$/.test(t));let b=[s];if([...s].length<4)return b;
const cut=i=>{const p=kind(g[i-1][0]),q=kind(g[i][0]);return p===q?p===1||p===2&&g.every(t=>kind(t[0])===2):!(p===3&&q===2)},J=(i,j)=>g.slice(i,j).join('').replace(/[・\s]+$/,''),t=a=>{if(a.every(t=>[...t].length>1)&&size(a,r)>size(b,r)*1.05)b=a};
const run=ok=>{for(let i=1;i<n;i++)ok(i)&&t([J(0,i),J(i)]);for(let i=1;i<n;i++)for(let j=i+1;j<n;j++)ok(i,j)&&t([J(0,i),J(i,j),J(j)])},sep=i=>brk[i-1],any=i=>sep(i)||cut(i);
if(brk.slice(0,-1).some(Boolean))for(const ok of[(...c)=>c.every(sep),(...c)=>c.some(sep)&&c.every(any)]){run(ok);if(b.length>1&&size(b,r)>=r*.29)return b}run((...c)=>c.every(any));return b};
const lines=(s,r)=>{const a=wrap(s,r),f=size(a,r);return a.map((t,i)=>`<text font-size="${f.toFixed(1)}" y="${((i-(a.length-1)/2)*f*gap(a)+f*.36).toFixed(1)}">${esc(t)}</text>`).join('')};
// 色。標準の値は style.css の先頭、題材に合わせた値は data.js の colors。図の中の色も、ここで受け取る
const cs=$('m').closest('#draw')||document.documentElement;Object.entries(X.colors||{}).forEach(([k,v])=>{if(!getComputedStyle(cs).getPropertyValue('--'+k).trim().startsWith('#'))bad.push('colors に知らない名前: '+k);else if(!/^#[0-9a-f]{6}$/i.test(v))bad.push('colors は #rrggbb で書く: '+k+' '+v);else cs.style.setProperty('--'+k,v)});
const CO=new Proxy({},{get:(_,k)=>getComputedStyle(cs).getPropertyValue('--'+String(k)).trim()});
// 蓮弁は、1つの輪の分を1本の線にまとめる
const pet=(n,r,h,w,f)=>`<path d="${Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n,S=Math.sin(a),K=Math.cos(a),p=(x,y)=>`${(x*K-y*S).toFixed(2)} ${(x*S+y*K).toFixed(2)}`;return`M${p(0,-r)}C${p(-w,-r-h*.3)} ${p(-w*.8,-r-h*.75)} ${p(0,-r-h)}C${p(w*.8,-r-h*.75)} ${p(w,-r-h*.3)} ${p(0,-r)}Z`}).join('')}" fill="${f}" stroke="${CO.gold}" stroke-width="1"/>`;
const cell=(k,i)=>{const[x,y]=pos(k),n=k[7].length,R=118,r=n<3?38:Math.min(38,R*Math.sin(Math.PI/n)-4),h=S/2;
let o=`<g class="c" data-c="${i}" tabindex="0" role="button" aria-label="${esc(k[1])}の曼荼羅" transform="translate(${x} ${y})"><rect class="bd" x="${-h}" y="${-h}" width="${S}" height="${S}" fill="${i!==CE?CO.cell:CO.core}" stroke="${CO.gold}" stroke-width="4"/><rect x="${-h+8}" y="${-h+8}" width="${S-16}" height="${S-16}" fill="none" stroke="${CO.silver}" stroke-width="1.2"/>`;
o+=`<circle r="178" fill="${CO.bg}" stroke="${CO.gold}" stroke-width="3"/><circle r="170" fill="none" stroke="${CO.silver}" stroke-width="5" stroke-dasharray="2 9"/><circle r="162" fill="${CO.disc}" stroke="${CO.gold}" stroke-width="1.5"/>`;
o+=pet(16,58,98,17,CO.petal)+pet(8,46,24,15,CO.red);
o+=`<g class="hub"><circle r="48" fill="${CO.gold}" stroke="${CO.moon}" stroke-width="3"/>${lines(k[10],46)}</g>`;
k[7].forEach((d,j)=>{const a=(180+j*360/n)*Math.PI/180;o+=`<g class="d" data-k="${i}" data-j="${j}" data-t="${d[0]}" tabindex="-1" role="button" aria-label="${esc(d[2])}" transform="translate(${(R*Math.sin(a)).toFixed(1)} ${(-R*Math.cos(a)).toFixed(1)})"><circle r="${r.toFixed(1)}" fill="${CO.moon}" stroke="${CO.gold}" stroke-width="3.5"/>${lines(d[1],r)}</g>`});
const Q=[[-1,1],[-1,-1],[1,-1],[1,1]];k[8].forEach((d,j)=>{const[a,b]=Q[j];o+=`<g class="d p" data-k="${i}" data-j="${n+j}" tabindex="-1" role="button" aria-label="${esc(d[1])}" transform="translate(${a*158} ${b*158})"><circle r="33" fill="${CO.guest}" stroke="${CO.guestEdge}" stroke-width="3.5"/>${lines(d[0],33)}</g>`});
// 全体で見せる会の名前。| で2行にできる。| がなくて5字以上なら、2行に折って大きくなるときだけ折る
const w=k[10].includes('|')||len(k[1])<=4?k[10].split('|'):wrap(k[1],46),b=w.length===2||k[10].includes('|')?w:[k[1]],f=Math.min(b.length>1?72:78,330/Math.max(1,...b.map(len)));return o+b.map((t,j)=>`<text class="big" y="${((j-(b.length-1)/2)*f*1.12+(b.length>1?f*.36:28)).toFixed(1)}" style="font-size:${f}px">${esc(t)}</text>`).join('')+'</g>'};
let o=`<rect width="${W}" height="${W}" fill="${CO.deep}"/><rect x="10" y="10" width="${W-20}" height="${W-20}" fill="${CO.frame}" stroke="${CO.gold}" stroke-width="4"/><rect x="27" y="27" width="${W-54}" height="${W-54}" fill="${CO.deep}" stroke="${CO.silver}" stroke-width="2"/>`+K.map(cell).join('');
for(let i=0;i<8;i++){const[a,b]=pos(K[i]),[c,d]=pos(K[i+1]),x=(a+c)/2,y=(b+d)/2,r=Math.atan2(d-b,c-a)*180/Math.PI;o+=`<path class="st" data-r="${r}" transform="translate(${x} ${y}) rotate(${r})" d="M-6 -16L7 0L-6 16"/>`}
o+=`<text class="nz" x="${W/2}" y="${W+40}">曼荼羅になぞらえた図。山形は見る順</text>`;
const svg=$('m');svg.innerHTML=o;
// 題名の下の位置を測り、図の高さを窓に合わせる（style.css の --top）
{const mn=svg.closest('main'),h=document.querySelector('header');if(mn&&h)new ResizeObserver(()=>document.documentElement.style.setProperty('--top',mn.offsetTop+'px')).observe(h)}
// 狭い画面（スマホなど）で選んだときは、図を上、説明を下に並べて、窓いっぱいに見せる（横向きでは左右）。off は、選んだまま説明だけを閉じた印
const MN=svg.closest('main'),NARROW=matchMedia('(max-width:52.49em),(max-height:30em)'),docked=()=>!!MN&&MN.classList.contains('docked');let off=false;
const dock=on=>{off=false;if(!MN)return;on=!!on&&NARROW.matches&&innerHeight<=screen.height*1.2;if(on!==docked()){MN.style.minHeight=on?MN.offsetHeight+'px':'';MN.classList.toggle('docked',on);document.documentElement.style.overflow=on?'hidden':''}if(on)$('side').scrollTop=0},shut=()=>{dock(false);off=true};NARROW.addEventListener('change',()=>{if(docked())dock(true)});
let cur=-1,on=-1,V=[0,0,W,HT],raf;const vb=()=>svg.setAttribute('viewBox',`${V[0]} ${V[1]} ${V[2]} ${V[3]}`),go=to=>{cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion:reduce)').matches){V=to;return vb()}const a=[...V],t0=performance.now(),f=t=>{const p=Math.min(1,(t-t0)/480),q=1-(1-p)**3;V=a.map((v,i)=>v+(to[i]-v)*q);vb();if(p<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
const items=k=>[...k[7].map(d=>({n:d[2],w:say(d[3],d[4]),t:T[d[0]]||(d[0]?null:['',''])})),...k[8].map(d=>({n:d[1],w:say(d[2],d[3])}))];
const li=(i,j,d,on)=>`<li class="${on?'on':''}"><button class="r" data-k="${i}" data-j="${j}">${esc(d.n)}<small>${d.t?esc(i!==CE?d.t[1]+' '+d.t[0]:d.t[1]):esc(X.cornerHead||'四隅')}</small></button><p>${esc(d.w)}</p></li>`;
const ds=[...svg.querySelectorAll('.d')],clr=()=>{svg.classList.remove('sel');ds.forEach(g=>g.classList.remove('h','s'))};
const foc=()=>{ds.forEach(g=>g.setAttribute('tabindex',+g.dataset.k===cur?0:-1));svg.classList.toggle('all',cur<0);svg.classList.toggle('in',cur>=0);$('pv').disabled=cur<0;$('nx').textContent=cur<0?'「'+K[step()][1]+'」から見る':has(step())?'次へ：'+K[step()][1]:'全体へ戻る'};
const intro=()=>dir>0?[X.introTitle,X.intro]:[X.back?.introTitle,X.back?.intro||[`「${K[8][1]}」から始まり、逆の順にたどって、「${K[0][1]}」で終わる。`]];
const all=()=>{dock(false);cur=on=-1;clr();foc();go([0,0,W,HT]);$('card').innerHTML=`<h2>${esc(intro()[0]||NM[way()])}</h2>${(intro()[1]||[]).map(t=>`<p class="t">${esc(t)}</p>`).join('')}<h3>巡る順</h3><p class="n">${esc(X.wayNote||'図の山形はこの順を示すもので、原因と結果を示すものではない。')}</p><ul>${ord().map(i=>[K[i],i]).map(([k,i])=>`<li><button class="r" data-c="${i}">${esc(k[1])}<small>${k[2]}${k[5]?'・'+esc(k[5]):''}</small></button></li>`).join('')}</ul>`;$('side').scrollTop=0};
const open=i=>{dock(true);cur=i;on=-1;clr();foc();const k=K[i],[x,y]=pos(k);go([x-S/2-8,y-S/2-8,S+16,S+16]);const it=items(k),n=k[7].length;
$('card').innerHTML=`<p class="bk"><button class="b p" data-all>← 全体に戻る</button></p><h2>${esc(k[1])}</h2><p class="k">${k[2]}${k[5]?'・'+esc(k[5]):''}</p><p class="t">${esc(say(k[6],k[9]))}</p>${dir<0&&!k[9]?`<p class="n">この文は「${NM[way()==='in'?'out':'in']}」の順で書いてある。</p>`:''}${has(i+dir)?'':`<p class="bk"><button class="b" data-way="${way()==='in'?'out':'in'}">ここから${way()==='in'?'外':'真ん中'}へたどる</button></p>`}<h3>${esc((i===CE?X.centerHead:X.itemHead)||'登場するもの')}</h3><ul>${it.slice(0,n).map((d,j)=>li(i,j,d)).join('')}</ul>${it.length>n?`<h3>四隅${X.cornerHead?'：'+esc(X.cornerHead):''}</h3><ul>${it.slice(n).map((d,j)=>li(i,n+j,d)).join('')}</ul>`:''}`;$('side').scrollTop=0};
const pick=(i,j)=>{if(cur!==i)open(i);dock(true);clr();on=j;const k=K[i],d=items(k)[j],t=k[7][j]?.[0]||'';svg.classList.add('sel');ds.forEach(g=>{const me=+g.dataset.k===i&&+g.dataset.j===j;g.classList.toggle('s',me);g.classList.toggle('h',me||!!t&&g.dataset.t===t)});
const o=[];if(t)ord().forEach(a=>K[a][7].forEach((e,b)=>{if(e[0]===t&&!(a===i&&b===j)&&a!==CE)o.push([a,b,{n:e[2],w:say(e[3],e[4])}])}));
$('card').innerHTML=`<p class="bk"><button class="b p" data-c="${i}">← ${esc(k[1])}の曼荼羅に戻る</button><button class="b" data-all>← 全体</button></p><h2>${esc(d.n)}</h2><p class="k">${esc(d.t?d.t[1]+' '+d.t[0]:X.cornerHead||'四隅')}</p><p class="t">${esc(d.w)}</p>${o.length?`<h3>${esc(X.sameHead||'同じ仲間は、ほかの曼荼羅にも')}</h3><ul>${o.map(([a,b,e])=>`<li><button class="r" data-k="${a}" data-j="${b}">${esc(e.n)}<small>${esc(K[a][1])}の曼荼羅</small></button><p>${esc(e.w)}</p></li>`).join('')}</ul>`:''}`;$('side').scrollTop=0};
// 戻り方：説明の先頭のボタン、選んだ円をもう一度押す、円の外を押す、Escキー。円 → その会 → 全体の順に戻る
// 向きを変える。いま見ている会や円はそのままで、文、次と前、山形、一覧の順だけを合わせる
$('al').parentNode.insertAdjacentHTML('beforebegin',`<div class="way" role="group" aria-label="巡る向き">${['out','in'].map(w=>`<button data-way="${w}">${NM[w]}</button>`).join('')}</div>`);const WB=[...document.querySelectorAll('.way button')];
const aim=()=>{svg.dataset.way=way();WB.forEach(b=>b.setAttribute('aria-pressed',b.dataset.way===way()));svg.querySelectorAll('.st').forEach(e=>e.setAttribute('transform',e.getAttribute('transform').replace(/rotate\(.*\)/,`rotate(${+e.dataset.r+(dir>0?0:180)})`)))};
const turn=w=>{if(w===way())return;dir=-dir;aim();const i=cur,j=on;i<0?all():j<0?open(i):pick(i,j)};WB.forEach(b=>b.onclick=()=>turn(b.dataset.way));
$('nx').insertAdjacentHTML('afterend',`<button class="b shut" aria-label="説明を閉じる">✕</button>`);const back=()=>svg.classList.contains('sel')?open(cur):all();
const act=e=>{if(e.target.closest('[data-all]')){all();return 1}const w=e.target.closest('[data-way].b');if(w){turn(w.dataset.way);WB.find(b=>b.dataset.way===way()).focus({preventScroll:true});return 1}const d=e.target.closest('[data-j]'),c=e.target.closest('[data-c]');if(d&&d.classList.contains('s')){off?dock(true):back();return 1}if(d&&(cur>=0||!d.classList.contains('d')))return pick(+d.dataset.k,+d.dataset.j),1;if(c){c.classList.contains('c')&&+c.dataset.c===cur?off?dock(true):back():open(+c.dataset.c);return 1}};
const up=()=>{if(svg.getBoundingClientRect().top<-60)svg.scrollIntoView({block:'start'})};
svg.onclick=act;svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act(e)}};$('card').onclick=e=>{if(act(e))up()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur>=0)back()});$('al').onclick=all;$('al').parentNode.onclick=e=>{if(e.target.closest('.shut'))shut()};$('pv').onclick=()=>cur>=0&&has(cur-dir)?open(cur-dir):all();$('nx').onclick=()=>has(step())?open(step()):all();
// 注記：notes はいつも見せる。more（細かい注記）と sources（出典）は、押すと開く欄に畳む
const src=(X.sources||[]).map(s=>{if(!s.name)bad.push('sources に name（資料名）がない: '+(s.url||''));if(s.url&&!/^https?:\/\//.test(s.url))bad.push('sources の url は http(s) で始める: '+s.url);const n=esc(s.name);return`<li>${/^https?:\/\//.test(s.url||'')?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${n}</a>`:n}${s.use?`<small>${esc(s.use)}</small>`:''}</li>`}).join(''),more=(X.more||[]).map(t=>`<p>${esc(t)}</p>`).join('');
$('ft').innerHTML=(X.notes||[]).map(t=>`<p>${esc(t)}</p>`).join('')+(more||src?`<details><summary>この図について${src?'・出典':''}</summary>${more}${src?`<h3>出典</h3><ul>${src}</ul>`:''}</details>`:'');
// 作る様子（making.js）：下絵のあと、9つの会を、いま選んでいる向きの順に1つずつ見せ、最後に外の枠を見せる
if(typeof Making!=='undefined'){const gs=[...svg.querySelectorAll('.c')],nd=Math.max(.5,Math.min(1.2,45/Math.max(1,svg.querySelectorAll('.d').length)));
const steps=()=>[{say:'下絵の線を引く',els:[],dur:2.4},...ord().flatMap((i,p)=>{const k=K[i],[x,y]=pos(k),at=[x,y,S+40],say=`${p+1}つめ：${k[1]}（${NS[i]}）`,it=items(k),g=gs[i];
// 円は中央から、下を始まりに時計回り、最後に四隅
return[{say,name:k[1],els:[...g.children].filter(e=>!e.matches('.d,.hub,.big')),dur:.9,at},{say,name:k[1],els:[g.querySelector('.hub')],dur:.9,at},...[...g.querySelectorAll('.d')].map(e=>({say,name:it[+e.dataset.j].n,els:[e],dur:nd,at})),...(p<8?[{say,name:k[1],els:[svg.querySelectorAll('.st')[dir>0?i:i-1]],dur:.3,at}]:[])]}),
{say:'外の枠',els:[...svg.querySelectorAll(':scope>rect')],dur:1.4},{say:'できあがり',els:[],dur:.8}];
Making.setup({svg,side:$('side'),full:{x:W/2,y:HT/2,w:W},steps,reset:()=>{all();cancelAnimationFrame(raf);V=[0,0,W,HT];vb()},look:({x,y,w})=>{const h=w*HT/W,q=(v,a,m)=>Math.max(0,Math.min(m-a,v-a/2));V=[q(x,w,W),q(y,h,HT),w,h];vb()},
guide:()=>K.map(k=>{const[x,y]=pos(k);return`<circle cx="${x}" cy="${y}" r="178" pathLength="1"/><path pathLength="1" d="M${x-S/2} ${y-S/2}h${S}v${S}h${-S}Z"/>`}).join(''),
about:`<h2>作る様子</h2><p class="t">下絵の線を引いたら、9つの曼荼羅を選んだ向きの順に1つずつ置いていく。</p>${(X.notes||[]).map(t=>`<p class="t">${esc(t)}</p>`).join('')}`})}
aim();vb();all();if(bad.length)console.error('データの誤り:\n'+bad.join('\n'));
}
