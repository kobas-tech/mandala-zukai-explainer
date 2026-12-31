// 見本（太陽系）。題材に合わせて中身をまるごと書き換える。
// これは「中心から近い順」に並べた例。標準の並べ方（中心の一つが、外へ行くほど具体的な姿で現れる）は references/michinori.md にある
const KONGOKAI={
  // 初めに見せる向き。'down'＝真ん中から外へ（向下門）：中央から始まり、下へ降りて時計回りに右下まで。'up'＝外から真ん中へ（向上門）：その逆
  // 見る人は、どちらの向きにも切り替えられる。cells、intro、desc、text はここで選んだ向きの順で書き、逆向きの文は back に書く
  order:'down',
  introTitle:'太陽から外へ',
  intro:['中央が太陽。下の水星から時計回りに、太陽に近い順に並ぶ。'],
  // 逆向きに巡るときの文。会と円の back も同じ。文がどちらの向きでも通じる会は back:true とする。事実、名前、日付は変えない
  back:{introTitle:'外から太陽へ',intro:['右下の海王星から逆の順にたどって、太陽に近づいていく。']},
  // 「巡る順」の一覧の上に出る、山形の説明。書かなければ「図の山形はこの順を示すもので、原因と結果を示すものではない。」と出る
  // wayNote:'図の山形は、中心から外へ向かう順を示す。',
  centerHead:'8つの惑星', itemHead:'衛星と探査機', cornerHead:'これから', sameHead:'同じ探査機は、ほかの曼荼羅にも',
  // 色を変えるとき（書かなければ標準の色）。名前は style.css の先頭にある
  // colors:{bg:'#2a1233',gold:'#e6bd62'},
  // 会をまたいで同じものを結ぶ鍵。[名前, 日付など]。円を押すと、同じ鍵の円がほかの会からも出てくる
  groups:{m10:['マリナー10号','1974年'],v2:['ボイジャー2号','1979〜1989年']},
  // かならず9つ。name は、ふだん使う言い方で。1行5字くらいまでで、長ければ | で2行にする。順は巡る順（order）のとおり。downなら1つめ、upなら9つめが中央になる
  cells:[
    {name:'太陽',desc:'太陽を中心に、まわりを8つの惑星が回る。',back:'ここまでにたどった8つの惑星は、この太陽を中心に回っている。',items:[
      {label:'水星',name:'水星',text:'いちばん小さい惑星。'},{label:'金星',name:'金星',text:'いちばん熱い惑星。'},{label:'地球',name:'地球',text:'表面に海がある惑星。'},{label:'火星',name:'火星',text:'赤く見える惑星。'},{label:'木星',name:'木星',text:'いちばん大きい惑星。'},{label:'土星',name:'土星',text:'大きな環をもつ惑星。'},{label:'天王星',name:'天王星',text:'横倒しで回る惑星。'},{label:'海王星',name:'海王星',text:'いちばん外側の惑星。'}]},
    {name:'水星',when:'太陽から1番目',desc:'太陽にいちばん近い。',back:true,items:[{key:'m10',label:'マリナー|10号',name:'マリナー10号の接近',text:'1974年に初めて近くを通り、表面を写した。'},{label:'ベピ|コロンボ',name:'ベピコロンボ',text:'日本と欧州が共同で送り出した探査機。2026年11月に水星を回る軌道へ入った。'}]},
    {name:'金星',when:'太陽から2番目',desc:'厚い二酸化炭素の大気に包まれている。',back:true,items:[{key:'m10',label:'マリナー|10号',name:'マリナー10号の接近',text:'1974年、金星の重力を使って水星へ向かった。'},{label:'あかつき',name:'あかつき',text:'2015年に金星を回る軌道へ入った日本の探査機。'}]},
    {name:'地球',when:'太陽から3番目',desc:'わたしたちの惑星。',back:true,items:[{label:'月',name:'月',text:'地球のただ一つの天然の衛星。'}]},
    {name:'火星',when:'太陽から4番目',desc:'酸化鉄で赤く見える。',back:true,items:[{label:'フォボス',name:'フォボス',text:'内側の衛星。'},{label:'ダイモス',name:'ダイモス',text:'外側の衛星。'}]},
    {name:'木星',when:'太陽から5番目',desc:'太陽系最大の惑星。',back:true,items:[{key:'v2',label:'ボイ|ジャー|2号',name:'ボイジャー2号の接近',text:'1979年に近くを通った。'},{label:'イオ',name:'イオ',text:'火山活動が続く衛星。'},{label:'エウロパ',name:'エウロパ',text:'氷の下に海があると考えられている。'},{label:'ガニメデ',name:'ガニメデ',text:'太陽系最大の衛星。'},{label:'カリスト',name:'カリスト',text:'クレーターに覆われた衛星。'}],corners:[{label:'エウロパ|クリッ|パー',name:'エウロパ・クリッパー',text:'エウロパを調べるNASAの探査機。2030年4月に木星に着く予定。'}]},
    {name:'土星',when:'太陽から6番目',desc:'氷と岩のかけらでできた環をもつ。',back:true,items:[{key:'v2',label:'ボイ|ジャー|2号',name:'ボイジャー2号の接近',text:'1981年に近くを通った。'},{label:'タイタン',name:'タイタン',text:'濃い大気をもつ衛星。'},{label:'エンケラドス',name:'エンケラドス',text:'水の氷の粒を噴き出す衛星。'}]},
    {name:'天王星',when:'太陽から7番目',desc:'自転軸が横倒しになっている。',back:true,items:[{key:'v2',label:'ボイ|ジャー|2号',name:'ボイジャー2号の接近',text:'1986年に近くを通った。'},{label:'チタニア',name:'チタニア',text:'天王星最大の衛星。'}]},
    {name:'海王星',when:'太陽から8番目',desc:'いちばん外側。',back:'8つの惑星のうち、いちばん外側。ここから太陽へ近づいていく。',items:[{key:'v2',label:'ボイ|ジャー|2号',name:'ボイジャー2号の接近',text:'1989年に近くを通った。'},{label:'トリトン',name:'トリトン',text:'海王星の自転と逆向きに回る衛星。'}]}],
  // いつも見せる注記。中心と並びの基準、円の見分け方だけを2〜3行で
  notes:['中央が太陽、まわりは太陽に近い順。','金の輪の円がその曼荼羅に属するもの、四隅の銀の輪の円がこれからのもの。'],
  // ここから下は、押すと開く「この図について・出典」に入る。more は細かい注記、sources は出典（use は何に使ったか）
  more:['衛星と探査機は一部だけを選んだ。'],
  sources:[
    {name:'NASA Science「Planets」',url:'https://science.nasa.gov/solar-system/planets/',use:'惑星の順と、水星、木星、海王星の説明'},
    {name:'NASA Science「Venus Facts」',url:'https://science.nasa.gov/venus/facts',use:'金星の大気と暑さ'},
    {name:'NASA Science「Earth Facts」',url:'https://science.nasa.gov/earth/facts',use:'地球の水と、月が一つだけであること'},
    {name:'NASA Science「Mars Facts」',url:'https://science.nasa.gov/mars/facts',use:'火星の赤い色と、2つの衛星の内と外'},
    {name:'NASA Science「Saturn Facts」',url:'https://science.nasa.gov/saturn/facts',use:'土星の環'},
    {name:'NASA Science「Uranus Facts」',url:'https://science.nasa.gov/uranus/facts',use:'天王星の傾き'},
    {name:'NASA Science「Moon Facts」',url:'https://science.nasa.gov/solar-system/moons/facts/',use:'イオ、エウロパ、ガニメデ、タイタン、トリトン'},
    {name:'NASA Science「Titania」',url:'https://science.nasa.gov/uranus/moons/titania',use:'チタニア'},
    {name:'NASA Science「Callisto」',url:'https://science.nasa.gov/jupiter/moons/callisto',use:'カリスト'},
    {name:'NASA「Solar System Moons」',url:'https://www.nasa.gov/sites/default/files/files/Solar_System_Moons_Lithograph.pdf',use:'エンケラドスの噴出'},
    {name:'NASA Science「Mariner 10」',url:'https://science.nasa.gov/mission/mariner-10',use:'マリナー10号の接近'},
    {name:'NASA Science「Voyager Fact Sheet」',url:'https://science.nasa.gov/mission/voyager/fact-sheet',use:'ボイジャー2号の接近の年'},
    {name:'DLR「BepiColombo arrives at Mercury」',url:'https://www.dlr.de/en/latest/news/2026/bepicolombo-arrives-at-mercury-next-the-two-orbiters-separate',use:'ベピコロンボの到着'},
    {name:'JAXA「日本の宇宙開発の歴史」',url:'https://www.jaxa.jp/about/history/pdf/Japanese_space_develop.pdf',use:'あかつきの軌道投入'},
    {name:'NASA Science「Europa Clipper」',url:'https://science.nasa.gov/mission/europa-clipper/mission-timeline',use:'エウロパ・クリッパーの到着の予定'},
    {name:'本間美術館「結縁灌頂に用いられた『両界曼荼羅図』」',url:'https://www.homma-museum.or.jp/2016/07/15/?post_type=column',use:'3×3の並びと巡る順'}]
};
