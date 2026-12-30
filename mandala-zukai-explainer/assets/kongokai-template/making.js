// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 「作る様子を見る」の仕掛け。できあがりの図の部品をいったん隠し、順番に見せていく。2つの雛形で同じファイルを使う。
// 何をどの順に見せるかは engine.js が決めて、Making.setup に渡す。ふつうはこのファイルを変えない。
const Making={setup({svg,side,full,guide,steps,look,about,reset}){
// full＝全体の表示範囲{x,y,w}（x,y は真ん中）。guide＝下絵の線。look(範囲)＝見せる範囲を変える
// steps()＝見せる順。1つの段は {say:場所, name:名前, els:[部品], dur:秒, at:[x,y,幅], lit:目立たせる}。at がなければ全体を見せる
const calm=matchMedia('(prefers-reduced-motion:reduce)'),bar=document.createElement('div'),top=document.createElement('button'),card=side.querySelector('#card');
bar.className='making-bar';side.prepend(bar);top.className='making-go';top.type='button';top.textContent='作る様子を見る';top.onclick=()=>make();document.querySelector('header h1').after(top);
let state='idle',rate=1,raf=0,last=0,list=[],si=0,acc=0,done=0,cam=null,lines=null;
const esc=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),busy=()=>state!=='idle';
const B=(a,t,on)=>`<button data-a="${a}"${on==null?'':` aria-pressed="${on}"`}>${t}</button>`;
const word=()=>{const s=list[Math.min(si,list.length-1)];return s?`<small>${esc(s.say)}</small>${esc(s.name||'')||'&nbsp;'}`:''};
const draw=()=>{top.hidden=calm.matches;top.style.visibility=busy()?'hidden':'';bar.hidden=!busy();bar.dataset.state=state;bar.innerHTML=busy()?`<p>${word()}</p>`+B('hold',state==='play'?'止める':'続ける')+B('fast','早送り',rate>1)+B('make','最初から')+B('end','完成図へ'):''};
const set=s=>{const f=bar.contains(document.activeElement)&&document.activeElement.dataset.a;state=s;draw();if(f)(bar.querySelector(`[data-a="${f}"]`)||bar.querySelector('button')||top).focus({preventScroll:true})};
// ---- 見せる範囲。字が読める大きさ（11px くらい）になるまで近づき、いま置いている所をゆっくり追う。広い画面では全体のまま ----
const want=()=>{const s=list[Math.min(si,list.length-1)],w=svg.getBoundingClientRect().width/11*20;if(!s?.at||w>=full.w*.94)return full;const[x,y,m]=s.at;return{x,y,w:Math.min(full.w,Math.max(m||0,w))}};
const follow=dt=>{const t=want(),k=1-Math.exp(-dt*2.6);if(Math.abs(t.x-cam.x)+Math.abs(t.y-cam.y)+Math.abs(t.w-cam.w)<.2)return;for(const a of['x','y','w'])cam[a]+=(t[a]-cam[a])*k;look({...cam})};
// ---- 進める ----
const show=n=>{const l=list[si].els;while(done<n){const e=l[done++];e.classList.remove('yet');e.classList.add('come');if(list[si].lit)e.classList.add('lit')}};
const tick=t=>{if(state!=='play')return;const dt=Math.min(.1,(t-last)/1000);last=t;acc+=dt*rate;follow(dt*Math.sqrt(rate));
while(si<list.length){const s=list[si],p=Math.min(1,acc/s.dur);show(Math.ceil(s.els.length*Math.min(1,p*1.25)));if(p<1)break;s.els.forEach(e=>e.classList.remove('lit'));acc-=s.dur;si++;done=0;const c=bar.querySelector('p');if(c&&si<list.length)c.innerHTML=word()}
if(si>=list.length)return stop();raf=requestAnimationFrame(tick)};
const run=()=>{last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
const bare=()=>{cancelAnimationFrame(raf);svg.classList.remove('making');svg.querySelectorAll('.yet,.come,.lit').forEach(e=>e.classList.remove('yet','come','lit'));lines?.remove();lines=null;document.body.classList.remove('is-making')};
const stop=()=>{bare();reset();set('idle')};
const make=()=>{bare();reset();if(svg.getBoundingClientRect().top<0)svg.scrollIntoView({block:'start'});list=steps();si=acc=done=0;cam={...full};
lines=document.createElementNS('http://www.w3.org/2000/svg','g');lines.setAttribute('class','guide');lines.innerHTML=guide();svg.prepend(lines);
list.forEach(s=>s.els.forEach(e=>e.classList.add('yet')));svg.classList.add('making');document.body.classList.add('is-making');card.innerHTML=about;set('play');run()};
// ---- 操作 ----
bar.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='make')make();else if(a==='end')stop();else if(a==='fast'){rate=rate>1?1:4;set(state)}else if(a==='hold'){if(state==='play'){cancelAnimationFrame(raf);set('pause')}else{set('play');run()}}};
// 途中でほかのボタンや名前を押したら、完成した図に戻してから、押したものを開く
document.addEventListener('click',e=>{if(busy()&&!bar.contains(e.target)&&e.target.closest?.('button,[data-id]'))stop()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&busy()){e.stopImmediatePropagation();stop()}},true);
calm.addEventListener('change',()=>{if(busy())stop();draw()});
draw()}};
