// mandala-zukai-explainer | Copyright (c) 2026 KOBAS | MIT License https://opensource.org/license/mit
// 図の意味の判定。答えるのは図を作ったAI（か、別のAI、人）で、このファイルは、見る所を図から抜き出し、答えの抜けと、根拠のない答えを見つける。外とは通信しない。
//
// 1. node scripts/judge.js 図のフォルダ          問いと見る所を並べた「判定シート」（.md）と、答えを書くファイル（.json）を作る
// 2. 判定シートを読み、答えのファイルを埋める
// 3. node scripts/judge.js 図のフォルダ --check   答えを確かめ、直す所、迷った所、返事で伝えることを出す。直す所か抜けがあれば終了コード1
// 図を直したら 1 からやり直す。見る所が変わっていない問いの答えは残り、変わった問いだけが空になる。--out フォルダ で置き場所を変えられる（書かなければ、OSの一時フォルダの mandala-check）
'use strict';
// ---- 問い。ok は合格、note は合格だが根拠を書いた所の引用が要るもの、tell は合格だが返事で伝えるもの、ng は直すもの。low は迷ったときの行き先 ----
const ASK='相手に聞く',LOOK='調べ直す',FIX='直す側に倒す';
const QS=[
{id:'A-center',t:'中央は、広がりと道のりのどちらから見ても同じものを指すか',o:{same:['ok','どちらの見方でも同じものが真ん中に来る（名前は違ってよい）'],given:['ok','依頼した人が中央を指定した'],differ:['ng','もう一方の見方では、別のものが真ん中に来る']},fix:'2枚とも中央から見直す。前提の情報が足りない可能性がある',low:ASK},
{id:'A-unit',t:'円は、設計の「情報単位」にそろっているか',o:{one:['ok','全部が同じ種類'],marked:['note','別の種類もあるが、見出し、縁の色、注記で、別の種類だとわかる'],mixed:['ng','種類の違うものが、同じ扱いで混ざっている']},fix:'単位の違う円を、場面の名前か説明文、もう一方の図へ移す。残すなら見出しか縁の色で分ける',low:FIX},
{id:'A-rings',k:'w',t:'輪（囲み）は、設計の「外へ行くほど」の一言で、いちばん外まで説明できるか。よく知られた名簿や分類を輪にした所は、その名簿の中心が、図の中央と同じか',o:{through:['ok','いちばん外まで通る'],noted:['note','外れる所があり、理由を注記か説明文に書いてある'],breaks:['ng','途中で基準が変わるか、中央の違う名簿がそのまま輪になっている']},fix:'通る基準を選び直すか、外れたものを移すか、理由を more に書く',low:ASK},
{id:'A-path',k:'x',t:'9つの会は、設計の「外へ行くほど」の一言で、中央から端まで説明できるか（順番どおりに並べるよう頼まれた図では、その順になっているか）',o:{through:['ok','端まで通る'],noted:['note','外れる会があり、理由を注記か説明文に書いてある'],breaks:['ng','途中で基準が変わる会がある']},fix:'会の順か切り方を見直す。会を埋めるために足したものがあれば外す',low:ASK},
{id:'A-sectors',k:'w',t:'区画の中身は名前に合っているか。向かいや隣にあることを、理由なしに意味があるように書いていないか',o:{fits:['ok','中身が合い、余計な意味を書いていない'],noted:['note','外れる円か、向かいや隣に置いた理由があり、書いてある'],off:['ng','名前に合わない円があるか、理由のない意味を書いている']},fix:'円を移すか、区画の名前を直すか、根拠のない意味づけを削る',low:FIX},
{id:'A-lines',k:'w',t:'関係の線は、種類の名前と向きのとおりに、出典で裏づけられるか',o:{sourced:['ok','出典で確かめた'],told:['tell','確かめていない線があり、返事で伝える'],wrong:['ng','出典にない線、向きが逆の線、種類の違う線がある']},fix:'線を外すか、向きか種類を直す',low:LOOK},
{id:'A-cause',t:'「原因になった」「生んだ」「続いて現れただけ」を書き分けているか。並べただけのものを、因果のように書いていないか',o:{apart:['ok','書き分けている'],blurred:['ng','根拠のない因果か、生んだのか続いただけなのかわからない文がある']},fix:'事実どおりの言い方に直す（「続いて」「同じころ」など）',low:LOOK},
{id:'A-theory',t:'説や言い伝えと、事実が、説明文を読むだけで区別できるか',o:{none:['ok','説が分かれるものは入っていない'],inline:['ok','説明文の中で「〜とする説がある」のように書いてある'],hidden:['ng','説を事実のように書いているか、畳んだ欄にしか断りがない']},fix:'説明文の中に書き足す',low:LOOK},
{id:'A-meaning',t:'色、方角、配置の説明に、金胎不二のほかの宗教的な解釈や、根拠のない意味を足していないか。「胎蔵」「金剛界」をモードの名前に使っていないか（題材そのものの事実は除く）',o:{clean:['ok','足していない'],added:['ng','足しているか、モードの名前に使っている']},fix:'その文を削る。モードは「広がりの曼荼羅」「道のりの曼荼羅」と書く',low:FIX},
{id:'A-notes',t:'いつも見える注記（notes）だけで、中央と、外へ行く（順に巡る）と何が変わるかがわかり、図の実際とも合っているか',o:{enough:['ok','どちらもわかり、図と合う'],lacking:['ng','足りないか、図と食い違う']},fix:'足りないものを notes に足すか、図に合わせて直す。円の見分け方に、縁の色の見出し（名前の一覧に出る）だけではわからないものがあれば、それも書く',low:FIX},
{id:'A-tidy',t:'形をそろえるために、題材を削ったり、埋めたり、題材の外のものを足したりしていないか',o:{as_is:['ok','題材どおり'],noted:['note','省いたか、まとめたものがあり、何をどうしたかを書いてある'],forced:['ng','形のために削ったか、埋めたか、断りなく省いている（2枚あれば、省いた図のほうに断りが要る）']},fix:'題材どおりに戻すか、省いたものと理由を more に書く。円の少ない所は、少ないままでよい',low:FIX},
{id:'A-sources',t:'説明文の事実は、出典の欄の資料で確かめたか',o:{covered:['ok','資料で確かめた'],told:['tell','知識だけで書いた所があり、返事で伝える'],gap:['ng','出典と違う事実か、裏づけがあるように見せた所がある']},fix:'出典を足すか、文を直す',low:LOOK},
{id:'A-pair',k:'2',t:'2枚は、同じものについて食い違わないことを言い、両方にあるものが結ばれているか。片方だけ直したなごりが残っていないか',o:{agree:['ok','食い違いがなく、結ばれている'],conflict:['ng','事実が食い違うか、同じものが結ばれていない']},fix:'事実は出典に合わせて両方を直し、結べていない円には ids を書く',low:LOOK}];
const SEK={view:'視座（どこから、いつの時点で見るか。2枚なら両方）',unit:'情報単位（1つの円になるものの種類。2枚なら両方）',center:'中央（真ん中に置く1つ）',out:'外へ行くほど（何が変わるか。2枚なら両方）',way:'方角（上下左右を何で分けたか。分けていなければ「なし」）'};
const SURE=['高','中','低'];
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
const pairs=()=>{const f=s=>sq(s),o=[],solo=[];X.cells.forEach(c=>its(c).forEach(d=>{const l=d.ids?d.ids.split(' ').map(i=>N[i]).filter(Boolean):C.nodes.filter(n=>f(n.name)===f(d.name)||f(n.label)===f(d.name)).slice(0,1);l.length?o.push(`${nm(d.name)}／広がり：${l.map(n=>n.desc).join(' ')}／道のり（${nm(c.name)}）：${d.text}`):solo.push(nm(d.name))}));return li(o)+'\n道のりにだけある\n'+li([...new Set(solo)])};
const MAT={'A-center':()=>li([C&&`広がりの中央：${nm(mid?.name)}。${mid?.desc||''}`,X&&`道のりの中央：${nm(ce?.name)}。${ce?.desc||''}`,...hit(/中央|中心|真ん中/).filter(s=>/^(notes|more|初め)/.test(s))].filter(Boolean)),'A-unit':kinds,'A-rings':rings,'A-path':()=>li(seq.map((c,i)=>`${i?`中央から${i}番目`:'中央'}「${nm(c.name)}」${c.when?`（${c.when}）`:''}：${c.desc}`))+`\n初めに巡る向き：${up?'外から真ん中へ':'真ん中から外へ'}`,'A-sectors':sects,'A-lines':lines,
'A-cause':()=>li(hit(/ため|ので|だから|せいで|によって|により|おかげ|きっかけ|原因|結果|影響|生ん|生む|生まれ|生じ|成っ|もとに/).slice(0,70)),
'A-theory':()=>'断りのある文\n'+li(hit(/説|とされ|とみ|考えられ|伝え|言われ|いわれ|かもしれ|確認でき|確かめられ|不明|わかっていない/))+'\n断りなしで、年、数、最初、唯一などを言い切った文\n'+li(hit(/[0-9０-９〇一二三四五六七八九十百千]+(年|世紀)|最初|初めて|唯一|最古|最大|最も|いちばん/).filter(s=>!/説|とされ|考えられ|伝え/.test(s)).slice(0,40)),
'A-meaning':()=>li([...new Set([...hit(/仏|悟|曼荼羅|胎蔵|金剛|密教|聖|霊|象徴|意味|宿|陰陽|五行|吉|凶|鬼門|色は|色を|縁起/),...notes.map(t=>'notes：'+t)])]),
'A-notes':()=>'注記（notes）\n'+li(notes)+(C?'\n縁の色の分類\n'+li(Object.values(C.groups||{}).map(g=>g.label))+'\n図の実際\n'+rings():'')+(X?'\n会の並び（中央から）\n'+li(seq.map(c=>nm(c.name))):''),
'A-tidy':()=>[['広がりの補足（more）',C?.more],['道のりの補足（more）',X?.more],['2枚のページの補足（more）',Y?.more]].filter(([,l])=>l).map(([t,l])=>t+'\n'+li(l)).join('\n')+'\n円の数\n'+li([...(C?[`広がり ${C.nodes.length}個（${(C.areas?.length?'囲み':'輪')}ごと：${Object.entries(C.nodes.reduce((g,d)=>{const k=d.corner||d.gate?'四隅と門':d.area!=null?'囲み'+(+String(d.area)[0]+1):d.ring||0;g[k]=(g[k]||0)+1;return g},{})).map(e=>e.join('＝')).join('、')}）`]:[]),...(X?[`道のり：${seq.map(c=>nm(c.name)+' '+its(c).length).join('、')}`]:[])]),
'A-sources':()=>'出典（sources）\n'+li(src.map(s=>`${s.name}：${s.use||'（何に使ったか書いていない）'}`))+'\n事実の文の例（全部の説明文を、図のデータで見る）\n'+li(T.filter(t=>/^(広がり「|道のり)/.test(t[0])).filter((t,i,l)=>i%Math.ceil(l.length/12)===0).map(t=>t.join('：'))),'A-pair':pairs};
const use=QS.filter(q=>!q.k||q.k==='w'&&C||q.k==='x'&&X||q.k==='2'&&C&&X),h=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,12),mat=Object.fromEntries(use.map(q=>[q.id,MAT[q.id]()]));
// 出典の問いは全部の説明文で決まるので、どの文が変わっても答え直す
const key=q=>h(q.t+mat[q.id]+(q.id==='A-sources'?JSON.stringify(T):'')),base=path.join(od,path.basename(dir)+'-hantei');
const old=(()=>{try{return JSON.parse(fs.readFileSync(base+'.json','utf8'))}catch(e){if(fs.existsSync(base+'.json')){console.log('NG 答えのファイルを読めない（JSONの書きまちがい）：'+e.message+'\n'+base+'.json');process.exit(1)}return null}})();
if(!ck){
fs.mkdirSync(od,{recursive:true});const A={sekkei:Object.fromEntries(Object.keys(SEK).map(k=>[k,old?.sekkei?.[k]||''])),answers:{}};let kept=0;use.forEach(q=>{const o=old?.answers?.[q.id];A.answers[q.id]=o&&o.key===key(q)?(o.a&&kept++,o):{a:'',sure:'',at:[],why:'',key:key(q)}});fs.writeFileSync(base+'.json',JSON.stringify(A,null,1));
fs.writeFileSync(base+'.md',`# 判定シート：${path.basename(dir)}

答えは ${path.basename(base)}.json に書く。**このシートと図のデータだけを見て答える。** 作ったときの考えや、うまくいったつもりは持ち込まない。

## 先に：設計の5行（sekkei）

図を見る前に決めた設計を、1行ずつ書く。下の問いは、この5行と図を比べて答える。一言で書けない行は、まだ決まっていない。

${Object.entries(SEK).map(([k,t])=>`- \`${k}\`：${t}${A.sekkei[k]?`　いま：${A.sekkei[k]}`:''}`).join('\n')}

## 答え方

- \`at\`：合格の証拠ではなく、**いちばん不合格に近い所**を探し、図の文か名前をそのまま1つ以上写す。写した言葉が図にないと、答えは受け付けられない
- \`why\`：その所を見て、なぜその答えにしたかを1文で書く
- \`a\`：選択肢から1つ。「引用が要る」ものは、断りが書いてある文を \`at\` に入れる
- \`sure\`：高、中、低。低にした問いは、問いごとの「迷ったら」へ回る。自分で付ける目安で、当たる割合ではない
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
const lack=[],ng=[],low=[],tell=[],ok=[],seen={};
Object.entries(SEK).forEach(([k,t])=>{if(!String(old.sekkei?.[k]||'').trim())lack.push(`設計の5行の「${t.split('（')[0]}」（${k}）が空`)});
use.forEach(q=>{const r=old.answers?.[q.id];if(!r||!r.a)return lack.push(q.id+' に答えがない');if(r.key!==key(q))return lack.push(q.id+' は、答えたあとに図が変わった。シートを作り直して答え直す');const o=q.o[r.a];if(!o)return lack.push(`${q.id} の答え「${r.a}」は選択肢にない（${Object.keys(q.o).join('、')}）`);if(!SURE.includes(r.sure))lack.push(`${q.id} の sure は 高、中、低 のどれか`);if(String(r.why||'').trim().length<8)lack.push(q.id+' の why（そう答えた理由）がない');
const at=[r.at].flat().map(s=>String(s||'')).filter(s=>s.trim());if(!at.length)lack.push(q.id+' の at（見た所）がない');at.forEach(s=>{const t=sq(s);if(t.length<2||!all.some(x=>x.includes(t)))lack.push(`${q.id} の at「${s}」が図にない。図の言葉をそのまま写す`);(seen[t]??=new Set()).add(q.id)});
if(o[0]==='note'&&!at.some(s=>sq(s).length>3&&noted.some(x=>x.includes(sq(s)))))lack.push(`${q.id} を「${r.a}」にするなら、断りが書いてある文を at に写す`);
if(o[0]==='ng')ng.push(`${q.id}：${r.why}（${at.join('／')}）→ ${q.fix}`);else if(r.sure==='低')low.push(`${q.id}：${r.why} → ${q.low}`);else{if(o[0]==='tell')tell.push(`${q.id}：${r.why}`);ok.push(q.id)}});
const same=Object.entries(seen).filter(([,s])=>s.size>3).map(([t,s])=>`「${t}」（${[...s].join('、')}）`);
lack.forEach(m=>console.log('答えの不備',m));ng.forEach(m=>console.log('NG',m));low.forEach(m=>console.log('迷い',m));tell.forEach(m=>console.log('返事で伝える',m));if(same.length)console.log('注意 同じ所ばかり見ている。問いごとに探し直す：'+same.join('、'));
console.log(`合格 ${ok.length}、直す ${ng.length}、迷い ${low.length}、不備 ${lack.length}（問い${use.length}個）`);console.log(lack.length?'意味の判定: 答えが足りない':ng.length?'意味の判定: 直す所がある':low.length?'意味の判定: 迷いを片付ければ出せる':'意味の判定: 問題なし');process.exitCode=lack.length||ng.length?1:0})();
