// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 曼荼羅エンジン。中身は data.js（MANDALA）に書く。ふつうはこのファイルを変えない。
{
const C=MANDALA,G=C.groups,K=C.relations,by={},$=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// areas（四角い囲み）があるとき：囲みは内側から順、方角は n e s w、区画は名前だけの並びか {k:列の数,a:[名前,…]}
const SD={n:'上',e:'右',s:'下',w:'左'},AA=C.areas?.length?C.areas.map(L=>({name:L.name||'',...Object.fromEntries(Object.keys(SD).map(k=>{const v=L[k]||[],o=Array.isArray(v)?{a:v}:v;return[k,{k:o.k,a:(o.a||[]).map(t=>({t:String(t?.label??t),l:[]}))}]}))})):null,inA=d=>{const[l,k,i]=String(d.area).split('-');return SD[k]&&AA?.[l]?.[k].a[i]};
const RD=n=>AA&&!n.area&&!n.corner&&!n.gate?68:n.big?47:40,GAP=92,pt=(r,a)=>{a=a*Math.PI/180;return[r*Math.sin(a),-r*Math.cos(a)]};
const bad=[],ck=(i,w)=>{if(!by[i])bad.push(w+' に未定義のid: '+i);return!!by[i]};
C.nodes.forEach(n=>{if(by[n.id])bad.push('idが重複: '+n.id);if(!G[n.group])bad.push(n.id+' のgroupが未定義: '+n.group);if(n.sector!=null&&!C.sectors?.[n.sector])bad.push(n.id+' のsectorが未定義: '+n.sector);if(n.corner!=null&&!['tl','tr','bl','br'].includes(n.corner))bad.push(n.id+' のcornerは tl tr bl br のどれか: '+n.corner);if(n.area!=null&&!inA(n))bad.push(n.id+' の area が areas にない（囲みの番号-方角-区画の番号。番号は0から）: '+n.area);if(AA&&n.area==null&&n.ring>1&&!n.corner&&!n.gate)bad.push(n.id+' に area がない（areas があるとき、輪は中央の1と、中央のまわりの ring:1 だけ）');by[n.id]={...n,g:n.group,n:n.name,r:RD(n),rel:{}}});
const D=Object.values(by);if(AA){D.forEach(d=>d.area!=null&&inA(d)?.l.push(d));if(C.sectors)bad.push('areas があるときは sectors を使わない。区画の名前は areas に書く');AA.forEach((L,i)=>{if(!L.e.a.length!==!L.w.a.length)bad.push(`areas の${i+1}番目の囲みは、右（e）と左（w）をそろえて書く`)})}
// 同じものを2か所に置くとき：key が同じ円どうしを結ぶ。why（その場所にある理由）はかならず書く
const tw=d=>d.key?D.filter(e=>e.key===d.key&&e!==d):[],spot=d=>d.area!=null?[AA?.[String(d.area).split('-')[0]]?.name,inA(d)?.t].filter(Boolean).join('・'):d.corner?(C.corners?.[d.corner]||'四隅').replace(/\|/g,''):d.gate?'門':!d.ring?'中心':AA?'中心のまわり':[C.sectors?.[d.sector]?.label,`内から${d.ring}番目の輪`].filter(Boolean).join('・');
D.forEach(d=>{if(!d.key)return;if(!d.why)bad.push(d.id+' に why（この場所にある理由）がない');if(!tw(d).length)bad.push(d.id+' と同じ key の円がほかにない: '+d.key)});
// ---- 配置：輪の半径は人数から、角度は区画（sector）から自動で決める ----
const nr=AA?0:Math.max(...D.map(d=>d.ring||0)),rad=[0],CEN=D.filter(d=>!d.ring&&!d.corner&&!d.gate&&d.area==null);if(CEN.length>1)bad.push('中心（ring 0）は1つだけ');CEN.forEach(d=>[d.x,d.yy]=[0,0]);
// BASE は中心の土台の半径。輪は、内側の円や隣の円と重なるあいだ、少しずつ外へ広げる
const BASE=CEN.length?CEN[0].r+9:0,put=[...CEN];
for(let i=1;i<=nr;i++){const l=D.filter(d=>d.ring===i&&!d.corner&&!d.gate),need=l.reduce((s,d)=>s+d.r*2+12,0)/(2*Math.PI);rad[i]=Math.max(rad[i-1]+GAP,need,C.radius?.[i]||0);
const gap=(a,b)=>2*Math.asin(Math.min(1,(a.r+b.r+9)/2/rad[i]))*180/Math.PI,sec={};l.forEach(d=>(sec[d.sector??'']??=[]).push(d));
for(let t=0;t<500;t++){Object.entries(sec).forEach(([s,m])=>{const c=C.sectors?.[s]?.angle,st=c==null?360/m.length:GAP/rad[i]*180/Math.PI;m.forEach((d,j)=>d.a=d.angle??(c==null?j*st:c+(j-(m.length-1)/2)*st))});
l.sort((a,b)=>a.a-b.a);if(l.length>1)for(let k=0;k<3000;k++){let mv=0;l.forEach((d,j)=>{const e=l[(j+1)%l.length],df=e.a-d.a+(j===l.length-1?360:0),q=gap(d,e)-df;if(q>.01){d.a-=q/2;e.a+=q/2;mv=1}});if(!mv)break}
l.forEach(d=>[d.x,d.yy]=pt(rad[i],d.a));
let lack=0;l.forEach((d,j)=>[...put,...l.slice(j+1)].forEach(e=>lack=Math.max(lack,d.r+e.r+(CEN.includes(e)?15:9)-Math.hypot(d.x-e.x,d.yy-e.yy))));if(lack<.2)break;rad[i]+=Math.max(.5,lack/2)}
put.push(...l)}
const RO=(rad[nr]||0)+56;
// 外の輪の区画の名前。輪が増えて図が大きくなっても、画面での字の大きさがそろうように、図の幅の 3.6% ほどにする。隣の名前とぶつかるときだけ小さくする
const rims=Object.values(!AA&&C.sectors||{}).filter(s=>s.label).map(s=>({t:s.label,a:((+s.angle||0)%360+360)%360,l:[...s.label].reduce((q,c)=>q+(/[!-~]/.test(c)?.6:1)+.16,0)})).sort((a,b)=>a.a-b.a);
let RF=Math.max(33,.072*(RO+52)/(1-.108));rims.forEach((s,i)=>{const e=rims[(i+1)%rims.length],w=(e.a-s.a+(i===rims.length-1?360:0))*Math.PI/180;RF=Math.min(RF,rims.length>1?w*RO/((s.l+e.l)/2+.8):RO*4.7/(s.l+.8))});
const RW=Math.max(50,RF*1.52),RIM=RO+RW,sg={tl:[-1,-1],tr:[1,-1],bl:[-1,1],br:[1,1]},cor=Object.keys(sg).map(k=>[k,D.filter(d=>d.corner===k)]);
const CR=Math.max(40,...cor.flatMap(c=>c[1].map(d=>d.r))),CS=CR*2+10;let H=RIM+14;const slots=(hx=H,hy=H,rim=RIM)=>{const o=[];for(let a=0;a<14;a++)for(let b=0;b<14;b++){const x=hx-51-a*CS,y=hy-51-b*CS;if(a+b&&x>0&&y>0&&Math.hypot(x,y)>rim+CR+6)o.push([x,y,a+b])}return o.sort((p,q)=>p[2]-q[2]||Math.abs(p[0]-p[1])-Math.abs(q[0]-q[1]))};
const CN=Math.max(0,...cor.map(c=>c[1].length));while(!AA&&slots().length<CN)H+=14;
// HX は図の四角の幅の半分、YT と YB は上と下の端。CX,CY は四隅を置く四角の、幅と高さの半分
let HX=H,YT=-H,YB=H,CX=H,CY=H,LR=RIM,LF=24,LB=0;const PET=AA?D.filter(d=>d.ring===1&&d.area==null&&!d.corner&&!d.gate):[],AR=[],BX=[];
// 四角い囲みの配置：真ん中の四角を、どの帯にも円と名前が収まるまで広げてから、囲みを内側から積む
if(AA){const M=12,CELL=2*Math.max(40,...D.filter(d=>d.area!=null).map(d=>d.r))+M,P0=PET.length?Math.max(170,PET.length>1?74/Math.sin(Math.PI/PET.length):0):146,L0=P0+84;
const wide=a=>[...a.t].reduce((q,c)=>q+(/[!-~]/.test(c)?.6:1),0)*LF*.8+14,col=(a,k)=>Math.max(1,Math.ceil(a.l.length/k)),need=(a,k,hz)=>hz?Math.max(col(a,k)*CELL+M,wide(a)):col(a,k)*CELL+M+LB,len=(s,k,hz)=>s.a.reduce((q,a)=>q+need(a,k,hz),0),thick=(s,k,hz)=>!s.a.length?0:hz?LB+k*CELL+M:Math.max(k*CELL+M,...s.a.map(wide));
// 列の数 k は、書いていなければ、帯の長さに収まるいちばん小さい数にする（3まで）
const kk=(s,L,hz)=>{if(s.k>0)return Math.round(s.k);const m=Math.min(3,Math.max(1,...s.a.map(a=>a.l.length)));for(let k=1;k<m;k++)if(len(s,k,hz)<=L)return k;return m};
const plan=()=>{BX.length=0;let w=2*CX,h=2*CY,y=-CY,dw=0,dh=0;AA.forEach(L=>{const k={e:kk(L.e,h),w:kk(L.w,h)},t=Math.max(thick(L.e,k.e),thick(L.w,k.w)),W=w+2*t;k.n=kk(L.n,W,1);k.s=kk(L.s,W,1);const a=thick(L.n,k.n,1),b=thick(L.s,k.s,1);dw=Math.max(dw,len(L.n,k.n,1)-W,len(L.s,k.s,1)-W);dh=Math.max(dh,len(L.e,k.e)-h,len(L.w,k.w)-h);BX.push({L,k,w,h,y,t,a,b});w=W;y-=a;h+=a+b});HX=w/2;YT=y;YB=y+h;return[dw,dh]};
for(let i=0;i<4;i++){LB=LF*1.45;CX=CY=L0+14;while(slots(CX,CY,L0).length<CN)CX=CY+=7;
// 真ん中の四角の幅と高さをいくつか試し、図の長いほうの辺がいちばん短くなる形を選ぶ（縦や横に細長くなりにくい）
const c0=CX;let best=[1/0];for(let p=0;p<12;p++)for(let q=0;q<12;q++){CX=c0*(1+p*.12);CY=c0*(1+q*.12);for(let t=0;t<60;t++){const[a,b]=plan();if(a<=0&&b<=0)break;if(a>0)CX+=a/2+.1;if(b>0)CY+=b/2+.1}const v=Math.max(2*HX,YB-YT)+(2*HX+YB-YT)/50;if(v<best[0]-.5)best=[v,CX,CY]}[,CX,CY]=best;plan();if(i<3)LF=Math.max(24,Math.min(40,HX*.04))}
LR=Math.min(CX,CY)-14;while(LR>L0&&slots(CX,CY,LR).length<CN)LR-=4;
PET.forEach((d,i)=>[d.x,d.yy]=pt(LR-84,i*360/PET.length));
BX.forEach((b,li)=>Object.keys(SD).forEach(q=>{const s=b.L[q],k=b.k[q],hz=q==='n'||q==='s',all=hz?b.w+2*b.t:b.h,sum=len(s,k,hz);let p=0;s.a.forEach((a,i)=>{const f=need(a,k,hz)*all/sum,x=hz?-all/2+p:q==='w'?-b.w/2-b.t:b.w/2,y=q==='n'?b.y-b.a:q==='s'?b.y+b.h:b.y+p,w=hz?f:b.t,h=hz?(q==='n'?b.a:b.b):f;p+=f;
const n=a.l.length,nx=hz?col(a,k):Math.min(k,n||1),ny=Math.ceil(n/nx),cw=Math.min(CELL*1.6,(w-M)/nx),ch=Math.min(CELL*1.6,(h-LB-M)/Math.max(1,ny));a.l.forEach((d,j)=>{const r=Math.floor(j/nx),m=Math.min(nx,n-r*nx);d.x=x+w/2+(j%nx-(m-1)/2)*cw;d.yy=y+LB+(h-LB)/2+(r-(ny-1)/2)*ch});AR.push({li,i,x,y,w,h,t:a.t})})}))}
cor.forEach(([k,l])=>{const s=AA?slots(CX,CY,LR):slots();l.forEach((d,i)=>{d.x=sg[k][0]*s[i][0];d.yy=sg[k][1]*s[i][1]})});
const gate=D.filter(d=>d.gate);gate.slice(0,1).forEach(d=>[d.x,d.yy]=[0,YT-52]);if(gate.length>1)bad.push('gateは1つだけ');
// ---- 関係 ----
const E=[];Object.entries(K).forEach(([k,v])=>(v.links||[]).forEach(l=>{const[a,b]=l.split(':');a.trim().split(/\s+/).forEach(a=>b.trim().split(/\s+/).forEach(b=>{if(!ck(a,k)||!ck(b,k))return;E.push({a,b,k});const f=v.from||v.label,t=v.to||v.label;((by[b].rel[f]??={k,l:[]}).l).push(a);((by[a].rel[t]??={k,l:[]}).l).push(b)}))}));
const S=C.scenes||[];S.forEach(s=>s.ids.forEach(i=>ck(i,'場面「'+s.title+'」')));
// ---- 描画 ----
// 色。標準の値は style.css の先頭、題材に合わせた値は data.js の colors。図の中の色も、ここで受け取る
const cs=$('map').closest('#draw')||document.documentElement;Object.entries(C.colors||{}).forEach(([k,v])=>{if(!getComputedStyle(cs).getPropertyValue('--'+k).trim().startsWith('#'))bad.push('colors に知らない名前: '+k);else if(!/^#[0-9a-f]{6}$/i.test(v))bad.push('colors は #rrggbb で書く: '+k+' '+v);else cs.style.setProperty('--'+k,v)});
const CO=new Proxy({},{get:(_,k)=>getComputedStyle(cs).getPropertyValue('--'+String(k)).trim()});
// 蓮弁は、1つの輪の分を1本の線にまとめる
const ring=(r,n,w,h,f,s)=>`<path d="${Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n,S=Math.sin(a),K=Math.cos(a),p=(x,y)=>`${(x*K-y*S).toFixed(2)} ${(x*S+y*K).toFixed(2)}`;return`M${p(0,-r)}C${p(-w,-r-h*.25)} ${p(-w*.85,-r-h*.72)} ${p(0,-r-h)}C${p(w*.85,-r-h*.72)} ${p(w,-r-h*.25)} ${p(0,-r)}Z`}).join('')}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const c=(r,f,s=CO.gold,w=3)=>`<circle r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const sq=(m,f)=>`<path d="M${-HX-m} ${YT-m}${gate.length?`H-90V${YT-m-116}H90V${YT-m}`:''}H${HX+m}V${YB+m}H${-HX-m}Z" fill="${f}" stroke="${CO.gold}" stroke-width="2"/>`;
const fields=C.fields||[['#c23a22','#e8836a','#ffe3c4'],['#1b5a50','#26705f','#4a9a82'],['#17386b','#22508f','#4877b4'],['#8f2519','#aa3625','#d0694a']];
// part は、作る様子で順に見せる部品のまとまり
const part=(k,s)=>`<g class="pt-${k}">${s}</g>`;let o=part('frame',sq(28,CO.paper)+sq(20,CO.band1)+sq(10,CO.band2)+sq(0,AA?CO.rim:CO.square));
const box4=(x,y,w,h,f,c,k,cl='')=>`<path${cl} d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z" fill="${f}" stroke="${c}" stroke-width="${k}"/>`;
// 四角い囲み。外から内へ描き、区画は隣どうしで地の色を変え、上に名前の帯を付ける。真ん中は、中央のまわりの円と同じ数の花びら
if(AA){for(let i=BX.length-1;i>=0;i--){const f=fields[(i+1)%fields.length],b=BX[i];o+=part('r'+(i+2),AR.filter(a=>a.li===i).map(a=>{const u=[...a.t].reduce((q,c)=>q+(/[!-~]/.test(c)?.6:1),0);return box4(a.x+2,a.y+2,a.w-4,a.h-4,f[a.i%2],CO.gold,2,' class="ar"')+box4(a.x+3,a.y+3,a.w-6,LB-4,CO.rim,'none',0)+`<text class="an" x="${(a.x+a.w/2).toFixed(1)}" y="${(a.y+LB*.5+1+LF*.36).toFixed(1)}" style="font-size:${Math.min(LF,(a.w-14)/u).toFixed(1)}px">${esc(a.t)}</text>`}).join('')+box4(-b.w/2,b.y,b.w,b.h,'none',CO.gold,5))}
const f=fields[0],n=PET.length>2?PET.length:8,big=(w,c,t)=>`<path class="ar" d="${Array.from({length:n},(_,i)=>{const r0=60,r1=LR-5,q=(x,y)=>{const a=(i+t)*2*Math.PI/n,S=Math.sin(a),K=Math.cos(a);return`${(x*K+y*S).toFixed(1)} ${(x*S-y*K).toFixed(1)}`},m=r0+(r1-r0)*.2,M=r0+(r1-r0)*.72;return`M${q(0,r0)}C${q(-w*.9,m)} ${q(-w,M)} ${q(0,r1)}C${q(w,M)} ${q(w*.9,m)} ${q(0,r0)}Z`}).join('')}" fill="${c}" stroke="${f[2]}" stroke-width="4"/>`,pw=LR*Math.min(.6,.83*Math.tan(Math.PI/n));
o+=part('r1',box4(-CX,-CY,2*CX,2*CY,CO.square,CO.gold,5)+c(LR,f[0])+big(pw*.8,f[0],.5)+big(pw,f[1],0))}
cor.forEach(([k,l])=>{o+='<g class="pt-corner">';const[a,b]=sg[k],t=(C.corners?.[k]||'').split('|');if(l.length){const m=Math.max(...l.map(d=>Math.max(CX-Math.abs(d.x),CY-Math.abs(d.yy))))+40;o+=`<path d="M${a*(CX-2)} ${b*(CY-m)}V${b*(CY-2)}H${a*(CX-m)}Q${a*(CX-m*.42)} ${b*(CY-m*.42)} ${a*(CX-2)} ${b*(CY-m)}Z" fill="${CO.rim}"/>`}
const fs=Math.min(20,56/Math.max(1,...t.map(s=>s.length)));o+=`<g transform="translate(${a*(CX-51)} ${b*(CY-51)})">${ring(20,8,15,22,CO.flower,CO.paper)}${c(l.length?33:13,CO.gold,CO.paper)}${l.length?t.map((s,i)=>`<text class="pl" font-size="${fs}" y="${(i-(t.length-1)/2)*(fs+1)+fs*.36}">${esc(s)}</text>`).join(''):''}</g></g>`});
if(!AA)o+=part('rim',c(RIM,CO.rim));for(let i=nr;i>=1;i--){const f=fields[(i-1)%fields.length],out=i===nr?RO:(rad[i]+rad[i+1])/2,inn=i===1?(BASE?BASE-12:44):(rad[i]+rad[i-1])/2;o+=part('r'+i,c(out,f[0])+ring(inn+2,Math.max(8,Math.round(rad[i]/11)),Math.min(30,out/8),(out-inn)*.95,f[1],f[2])+(i>1?c(inn,fields[(i-2)%fields.length][0]):''))}
if(BASE)o+=part('base',c(BASE,CO.gold,CO.paper));
// 区画の名前は1字ずつ、輪に沿って場所と角度を計算して置く。textPath（ページの中の別の部品への参照）は、AIの内蔵ブラウザなどで字だけ消えることがあるので使わない
o+=part('rim',rims.map(s=>{const low=s.a>95&&s.a<265,r=RO+RW/2+(low?1:-1)*RF*.36,u=[...s.t].map(c=>[c,(/[!-~]/.test(c)?.6:1)+.16]);let x=-u.reduce((q,c)=>q+c[1],0)/2;return`<g class="rim" style="font-size:${RF.toFixed(1)}px">${u.map(([c,w])=>{const a=s.a+(low?-1:1)*(x+w/2)*RF/r*180/Math.PI,[X,Y]=pt(r,a);x+=w;return`<text transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(low?a+180:a).toFixed(2)})">${esc(c)}</text>`}).join('')}</g>`}).join(''));
const dash={dot:'4 11',dash:'16 7'};
o+='<g id="es">'+E.map((e,i)=>{const a=by[e.a],b=by[e.b],v=K[e.k];return`<path class="e" style="--c:${v.color}${v.line?`;--d:${dash[v.line]}`:''}" data-i="${i}" d="M${a.x} ${a.yy}Q${(a.x+b.x)*.36} ${(a.yy+b.yy)*.36} ${b.x} ${b.yy}"/>`}).join('')+'</g>';
// 字の大きさは円の形に合わせて決める。| がない4字以上の名前は、3行までで字が大きくなる所で折る。1字だけの行は作らず、行の頭に小さいかなや長音は置かない。「・」や空白がある名前は、まずそこで折り（行の終わりの「・」は書かない）、字が小さくなりすぎるときだけ語の途中でも折る。2字ずつの行は、縦に読み違えないよう行の間を広げる
const len=t=>[...t].reduce((q,c)=>q+(/[MW]/.test(c)?.95:/[A-Z]/.test(c)?.78:/[ -~]/.test(c)?.58:1),0),gap=a=>Math.max(...a.map(len))>2?1.06:1.28,size=(a,r)=>Math.min(r*.72,r*.93/Math.max(...a.map((t,i)=>Math.hypot(len(t)/2-.04,Math.abs(i-(a.length-1)/2)*gap(a)+.42))));
const kind=c=>/[ -~]/.test(c)?0:/[ァ-ヺー]/.test(c)?1:/[ぁ-ゖ]/.test(c)?2:3;
const wrap=(s,r)=>{if(s.includes('|'))return s.split('|');const g=s.match(/[!-~]+[・＝\s]*|.[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー・＝、。」』）\s]*/gu)||[s],n=g.length,brk=g.map(t=>/[・＝\s]$/.test(t));let b=[s];if([...s].length<4)return b;
const cut=i=>{const p=kind(g[i-1][0]),q=kind(g[i][0]);return p===q?p===1||p===2&&g.every(t=>kind(t[0])===2):!(p===3&&q===2)},J=(i,j)=>g.slice(i,j).join('').replace(/[・\s]+$/,''),t=a=>{if(a.every(t=>[...t].length>1)&&size(a,r)>size(b,r)*1.05)b=a};
const run=ok=>{for(let i=1;i<n;i++)ok(i)&&t([J(0,i),J(i)]);for(let i=1;i<n;i++)for(let j=i+1;j<n;j++)ok(i,j)&&t([J(0,i),J(i,j),J(j)])},sep=i=>brk[i-1],any=i=>sep(i)||cut(i);
if(brk.slice(0,-1).some(Boolean))for(const ok of[(...c)=>c.every(sep),(...c)=>c.some(sep)&&c.every(any)]){run(ok);if(b.length>1&&size(b,r)>=r*.29)return b}run((...c)=>c.every(any));return b};
const lines=(s,r)=>{const a=wrap(s,r),f=size(a,r);return a.map((t,i)=>`<text font-size="${f.toFixed(1)}" y="${((i-(a.length-1)/2)*f*gap(a)+f*.36).toFixed(1)}">${esc(t)}</text>`).join('')};
// 漢字だけなら縦書き、かなや英数字が入るなら横書き
const label=d=>{const s=(d.label||d.n).split('|');if(!/[ぁ-んァ-ヶーa-zA-Z0-9]/.test(s.join(''))&&s.length<3){const L=Math.max(...s.map(s=>s.length)),k=s.length,f=Math.min(d.r*1.62/L,d.r*(k>1?.72:.85)),h=f*1.03;return s.map((s,j)=>[...s].map((t,i)=>`<text font-size="${f}" x="${k>1?(j?-1:1)*f*.54:0}" y="${(i-(s.length-1)/2)*h+f*.36}">${esc(t)}</text>`).join('')).join('')}
return lines(d.label||d.n,d.r)};
o+=D.map(d=>`<g class="g" data-id="${d.id}" tabindex="0" role="button" aria-label="${esc(d.n+(d.key?'（'+spot(d)+'）':''))}" transform="translate(${d.x} ${d.yy})"><circle r="${d.r}" fill="${CO.moon}" stroke="${G[d.g]?.color}" stroke-width="6"/><circle r="${d.r+3.5}" fill="none" stroke="${CO.paper}" stroke-width="1.5"/>${label(d)}</g>`).join('');
o+=`<text class="nz" x="${-HX-28}" y="${YT-46}" style="--f:${Math.min((HX+38)*.064,gate.length?(HX-72)/10.2:99).toFixed(1)}px">曼荼羅になぞらえた図</text>`;
const svg=$('map');svg.innerHTML=o;
// 題名の下の位置を測り、図の高さを窓に合わせる（style.css の --top）
{const mn=svg.closest('main'),h=document.querySelector('header');if(mn&&h)new ResizeObserver(()=>document.documentElement.style.setProperty('--top',mn.offsetTop+'px')).observe(h)}
// ---- 表示範囲 ----
const top=-YT+28+(gate.length?116:AA?Math.max(28+Math.min(99,(HX+38)*.064),HX*.14):H*.2),FULL={x:0,y:(YB+38-top)/2,w:2*(HX+38),h:top+YB+38};let V={...FULL},raf;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
// 狭い画面（スマホなど）で選んだときは、図を上、説明を下に並べて、窓いっぱいに見せる（横向きでは左右）。off は、選んだまま説明だけを閉じた印
const MN=svg.closest('main'),NARROW=matchMedia('(max-width:52.49em),(max-height:30em)'),docked=()=>!!MN&&MN.classList.contains('docked');let off=false;
const dock=on=>{off=false;if(!MN)return;on=!!on&&NARROW.matches&&innerHeight<=screen.height*1.2;if(on!==docked()){MN.style.minHeight=on?MN.offsetHeight+'px':'';MN.classList.toggle('docked',on);document.documentElement.style.overflow=on?'hidden':''}if(on)$('side').scrollTop=0},shut=()=>{dock(false);off=true};NARROW.addEventListener('change',()=>{if(docked())dock(true)});
// 戻り方：地図の右上と説明の先頭のボタン、選んだ円をもう一度押す、何もない所を押す、Escキー。cur はいま見ているもの、hist はそこまでの道すじ
let cur=null,hist=[];const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1],visit=(c,back)=>{if(!back&&cur&&!same(cur,c))hist.push(cur);cur=c};
const bk=n=>{const h=hist[hist.length-1];return`<div class="bk"><button class="chip" data-home>← 全体<span>に戻る</span></button>${h?`<button class="chip" data-back>← <i>戻る</i><span>${esc(h[0]==='p'?by[h[1]].n:S[h[1]].title)}</span></button>`:''}${S[n]?`<button class="chip next" data-next="${n}" aria-label="次へ：${esc(S[n].title)}">次へ</button>`:''}<button class="chip shut" aria-label="説明を閉じる">✕</button></div>`};
const show=()=>{const far=!!cur||V.w<FULL.w*.96,z=$('za');if(z.classList.contains('far')!==far){z.classList.toggle('far',far);z.textContent=far?'全体に戻る':'全体'}svg.setAttribute('viewBox',`${V.x-V.w/2} ${V.y-V.h/2} ${V.w} ${V.h}`);svg.classList.toggle('in',V.w<FULL.w*.96)};
const lim=v=>{v.w=Math.max(260,Math.min(FULL.w,v.w));v.h=v.w*FULL.h/FULL.w;const t=(1-v.w/FULL.w)/2;v.x=Math.max(FULL.x-FULL.w*t,Math.min(FULL.x+FULL.w*t,v.x));v.y=Math.max(FULL.y-FULL.h*t,Math.min(FULL.y+FULL.h*t,v.y));return v};
const go=(x,y,w)=>{const to=lim({x,y,w}),a={...V},t0=performance.now();cancelAnimationFrame(raf);if(calm.matches){V=to;return show()}
const f=t=>{const p=Math.min(1,(t-t0)/450),q=1-(1-p)**3;V={x:a.x+(to.x-a.x)*q,y:a.y+(to.y-a.y)*q,w:a.w+(to.w-a.w)*q,h:a.h+(to.h-a.h)*q};show();if(p<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
const whole=()=>go(FULL.x,FULL.y,FULL.w);
const fit=ids=>{const p=ids.map(i=>by[i]),x=p.map(d=>d.x),y=p.map(d=>d.yy),a=Math.min(...x)-70,b=Math.max(...x)+70,f=Math.max(...y)+70,e0=Math.min(...y)-70,e=e0-Math.max(f-e0,(b-a)*FULL.h/FULL.w,480)*.13;go((a+b)/2,(e+f)/2,Math.max(b-a,(f-e)*FULL.w/FULL.h,480))};
const chip=i=>`<button class="chip" data-id="${i}">${esc(by[i].n)}${by[i].key?`<small>${esc(spot(by[i]))}</small>`:''}</button>`;
const mark=(ids,es,sel)=>{const h=new Set(ids);svg.classList.toggle('on',!!ids.length);svg.querySelectorAll('.g').forEach(g=>{g.classList.toggle('hit',h.has(g.dataset.id));g.classList.toggle('sel',g.dataset.id===sel);g.classList.toggle('twin',!!sel&&tw(by[sel]).some(d=>d.id===g.dataset.id))});svg.querySelectorAll('.e').forEach(p=>p.classList.toggle('hit',es(E[p.dataset.i],h)))};
const press=i=>document.querySelectorAll('#scenes .chip').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
const key=v=>`<i style="border-color:${v.color};border-top-style:${v.line==='dot'?'dotted':v.line==='dash'?'dashed':'solid'}"></i>`;
const pick=(id,back)=>{visit(['p',id],back);const d=by[id],w=tw(d),u=[...new Set([...Object.values(d.rel).flatMap(r=>r.l),...w.map(e=>e.id)])];mark([id,...u],e=>e.a===id||e.b===id,id);press(-1);
$('card').innerHTML=`${bk()}<h2>${esc(d.n)}</h2><p class="yomi">${[...new Set([d.sub,G[d.g]?.label])].filter(Boolean).map(esc).join('　／　')}</p><p class="desc">${esc(d.desc)}</p>${w.length?`<div class="tw"><h3>同じものが、ほかの場所にも</h3><p><b>ここ（${esc(spot(d))}）</b>${esc(d.why)}</p>${w.map(e=>`<p><button class="chip" data-id="${e.id}">${esc(spot(e))}</button>${esc(e.why)}</p>`).join('')}</div>`:''}<dl>${Object.entries(d.rel).map(([w,r])=>`<div><dt>${key(K[r.k])}${esc(w)}</dt><dd>${[...new Set(r.l)].map(chip).join('')}</dd></div>`).join('')}${(d.facts||[]).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
dock(true);const sb=$('side'),st=$('stage');if(docked()){}else if(sb.getBoundingClientRect().top>st.getBoundingClientRect().top+50)st.scrollIntoView({behavior:calm.matches?'auto':'smooth'});else sb.scrollTop=0;
u.length&&u.length<9?fit([id,...u]):u.length?whole():go(d.x,d.yy,560)};
const scene=(i,back)=>{visit(['s',i],back);const s=S[i];mark(s.ids,(e,h)=>h.has(e.a)&&h.has(e.b));press(i);{const w=$('scenes'),b=w.children[i];w.scrollLeft=b.offsetLeft-w.offsetLeft-(w.clientWidth-b.offsetWidth)/2};$('card').innerHTML=`${bk(i+1)}<h2>${esc(s.title)}</h2><p class="desc">${esc(s.text)}</p><dl><div><dt>登場するもの</dt><dd>${s.ids.map(chip).join('')}</dd></div></dl>${S[i+1]?`<button class="chip next" data-next="${i+1}">次へ：${esc(S[i+1].title)}</button>`:'<button class="chip next" data-home>全体に戻る</button>'}`;dock(true);const sb=$('side'),st=$('stage');if(docked()){}else if(sb.getBoundingClientRect().top>st.getBoundingClientRect().top+50){if(st.getBoundingClientRect().top<0)st.scrollIntoView({behavior:calm.matches?'auto':'smooth'})}else sb.scrollTop=0;fit(s.ids)};
const home=()=>{dock(false);cur=null;hist=[];mark([],()=>false);press(-1);$('card').innerHTML=`<h2>${esc(C.introTitle||'円をタップしてみて')}</h2><p class="desc">${esc(C.intro||'関係のあるものだけが残り、線でつながる。上のボタンを順に押すと、道のりに沿って見られる。')}</p><dl>${Object.values(K).map(v=>`<div><dt>${key(v)}${esc(v.label)}</dt></div>`).join('')}</dl>${S.length?`<button class="chip next" data-next="0">はじめから見る：${esc(S[0].title)}</button>`:''}`};
const again=()=>off?dock(true):reset(),reset=()=>{home();whole();show()},back=()=>{const h=hist.pop();h?(h[0]==='p'?pick:scene)(h[1],true):reset()};
$('scenes').innerHTML=S.map((s,i)=>`<button class="chip" data-s="${i}" aria-pressed="false">${esc(s.title)}</button>`).join('');
$('scenes').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(b.getAttribute('aria-pressed')==='true')reset();else scene(+b.dataset.s)};
$('card').onclick=e=>{if(e.target.closest('.shut'))return shut();if(e.target.closest('[data-home]'))return reset();if(e.target.closest('[data-back]'))return back();const n=e.target.closest('[data-next]');if(n)return scene(+n.dataset.next);const b=e.target.closest('[data-id]');if(b)pick(b.dataset.id)};
svg.addEventListener('keydown',e=>{const g=e.target.closest('.g');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();same(cur,['p',g.dataset.id])?again():pick(g.dataset.id)}});
$('zi').onclick=()=>go(V.x,V.y,V.w/1.5);$('zo').onclick=()=>go(V.x,V.y,V.w*1.5);$('za').onclick=reset;addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&e.target!==$('q'))back()});
// 指とマウス
const P=new Map();let moved=0,down=null;
let box;const unit=(b=box)=>{return Math.max(V.w/b.width,V.h/b.height)};
const zoomAt=(cx,cy,k,b=box)=>{const u=unit(b),px=V.x+(cx-b.x-b.width/2)*u,py=V.y+(cy-b.y-b.height/2)*u,w=Math.max(260,Math.min(FULL.w,V.w*k)),q=w/V.w;V=lim({x:px+(V.x-px)*q,y:py+(V.y-py)*q,w});show()};
svg.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);box=svg.getBoundingClientRect();if(!P.size){moved=0;down=e.target.closest('.g')}P.set(e.pointerId,[e.clientX,e.clientY])});
addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;const n=[e.clientX,e.clientY];
if(P.size===1){moved+=Math.hypot(n[0]-a[0],n[1]-a[1]);if(moved>6&&V.w<FULL.w*.99){const u=unit();V=lim({x:V.x-(n[0]-a[0])*u,y:V.y-(n[1]-a[1])*u,w:V.w});show()}}
else if(P.size===2){moved=99;const o=[...P.entries()].find(p=>p[0]!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(n[0]-o[0],n[1]-o[1]);if(d1>10)zoomAt((n[0]+o[0])/2,(n[1]+o[1])/2,d0/d1)}
P.set(e.pointerId,n)});
addEventListener('pointerup',e=>{if(P.delete(e.pointerId)&&!P.size&&moved<9){if(down&&!same(cur,['p',down.dataset.id]))pick(down.dataset.id);else if(cur)down?again():reset()}});
addEventListener('pointercancel',e=>{P.delete(e.pointerId);down=null});
svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&V.w>FULL.w*.99&&e.deltaY>0)return;e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(e.deltaY*.0015),svg.getBoundingClientRect())},{passive:false});
const kana=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/ゐ/g,'い').replace(/を/g,'お').replace(/ぢ/g,'じ').replace(/づ/g,'ず');
const list=()=>{const q=$('q').value.trim(),k=kana(q).toLowerCase();$('index').innerHTML=Object.entries(G).map(([g,v])=>{const l=D.filter(d=>d.g===g&&(!q||kana([d.n,d.label,d.sub].join(' ')).toLowerCase().includes(k)));return l.length?`<div><h3><i style="border-color:${v.color}"></i>${esc(v.label)}</h3><div>${l.map(d=>chip(d.id)).join('')}</div></div>`:''}).join('')||'<p>その名前はこの図にはない。</p>'};
$('q').oninput=list;$('index').onclick=e=>{const b=e.target.closest('[data-id]');if(b){pick(b.dataset.id);if(!docked())$('stage').scrollIntoView({behavior:calm.matches?'auto':'smooth'})}};
// 注記：notes はいつも見せる。more（細かい注記）と sources（出典）は、押すと開く欄に畳む
const src=(C.sources||[]).map(s=>{if(!s.name)bad.push('sources に name（資料名）がない: '+(s.url||''));if(s.url&&!/^https?:\/\//.test(s.url))bad.push('sources の url は http(s) で始める: '+s.url);const n=esc(s.name);return`<li>${/^https?:\/\//.test(s.url||'')?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${n}</a>`:n}${s.use?`<small>${esc(s.use)}</small>`:''}</li>`}).join(''),more=(C.more||[]).map(t=>`<p>${esc(t)}</p>`).join('');
$('notes').innerHTML=(C.notes||[]).map(t=>`<p>${esc(t)}</p>`).join('')+(more||src?`<details><summary>この図について${src?'・出典':''}</summary>${more}${src?`<h3>出典</h3><ul>${src}</ul>`:''}</details>`:'');
// 作る様子（making.js）：下絵、中心、内の輪から外の輪、外の囲いと四隅、関係の線の順に見せる
if(typeof Making!=='undefined'){const turn=d=>(Math.atan2(d.x,-d.yy)/2/Math.PI+1)%1,all=q=>[...svg.querySelectorAll(q)],nd=Math.max(.5,Math.min(1.2,40/D.length));
const one=(d,w)=>({say:w,name:d.n,els:all('.g').filter(g=>g.dataset.id===d.id),dur:nd,at:[d.x,d.yy,420]}),ringOf=i=>D.filter(d=>(d.ring||0)===i&&!d.corner&&!d.gate).sort((a,b)=>turn(a)-turn(b));
const steps=()=>{const st=[{say:'下絵の線を引く',els:[],dur:2.4}];if(BASE)st.push({say:'中心',name:CEN[0].n,els:all('.pt-base'),dur:.6,at:[0,0,420]},one(CEN[0],'中心'));
if(AA){st.push({say:'中心のまわり',els:all('.pt-r1'),dur:1.2,at:[0,0,2*LR]},...PET.map(d=>one(d,'中心のまわり')));AA.forEach((L,i)=>{const w=L.name||`内から${i+1}番目の囲み`;st.push({say:w,els:all('.pt-r'+(i+2)),dur:1.2},...Object.keys(SD).flatMap(k=>L[k].a.flatMap(a=>a.l)).map(d=>one(d,spot(d)||w)))})}
for(let i=1;i<=nr;i++){const l=ringOf(i),w=`内から${i}番目の輪`;st.push({say:w,els:all('.pt-r'+i),dur:1.2,at:l[0]?[l[0].x,l[0].yy,420]:null},...l.map(d=>one(d,w)))}
if(!AA)st.push({say:'輪の外側',els:all('.pt-rim'),dur:1.2});st.push({say:'外の囲い',els:all('.pt-frame,.pt-corner,.nz'),dur:1.6});cor.forEach(([k,l])=>l.forEach(d=>st.push(one(d,spot(d)))));gate.slice(0,1).forEach(d=>st.push(one(d,'門')));
Object.entries(K).forEach(([k,v])=>{const els=all('.e').filter(e=>E[e.dataset.i].k===k);if(els.length)st.push({say:'関係の線',name:v.label,els,dur:3,lit:1})});st.push({say:'できあがり',els:[],dur:1.2});return st};
Making.setup({svg,side:$('side'),full:{x:FULL.x,y:FULL.y,w:FULL.w},steps,reset:()=>{reset();cancelAnimationFrame(raf);V={...FULL};show()},look:v=>{V=lim({...v});show()},
guide:()=>[...(BASE?[BASE]:[]),...rad.slice(1).map((r,i)=>i+1===nr?RO:(r+rad[i+2])/2),LR].map(r=>`<circle r="${r}" pathLength="1"/>`).join('')+[...BX.map(b=>[b.w/2,b.y,b.y+b.h]),[HX+28,YT-28,YB+28]].map(([x,a,b])=>`<path pathLength="1" d="M${-x} ${a}H${x}V${b}H${-x}Z"/>`).join(''),
about:`<h2>作る様子</h2><p class="desc">下絵の線を引いたら、中心から外へ${AA?'囲み':'輪'}を1つずつ置いていく。最後に関係の線を引く。</p>${(C.notes||[]).map(t=>`<p class="desc">${esc(t)}</p>`).join('')}`})}
list();home();show();if(bad.length)console.error('データの誤り:\n'+bad.join('\n'));
}
