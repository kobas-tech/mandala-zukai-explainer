// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 広がりの図と道のりの図の engine.js を1つずつ動かし、描いた図だけを受け取る。ふつうはこのファイルを変えない。
// engine.js が使う部品を見えない所に用意し、図を受け取ったら片付ける
const Draw={ready(k){const b=document.createElement('div');b.id='draw';b.className=k;b.hidden=true;
b.innerHTML=k==='hirogari'?'<div id="stage"><svg id="map"></svg><button id="zo"></button><button id="zi"></button><button id="za"></button></div><div id="side"><div id="scenes"></div><div id="card"></div></div><input id="q"><div id="index"></div><div id="notes"></div>':'<svg id="m"></svg><div id="side"><button id="al"></button><button id="pv"></button><button id="nx"></button><div id="card"></div></div><div id="ft"></div>';
document.body.append(b)},
keep(k){const b=document.getElementById('draw'),s=b.querySelector('svg');s.querySelectorAll('[tabindex],[role]').forEach(e=>['tabindex','role','aria-label'].forEach(a=>e.removeAttribute(a)));s.querySelectorAll('.nz').forEach(e=>e.remove());
const box=(s.getAttribute('viewBox')||'').split(' ').map(Number);if(box.length!==4)console.error('図を描けなかった: '+k);this[k]={box,svg:s.innerHTML};b.remove()}};
