// 見本（太陽系）。題材に合わせて中身をまるごと書き換える。
const MANDALA={
  introTitle:'天体をタップしてみて',
  // 円の縁の色で見分ける分類
  groups:{sun:{label:'恒星',color:'#d9a02c'},rock:{label:'岩石惑星',color:'#d8391f'},giant:{label:'巨大惑星',color:'#1673a8'},moon:{label:'衛星',color:'#8d8a86'},small:{label:'小天体',color:'#8a5a34'},probe:{label:'日本の探査機',color:'#6a5acd'}},
  // 色を変えるとき（書かなければ標準の色）。名前は style.css の先頭にある。輪の色は fields:[[地,花びら,花びらの縁],…] で変える
  // colors:{bg:'#4a1215',gold:'#efc15a'},
  // 角度の区画。0が真上、時計回り。labelは円の外周に出る
  sectors:{in:{label:'地球の仲間',angle:0},gas:{label:'ガスの惑星',angle:110},ice:{label:'氷の惑星',angle:240}},
  // 輪の代わりに四角い囲みで並べるときは、sectors をやめて areas を書く（references/hirogari.md の「四角い囲み」）
  // 四隅の札（4字前後、|で改行）。中身のある隅だけ使う
  corners:{tr:'探査機',bl:'小天体'},
  nodes:[
    {id:'sun',name:'太陽',ring:0,group:'sun',big:1,desc:'太陽系の質量のほとんどを占める恒星。',facts:[['種類','G型主系列星']]},
    {id:'mercury',name:'水星',ring:1,sector:'in',group:'rock',desc:'太陽にいちばん近く、いちばん小さい惑星。'},
    {id:'venus',name:'金星',ring:1,sector:'in',group:'rock',desc:'厚い二酸化炭素の大気に包まれた、いちばん熱い惑星。'},
    {id:'earth',name:'地球',ring:1,sector:'in',group:'rock',big:1,desc:'表面に液体の水がある惑星。'},
    {id:'mars',name:'火星',ring:1,sector:'in',group:'rock',desc:'酸化鉄で赤く見える惑星。'},
    {id:'jupiter',name:'木星',ring:1,sector:'gas',group:'giant',big:1,desc:'太陽系最大の惑星。'},
    {id:'saturn',name:'土星',ring:1,sector:'gas',group:'giant',desc:'氷と岩のかけらでできた大きな環をもつ惑星。'},
    {id:'uranus',name:'天王星',ring:1,sector:'ice',group:'giant',desc:'自転軸が横倒しになった惑星。'},
    {id:'neptune',name:'海王星',ring:1,sector:'ice',group:'giant',desc:'いちばん外側の惑星。'},
    {id:'moon',name:'月',ring:2,sector:'in',group:'moon',desc:'地球のただ一つの天然の衛星。'},
    {id:'phobos',name:'フォボス',ring:2,sector:'in',group:'moon',desc:'火星の内側の衛星。'},
    {id:'io',name:'イオ',ring:2,sector:'gas',group:'moon',desc:'火山活動が続く木星の衛星。'},
    {id:'europa',name:'エウロパ',ring:2,sector:'gas',group:'moon',desc:'氷の下に海があると考えられている木星の衛星。'},
    {id:'ganymede',name:'ガニメデ',ring:2,sector:'gas',group:'moon',desc:'太陽系最大の衛星。'},
    {id:'titan',name:'タイタン',ring:2,sector:'gas',group:'moon',desc:'濃い大気をもつ土星の衛星。'},
    {id:'titania',name:'チタニア',ring:2,sector:'ice',group:'moon',desc:'天王星最大の衛星。'},
    // 同じものを2か所に置くときは、id を変えて key をそろえる。why に、その場所にある理由をかならず書く
    {id:'triton',name:'トリトン',ring:2,sector:'ice',group:'moon',key:'triton',why:'いまは海王星の衛星だから。',desc:'海王星の自転と逆向きに回る衛星。'},
    {id:'triton2',name:'トリトン',corner:'bl',group:'small',key:'triton',why:'もとはカイパーベルトの天体で、海王星の重力に捕らえられたと考えられているから。',desc:'海王星の自転と逆向きに回る衛星。'},
    {id:'ryugu',name:'リュウグウ',corner:'bl',group:'small',desc:'はやぶさ2が試料を持ち帰った小惑星。'},
    {id:'itokawa',name:'イトカワ',corner:'bl',group:'small',desc:'はやぶさが試料を持ち帰った小惑星。'},
    {id:'hayabusa',name:'はやぶさ',corner:'tr',group:'probe',desc:'小惑星から世界で初めて試料を持ち帰った探査機。'},
    {id:'hayabusa2',name:'はやぶさ2',label:'はや|ぶさ2',corner:'tr',group:'probe',desc:'リュウグウの試料を2020年に地球へ届けた探査機。'},
    {id:'kaguya',name:'かぐや',corner:'tr',group:'probe',desc:'月を周回して地形や重力を調べた探査機。'}],
  // links は「元:先 先 先」。元が複数なら「a b:c」。from/to を書くと親子のように向きのある呼び名になる
  relations:{
    orbit:{label:'まわりを公転する',from:'中心の天体',to:'まわる天体',color:'#ffe08a',links:['sun:mercury venus earth mars jupiter saturn uranus neptune','earth:moon','mars:phobos','jupiter:io europa ganymede','saturn:titan','uranus:titania','neptune:triton']},
    visit:{label:'探査した',from:'訪れた探査機',to:'行き先',color:'#bfe9ff',line:'dot',links:['hayabusa:itokawa','hayabusa2:ryugu','kaguya:moon']}},
  // 話の順に。1つずつ「次へ」で進める
  scenes:[
    {title:'岩石惑星',text:'内側の4つは岩石と金属でできている。',ids:['sun','mercury','venus','earth','mars']},
    {title:'巨大惑星',text:'外側の4つは大きく、たくさんの衛星をもつ。',ids:['sun','jupiter','saturn','uranus','neptune','io','europa','ganymede','titan','titania','triton']},
    {title:'試料を持ち帰る',text:'日本の探査機は、2つの小惑星から試料を持ち帰った。',ids:['hayabusa','itokawa','hayabusa2','ryugu']}],
  // いつも見せる注記。中心と並びの基準、どの方向に何の区画があるかを2〜3行で
  notes:['輪は、太陽を回るもの、そのまわりを回るものの順。大きさや距離の比率は表していない。','方向は、上が地球の仲間、右下がガスの惑星、左下が氷の惑星。'],
  // ここから下は、押すと開く「この図について・出典」に入る。more は細かい注記、sources は出典（use は何に使ったか）
  more:['衛星は一部だけを選んだ。','トリトンは、いまの姿ともとの姿の両方を見せるため、2か所に置いた。'],
  sources:[
    {name:'NASA Science「Sun Facts」',url:'https://science.nasa.gov/sun/facts',use:'太陽の種類と質量'},
    {name:'NASA Science「Planets」',url:'https://science.nasa.gov/solar-system/planets/',use:'惑星の順と、水星、木星、海王星の説明'},
    {name:'NASA Science「Venus Facts」',url:'https://science.nasa.gov/venus/facts',use:'金星の大気と暑さ'},
    {name:'NASA Science「Earth Facts」',url:'https://science.nasa.gov/earth/facts',use:'地球の水と、月が一つだけであること'},
    {name:'NASA Science「Mars Facts」',url:'https://science.nasa.gov/mars/facts',use:'火星の赤い色と、2つの衛星の内と外'},
    {name:'NASA Science「Saturn Facts」',url:'https://science.nasa.gov/saturn/facts',use:'土星の環'},
    {name:'NASA Science「Uranus Facts」',url:'https://science.nasa.gov/uranus/facts',use:'天王星の傾き'},
    {name:'NASA Science「Moon Facts」',url:'https://science.nasa.gov/solar-system/moons/facts/',use:'イオ、エウロパ、ガニメデ、タイタン、トリトン'},
    {name:'NASA Science「Titania」',url:'https://science.nasa.gov/uranus/moons/titania',use:'チタニア'},
    {name:'JAXA「はやぶさ」',url:'https://www.jaxa.jp/projects/pr/model/files/p_hayabusa_2022.pdf',use:'イトカワの試料と、世界で初めてであること'},
    {name:'JAXA「日本の宇宙開発の歴史」',url:'https://www.jaxa.jp/about/history/pdf/Japanese_space_develop.pdf',use:'はやぶさ2とリュウグウ'},
    {name:'JAXA「かぐや」',url:'https://www.jaxa.jp/projects/pr/model/files/p_kaguya_2022.pdf',use:'かぐやが調べたもの'},
    {name:'NASA Science「Triton」',url:'https://science.nasa.gov/neptune/moons/triton',use:'トリトンの軌道の向きと、捕らえられた天体だという説明'}]
};
