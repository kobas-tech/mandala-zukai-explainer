// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 図の意味の判定。答えるのは図を作ったAI（か、別のAI、人）で、このファイルは、見る所を図から抜き出し、答えの抜けと、根拠のない答えを見つける。外とは通信しない。
//
// 1. node scripts/judge.js 図のフォルダ          問いと見る所を並べた「判定シート」（.md）と、答えを書くファイル（.json）を作る
// 2. 判定シートを読み、答えのファイルを埋める
// 3. node scripts/judge.js 図のフォルダ --check   答えを確かめ、直す所、迷った所、返事で伝えることを出す。直す所、迷い、抜けが残っていれば終了コード1
// 図を直したら 1 からやり直す。見る所が変わっていない問いの答えは残り、変わった問いだけが空になる。--out フォルダ で置き場所を変えられる（書かなければ、OSの一時フォルダの mandala-check）
'use strict';
// ---- 問い。ok は合格、note は合格だが根拠を書いた所の引用が要るもの、tell は合格だが返事で伝えるもの、ng は直すもの。low は迷ったときの行き先 ----
const ASK='相手に聞く',LOOK='調べ直す',FIX='直す側に倒す';
const QS=[
{id:'A-center',t:'中央は、広がりと道のりのどちらから見ても同じものを指すか（設計の `center` と一致するか）',o:{same:['ok','どちらの見方でも同じものが真ん中に来る（名前は違ってよい）'],given:['ok','依頼した人が中央を指定した'],differ:['ng','もう一方の見方では別のものが真ん中に来るか、設計とずれる']},fix:'2枚とも中央から見直す。前提の情報が足りない可能性がある',low:ASK},
{id:'A-unit',t:'円は、設計の `unit`（情報単位）にそろっているか',o:{one:['ok','全部が同じ種類'],marked:['note','別の種類もあるが、見出し・縁の色・注記で別種類だとわかる'],mixed:['ng','種類の違うものが同じ扱いで混ざっている']},fix:'単位の違う円を、場面の名前か説明文、もう一方の図へ移す。残すなら見出しか縁の色で分ける',low:FIX},
{id:'A-rings',k:'w',t:'輪（囲み）は、設計の `out`（外へ行くほど）の一言で、いちばん外まで説明できるか。よく知られた名簿や分類を輪にした所は、その名簿の中心が図の中央と同じか。注記の説明は、輪のどの円にも当てはまるか',o:{through:['ok','いちばん外まで通る'],given:['ok','依頼した人が並べ方を指定した'],noted:['note','外れる所があり、理由を注記か説明文に書いてある'],breaks:['ng','途中で基準が変わるか、中央の違う名簿がそのまま輪になっているか、注記の説明に合わない円がある']},fix:'通る基準を選び直すか、外れたものを移すか、理由を `more` に書く',low:ASK},
{id:'A-path',k:'x',t:'9つの会は、設計の `out`（外へ行くほど）の一言で、中央から端まで説明できるか（順番どおりに並べるよう頼まれた図では、その順になっているか）。どの会も、ほかの会を見ずに一つの話として読め、内へ戻る向きにも、その向きならではの問いと答えがあるか（時系列でもよい。「この前に何が起こったのか」など）。順番どおりの並びなら、その順は出典で確かめたか',o:{through:['ok','端まで通り、どの会も独立して読め、どちらの向きでも意味が通る'],given:['ok','依頼した人が並べ方を指定した'],noted:['note','一言から外れる会があり、理由を注記か説明文に書いてある'],breaks:['ng','途中で基準が変わる会があるか、種類を横に並べただけで、内と外の違いがない'],oneway:['ng','前の会を知らないと読めない会が続くか、内へ戻ると話を巻き戻すだけになる'],unsourced:['ng','順番どおりの並びなのに、出典で確かめられない順があり、断りもない']},fix:'会の順か切り方を見直す。oneway なら、一つの話を切るのをやめ、中心のものがどんな姿で現れるかで分け直す。会を埋めるために足したものがあれば外す。unsourced なら、順を調べ直すか、並べた人が決めた順だと `more` に書く',low:ASK},
{id:'A-sectors',k:'w',t:'区画の中身は、設計の `way`（方角）と区画名に合っているか。向かいや隣にあることを、理由なしに意味があるように書いていないか',o:{fits:['ok','中身が合い、余計な意味を書いていない'],noted:['note','外れる円か、向かいや隣に置いた理由があり、書いてある'],off:['ng','名前に合わない円があるか、理由のない意味を書いている']},fix:'円を移すか、区画の名前を直すか、根拠のない意味づけを削る',low:FIX},
{id:'A-lines',k:'w',t:'関係の線は、種類の名前と向きのとおりに、出典で裏づけられるか',o:{sourced:['ok','出典で確かめた（線がない場合も含む）'],told:['tell','依頼した人の指定で引いた、資料では確かめていない線があり、返事で伝える'],wrong:['ng','出典にない線、向きが逆の線、種類の違う線がある']},fix:'線を外すか、向きか種類を直す',low:LOOK},
{id:'A-cause',t:'「原因になった」「生んだ」「続いて現れただけ」を書き分けているか。並べただけのものを因果のように書いていないか',o:{apart:['ok','書き分けている'],blurred:['ng','根拠のない因果か、生んだのか続いただけなのかわからない文がある']},fix:'事実どおりの言い方に直す（「続いて」「同じころ」など）',low:LOOK},
{id:'A-theory',t:'説や言い伝えと、事実が、説明文を読むだけで区別できるか',o:{none:['ok','説が分かれるものは入っていない'],inline:['ok','説明文の中で「〜とする説がある」のように書いてある'],hidden:['ng','説を事実のように書いているか、畳んだ欄にしか断りがない']},fix:'説明文の中に書き足す',low:LOOK},
{id:'A-meaning',t:'色・方角・配置の説明に、金胎不二のほかの宗教的な解釈や根拠のない意味を足していないか。「胎蔵」「金剛界」をモードの名前に使っていないか（題材そのものの事実は除く）',o:{clean:['ok','足していない'],added:['ng','足しているか、モードの名前に使っている']},fix:'その文を削る。モードは「広がりの曼荼羅」「道のりの曼荼羅」と書く',low:FIX},
{id:'A-notes',t:'いつも見える注記（`notes`）だけで、中央と、外へ行く（順に巡る）と何が変わるかがわかり、図の実際とも合っているか',o:{enough:['ok','どちらもわかり、図と合う'],lacking:['ng','足りないか、図と食い違う']},fix:'足りないものを `notes` に足すか、図に合わせて直す。縁の色の見出しだけではわからない見分け方があればそれも書く',low:FIX},
{id:'A-tidy',t:'（元の材料と2章の記録に照らして）形をそろえるために、題材を削ったり、埋めたり、題材の外のものを足したりしていないか',o:{as_is:['ok','題材どおり'],noted:['note','省いたかまとめたものがあり、何をどうしたかを書いてある'],forced:['ng','形のために削ったか埋めたか、断りなく省いている（2枚あれば、省いた図のほうに断りが要る）']},fix:'題材どおりに戻すか、省いたものと理由を `more` に書く。円の少ない所は少ないままでよい',low:FIX},
{id:'A-sources',t:'説明文の事実は、出典の欄の資料で確かめたか（記憶で答えず、資料を開き直して答える）',o:{covered:['ok','資料で確かめた'],told:['tell','知識だけで書いた所があり、返事で伝える'],gap:['ng','出典と違う事実か、裏づけがあるように見せた所がある']},fix:'出典を足すか、文を直す',low:LOOK},
{id:'A-pair',k:'2',t:'2枚は同じものについて食い違わないことを言い、意味の上で同じ円が未結合（名前違い・`ids` 漏れ）になっていないか。片方だけ直したなごりが残っていないか（設定済み `ids` の一致確認は `check.js` に任せる）',o:{agree:['ok','食い違いがなく、同じものの結びつけ漏れもない'],conflict:['ng','事実が食い違うか、同じものが未結合のままになっている']},fix:'事実は出典に合わせて両方を直し、結べていない円には `ids` を書く',low:LOOK}];
const SEK={view:'視座（どこから、いつの時点で見るか。2枚なら両方）',unit:'情報単位（1つの円になるものの種類。2枚なら両方。「要素」「項目」のような、何でも入る言葉にしない）',center:'中央（真ん中に置く1つ）',out:'外へ行くほど（何が変わるか。2枚なら両方。道のりでは、内へ戻ると何がわかるかも）',way:'方角（上下左右を何で分けたか。分けていなければ「なし」）'};
const SURE=['高','中','低'],READ={full:'使う記述を本文で読んだ',snippet:'抜粋か要約だけ',failed:'開けなかった'};
(async()=>{
const[fs,path,vm,os,crypto]=await Promise.all(['fs','path','vm','os','crypto'].map(m=>import('node:'+m).then(x=>x.default)));
const av=process.argv.slice(2),ck=av.includes('--check'),oi=av.indexOf('--out');const od=oi>=0?av[oi+1]:path.join(os.tmpdir(),'mandala-check'),dir0=av.filter((a,i)=>!a.startsWith('--')&&(oi<0||i!==oi+1))[0];
if(!dir0||oi>=0&&!od){console.log('使い方: node judge.js 図のフォルダ [--check] [--out 置き場所]');process.exit(2)}
const dir=path.resolve(/\.html?$/.test(dir0)?path.dirname(dir0):dir0),load=(f,k)=>{const p=path.join(dir,f);if(!fs.existsSync(p))return null;const w=vm.createContext({});try{vm.runInContext(fs.readFileSync(p,'utf8'),w,{filename:f,timeout:5000});return JSON.parse(vm.runInContext(`typeof ${k}==='undefined'?'null':JSON.stringify(${k})`,w))}catch(e){console.log(`NG ${f} を読めない：${e.message}`);process.exit(1)}};
const C=load('hirogari.js','MANDALA')||load('data.js','MANDALA'),X=load('michinori.js','KONGOKAI')||load('nagare.js','KONGOKAI')||load('data.js','KONGOKAI'),Y=load('futatsu.js','FUTATSU');
if(!C&&!X){console.log('NG 図のデータがない（data.js か、hirogari.js と michinori.js）: '+dir);process.exit(1)}
// ---- 図の文を集める ----
const nm=s=>String(s??'').replace(/\|/g,''),sq=s=>nm(s).replace(/\s+/g,''),its=c=>[...(c.items||[]),...(c.corners||[])],cut=s=>String(s||'').split(/(?<=。)/).map(t=>t.trim()).filter(Boolean);
const notes=Y?[...(Y.notes||[])]:[...(C?.notes||[]),...(X?.notes||[])],more=[...(C?.more||[]),...(X?.more||[]),...(Y?.more||[])],src=[...(C?.sources||[]),...(X?.sources||[])],T=[];
(C?.nodes||[]).forEach(d=>{[d.desc,d.why,...(d.facts||[]).map(f=>f.join('：'))].forEach(t=>t&&T.push([`広がり「${nm(d.name)}」`,t]))});(C?.scenes||[]).forEach(s=>T.push([`広がりの場面「${s.title}」`,s.text]));
(X?.cells||[]).forEach(c=>{[c.desc,c.back].forEach(t=>typeof t==='string'&&T.push([`道のり「${nm(c.name)}」の会`,t]));its(c).forEach(d=>[d.text,d.back].forEach(t=>typeof t==='string'&&T.push([`道のり「${nm(c.name)}」の「${nm(d.name)}」`,t])))});
[C?.intro,...(X?.intro||[]),Y?.intro].flat().forEach(t=>t&&T.push(['初めの説明',t]));notes.forEach(t=>T.push(['notes',t]));more.forEach(t=>T.push(['more',t]));
const all=[];const walk=(v,k)=>{if(typeof v==='string'){if(!/^(color|url|id|ids|links|line)$/.test(k))all.push(sq(v))}else if(v&&typeof v==='object')for(const q in v)walk(v[q],Array.isArray(v)?k:(all.push(sq(q)),q))};[C,X,Y].forEach(v=>walk(v,''));
const noted=[...notes,...more,...T.map(t=>t[1]),...Object.values(C?.groups||{}).map(g=>g.label),...Object.values(C?.corners||{}),...(X?.cells||[]).map(c=>c.cornerHead)].filter(Boolean).map(sq);
// ---- 問いごとの、見る所 ----
const li=l=>l.length?l.map(t=>'- '+t).join('\n'):'- （なし）',hit=re=>[...new Set(T.flatMap(([w,t])=>cut(t).filter(s=>re.test(s)).map(s=>`${w}：${s}`)))],N=Object.fromEntries((C?.nodes||[]).map(d=>[d.id,d])),name=i=>nm(N[i]?.name||i+'（ない）'),SD={n:'上',e:'右',s:'下',w:'左'};
const mid=C?.nodes.find(d=>!d.ring&&!d.corner&&!d.gate&&d.area==null),up=X?.order==='up',ce=X?.cells[up?8:0],seq=X?(up?[...X.cells].reverse():X.cells):[];
const zone=d=>{if(d.area==null)return'';const[l,k,j]=String(d.area).split('-'),L=C.areas?.[l],a=(Array.isArray(L?.[k])?L[k]:L?.[k]?.a||[])[j];return`${L?.name||`${+l+1}番目の囲み`}・${SD[k]}・${a?.label??a}`};
const rest=()=>{const c=(C?.nodes||[]).filter(d=>d.corner||d.gate).map(d=>`${d.gate?'門':'四隅（'+nm(C.corners?.[d.corner]||d.corner)+'）'}：${nm(d.name)}`);return c.length?'\n四隅と門\n'+li(c):''};
const rings=()=>{const g={};C.nodes.filter(d=>!d.corner&&!d.gate).sort((a,b)=>(a.area!=null)-(b.area!=null)).forEach(d=>(g[d.area!=null?`囲み${+String(d.area).split('-')[0]+1}`:d.ring?C.areas?.length?'中央のまわり':`内から${d.ring}番目の輪`:'中央']??=[]).push(nm(d.name)));return li(Object.entries(g).map(([k,l])=>`${k}（${l.length}）：${l.join('、')}`))+rest()};
const sects=()=>{const g={};C.nodes.forEach(d=>{const k=d.area!=null?zone(d):d.ring&&!d.corner&&!d.gate?d.sector?`${nm(C.sectors?.[d.sector]?.label||d.sector)}（${C.sectors?.[d.sector]?.angle}度）`:`区画なし（${d.ring}番目の輪${d.angle!=null?`、${d.angle}度`:''}）`:'';if(k)(g[k]??=[]).push(nm(d.name))});return li(Object.entries(g).map(([k,l])=>`${k}：${l.join('、')}`))+'\n向かい、隣、方角に触れた文\n'+li(hit(/向か|隣|反対側|真上|真下|方角|方向|[上下左右]は|[東西南北]/).slice(0,20))};
const kinds=()=>(C?'広がりの円（縁の色の分類ごと）\n'+li(Object.entries(C.groups||{}).map(([k,g])=>`${g.label}：${C.nodes.filter(d=>d.group===k).map(d=>nm(d.name)).join('、')}`)):'')+(X?(C?'\n':'')+'道のりの円（会ごと）\n'+li(seq.map(c=>`${nm(c.name)}：${(c.items||[]).map(d=>nm(d.name)).join('、')}${(c.corners||[]).length?`／四隅（${nm(c.cornerHead||X.cornerHead||'')}）：${c.corners.map(d=>nm(d.name)).join('、')}`:''}`)):'');
const lines=()=>Object.values(C.relations||{}).map(v=>`「${v.label}」${v.from?`（${v.from} → ${v.to}）`:'（向きなし）'}\n`+li((v.links||[]).map(l=>{const[a,b]=l.split(':');return`${a.trim().split(/\s+/).map(name).join('、')} → ${(b||'').trim().split(/\s+/).map(name).join('、')}`}))).join('\n');
const pairs=()=>{const f=s=>sq(s),o=[],solo=[],g=new Map();X.cells.forEach(c=>its(c).forEach(d=>{const l=d.ids?d.ids.split(' ').map(i=>N[i]).filter(Boolean):C.nodes.filter(n=>f(n.name)===f(d.name)||f(n.label)===f(d.name)).slice(0,1);if(!l.length)return solo.push(nm(d.name));const k=l.map(n=>n.id).join(' ');if(!g.has(k))g.set(k,[l,[]]);g.get(k)[1].push(`${nm(d.name)}（${nm(c.name)}）：${d.text}`)}));g.forEach(([l,t])=>o.push(`広がり「${l.map(n=>nm(n.name)).join('、')}」：${l.map(n=>n.desc).join(' ')}\n${t.map(x=>'  - 道のり「'+x.replace('（','」（')).join('\n')}`));return li(o)+'\n道のりにだけある\n'+li([...new Set(solo)])};
const MAT={'A-center':()=>li([C&&`広がりの中央：${nm(mid?.name)}。${mid?.desc||''}`,X&&`道のりの中央：${nm(ce?.name)}。${ce?.desc||''}`,...hit(/中央|中心|真ん中/).filter(s=>/^(notes|more|初め)/.test(s))].filter(Boolean)),'A-unit':kinds,'A-rings':()=>'注記（notes）の説明\n'+li(notes)+'\n輪の中身\n'+rings(),'A-path':()=>li(seq.map((c,i)=>`${i?`中央から${i}番目`:'中央'}「${nm(c.name)}」${c.when?`（${c.when}）`:''}：${c.desc}${typeof c.back==='string'?`\n  - 逆の向き：${c.back}`:''}`))+`\n初めに巡る向き：${up?'外から真ん中へ':'真ん中から外へ'}\n出典（順番どおりの並びなら、順が書いてある所を探す）\n${li((X.sources||[]).map(s=>`${s.name}：${s.use||''}`))}`,'A-sectors':sects,'A-lines':lines,
'A-cause':()=>li(hit(/ため|ので|だから|せいで|によって|により|おかげ|きっかけ|原因|結果|影響|生ん|生む|生まれ|生じ|成っ|もとに/).slice(0,70)),
'A-theory':()=>'断りのある文\n'+li(hit(/説|とされ|とみ|考えられ|伝え|言われ|いわれ|かもしれ|確認でき|確かめられ|不明|わかっていない/))+'\n断りなしで、年、数、最初、唯一などを言い切った文\n'+li(hit(/[0-9０-９〇一二三四五六七八九十百千]+(年|世紀)|最初|初めて|唯一|最古|最大|最も|いちばん/).filter(s=>!/説|とされ|考えられ|伝え/.test(s)).slice(0,40)),
'A-meaning':()=>li([...new Set([...hit(/仏|悟|曼荼羅|胎蔵|金剛|密教|聖|霊|象徴|意味|宿|陰陽|五行|吉|凶|鬼門|色は|色を|縁起/),...notes.map(t=>'notes：'+t)])]),
'A-notes':()=>'注記（notes）\n'+li(notes)+(C?'\n縁の色の分類\n'+li(Object.values(C.groups||{}).map(g=>g.label))+'\n図の実際\n'+rings():'')+(X?'\n会の並び（中央から）\n'+li(seq.map(c=>nm(c.name))):''),
'A-tidy':()=>[['広がりの補足（more）',C?.more],['道のりの補足（more）',X?.more],['2枚のページの補足（more）',Y?.more]].filter(([,l])=>l).map(([t,l])=>t+'\n'+li(l)).join('\n')+'\n円の数\n'+li([...(C?[`広がり ${C.nodes.length}個（${(C.areas?.length?'囲み':'輪')}ごと：${Object.entries(C.nodes.reduce((g,d)=>{const k=d.corner||d.gate?'四隅と門':d.area!=null?'囲み'+(+String(d.area)[0]+1):d.ring||0;g[k]=(g[k]||0)+1;return g},{})).map(e=>e.join('＝')).join('、')}）`]:[]),...(X?[`道のり：${seq.map(c=>nm(c.name)+' '+its(c).length).join('、')}`]:[])]),
'A-sources':()=>'出典（sources）\n'+li(src.map(s=>`${s.name}：${s.use||'（何に使ったか書いていない）'}`))+'\n事実の文の例（全部の説明文を、図のデータで見る）\n'+li(T.filter(t=>/^(広がり「|道のり)/.test(t[0])).filter((t,i,l)=>i%Math.ceil(l.length/12)===0).map(t=>t.join('：')))+(C?.scenes?.length?'\n場面ボタンの文（全部）\n'+li(T.filter(t=>t[0].startsWith('広がりの場面')).map(t=>t.join('：'))):''),'A-pair':pairs};
const reads=[...new Set(src.map(s=>s.name))];
const use=QS.filter(q=>!q.k||q.k==='w'&&C||q.k==='x'&&X||q.k==='2'&&C&&X),h=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,12),mat=Object.fromEntries(use.map(q=>[q.id,MAT[q.id]()]));
// 出典の問いは全部の説明文で決まるので、どの文が変わっても答え直す
const key=q=>h(q.t+mat[q.id]+(q.id==='A-sources'?JSON.stringify(T):'')),base=path.join(od,path.basename(dir)+'-hantei');
const old=(()=>{try{return JSON.parse(fs.readFileSync(base+'.json','utf8'))}catch(e){if(fs.existsSync(base+'.json')){console.log('NG 答えのファイルを読めない（JSONの書きまちがい）：'+e.message+'\n'+base+'.json');process.exit(1)}return null}})();
if(!ck){
fs.mkdirSync(od,{recursive:true});const A={sekkei:Object.fromEntries(Object.keys(SEK).map(k=>[k,old?.sekkei?.[k]||''])),read:Object.fromEntries(reads.map(n=>[n,old?.read?.[n]||''])),answers:{}};let kept=0;use.forEach(q=>{const o=old?.answers?.[q.id];A.answers[q.id]=o&&o.key===key(q)?(o.a&&kept++,o):{a:'',sure:'',at:[],why:'',key:key(q)}});fs.writeFileSync(base+'.json',JSON.stringify(A,null,1));
fs.writeFileSync(base+'.md',`# 判定シート：${path.basename(dir)}

答えは ${path.basename(base)}.json に書く。**図のデータを見て答え、作ったときのつもりは持ち込まない。** A-lines と A-sources は出典も、A-tidy は元の材料と、円を仕分けたときの記録も見る。

## 先に：設計の5行（sekkei）

図を見る前に決めた設計を、1行ずつ書く。下の問いは、この5行と図を比べて答える。一言で書けない行は、まだ決まっていない。

${Object.entries(SEK).map(([k,t])=>`- \`${k}\`：${t}${A.sekkei[k]?`　いま：${A.sekkei[k]}`:''}`).join('\n')}

## 資料の読み方（read）

出典の欄の資料ごとに、どこまで読んだかを書く（\`references/research.md\` の3章）。${Object.entries(READ).map(([k,t])=>`\`${k}\`＝${t}`).join('、')}。

${li(reads.map(n=>n+(A.read[n]?`　いま：${A.read[n]}`:'')))}

## 答え方

- \`at\`：合格の証拠ではなく、**いちばん不合格に近い所**を探し、図の文か名前をそのまま1つ以上写す。写した言葉が図にないと、答えは受け付けられない。写せるのは、画面に出る文と名前だけで、\`id\`、\`links\` の書き方（\`a:b\`）、\`index.html\` の題名や説明は対象にならない。2枚をいっしょに見るページでは、\`hirogari.js\` と \`michinori.js\` の \`notes\` は画面に出ないので、\`futatsu.js\` の \`notes\` から写す。対象がないか、見た範囲に問題がなければ「該当なし（確認した範囲: …）」と書き、何を見たかを入れる。「引用が要る」答えと、直す答えには使えない
- \`why\`：その所を見て、なぜその答えにしたかを1文で書く
- \`a\`：選択肢から1つ。「引用が要る」ものは、\`notes\`、\`more\`、説明文のどれかにある断りの文を \`at\` に入れる
- \`sure\`：高、中、低。低にした問いは、問いごとの「迷ったら」へ回る。どの選択肢にも当てはまらないときは、\`a\` を空けて低にする。自分で付ける目安で、当たる割合ではない
- 問いは1つずつ別に答える。ほかの問いの答えに合わせない

${use.map(q=>`## ${q.id}${old&&A.answers[q.id].a?'（前の答えが残っている。見る所は変わっていない）':''}

**${q.t}**

${Object.entries(q.o).map(([k,[s,t]])=>`- \`${k}\`：${t}${{ok:'',note:'（合格。引用が要る）',tell:'（合格）',ng:'（直す）'}[s]}`).join('\n')}
- 迷ったら：${q.low}

見る所

${mat[q.id]}`).join('\n\n')}
`);
console.log(`判定シート: ${base}.md\n答えを書く所: ${base}.json\n問い ${use.length}個${kept?`（${kept}個は、見る所が変わっていないので前の答えを残した）`:''}`);console.log(`埋めたら: node ${path.relative(process.cwd(),process.argv[1])||process.argv[1]} ${dir0} --check${oi>=0?' --out '+od:''}`);return}
if(!old){console.log('NG 答えのファイルがない。先に --check なしで動かす: '+base+'.json');process.exit(1)}
// ---- 答えを確かめる ----
const eye=[],lack=[],ng=[],low=[],tell=[],ok=[],seen={};
Object.entries(SEK).forEach(([k,t])=>{if(!String(old.sekkei?.[k]||'').trim())lack.push(`設計の5行の「${t.split('（')[0]}」（${k}）が空`)});
// 資料の読み方と、答えの食い違い
const st=n=>old.read?.[n]||'',of=k=>reads.filter(n=>st(n)===k),bad=reads.filter(n=>!READ[st(n)]),an=k=>old.answers?.[k]?.a,thin=of('snippet');
if(bad.length)lack.push(`read が空か、${Object.keys(READ).join('、')} のどれでもない資料がある：${bad.join('、')}`);
if(of('failed').length)lack.push(`開けなかった資料（failed）が出典の欄にある。sources から外すか、本文を読み直す：${of('failed').join('、')}`);
if(thin.length&&an('A-sources')==='covered')lack.push(`A-sources を「covered」にできない。抜粋だけの資料がある：${thin.join('、')}。本文を読むか、told にして返事で伝える`);
const LN=Object.values(C?.relations||{}).some(v=>(v.links||[]).length);if(LN&&an('A-lines')==='sourced'&&!of('full').length)lack.push('A-lines を「sourced」にできない。本文を読んだ資料（full）が1つもない');else if(LN&&thin.length&&an('A-lines')==='sourced')eye.push(`抜粋だけの資料がある（${thin.join('、')}）。関係の線、中央、因果を、この資料だけで書いていないか見る`);
const NONE=/^該当なし\s*[（(]\s*確認した範囲\s*[:：]\s*(.*?)\s*[)）]$/,none=[];
use.forEach(q=>{const r=old.answers?.[q.id],open=r&&(!r.a||r.a==='none')&&r.sure==='低';if(!r||!r.a&&!open)return lack.push(q.id+' に答えがない');if(!r.key)return lack.push(q.id+' の key が消えている。シートを作り直し、答えを写し直す');if(r.key!==key(q))return lack.push(q.id+' は、答えたあとに図が変わった。シートを作り直して答え直す');const o=open?['']:q.o[r.a];if(!o)return lack.push(`${q.id} の答え「${r.a}」は選択肢にない（${Object.keys(q.o).join('、')}）`);if(!SURE.includes(r.sure))lack.push(`${q.id} の sure は 高、中、低 のどれか`);if(String(r.why||'').trim().length<8)lack.push(q.id+' の why（そう答えた理由）がない');
const at=[r.at].flat().map(s=>String(s||'')).filter(s=>s.trim());if(!at.length)lack.push(q.id+' の at（見た所）がない');at.forEach(s=>{const m=s.trim().match(NONE);if(m){none.push(q.id);if(m[1].replace(/[.…。、\s]/g,'').length<2)lack.push(q.id+' の「該当なし」に、確認した範囲が書いてない');if(o[0]==='ng')lack.push(q.id+' は直す答えなので、どこが悪いかを at に写す');return}const t=sq(s);if(t.length<2||!all.some(x=>x.includes(t)))lack.push(`${q.id} の at「${s}」が図にない。画面に出る文か名前をそのまま写す（id、links の書き方、index.html の文、2枚のページで使われない notes は対象外）`);(seen[t]??=new Set()).add(q.id)});
if(o[0]==='note'&&!at.some(s=>sq(s).length>3&&noted.some(x=>x.includes(sq(s)))))lack.push(`${q.id} を「${r.a}」にするなら、断りが書いてある文を at に写す`);
if(o[0]==='ng'||r.sure==='低'&&q.low===FIX)ng.push(`${q.id}${o[0]==='ng'?'':'（迷い）'}：${r.why}（${at.join('／')}）→ ${q.fix}`);else if(r.sure==='低')low.push(`${q.id}：${r.why} → ${q.low}`);else{if(o[0]==='tell')tell.push(`${q.id}：${r.why}`);ok.push(q.id)}});
const wide=[...new Set([old.sekkei?.unit,Y?.unit,Y?.unit2].flatMap(s=>String(s||'').split(/[／\/・、]/)).map(s=>s.trim()).filter(s=>/(要素|項目|情報|内容|事柄|いろいろ|その他|など)$|^(もの|こと)$/.test(s)))];if(wide.length)eye.push(`情報単位の「${wide.join('、')}」は、何でも入る言葉。1つの種類の名前に言い直し、合わない円がないか A-unit を見直す`);
const same=Object.entries(seen).filter(([,s])=>s.size>3).map(([t,s])=>`「${t}」（${[...s].join('、')}）`);
lack.forEach(m=>console.log('答えの不備',m));ng.forEach(m=>console.log('NG',m));low.forEach(m=>console.log('迷い',m));tell.forEach(m=>console.log('条件付き合格（返事で伝える）',m));eye.forEach(m=>console.log('注意',m));if(same.length)console.log('注意 同じ所ばかり見ている。問いごとに探し直す：'+same.join('、'));if(none.length*2>use.length)console.log(`注意 「該当なし」が${none.length}個ある。いちばん不合格に近い所を、もう一度探す`);
console.log(`合格 ${ok.length}、直す ${ng.length}、迷い ${low.length}、不備 ${lack.length}（問い${use.length}個）`);console.log(lack.length?'意味の判定: 答えが足りない':ng.length?'意味の判定: 直す所がある':low.length?'意味の判定: 迷いが残っている':'意味の判定: 問題なし'+(tell.length?`（返事で伝えることが${tell.length}件）`:''));process.exitCode=lack.length||ng.length||low.length?1:0})();
