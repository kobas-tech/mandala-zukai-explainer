// 古事記の上つ巻（かみつまき）を広がりの曼荼羅にしたもの。
// 出典 A: ウィキブックス 古事記/上巻 https://ja.wikibooks.org/wiki/古事記/上卷 （訓読文。2026-12-29に説明、線、場面を全部突き合わせた）
// 出典 B: 國學院大學 古事記学センター https://kojiki.kokugakuin.ac.jp/ （天地初発〜天孫降臨。宗像三宮と日本書紀の違いは、うけひの補注）
const MANDALA={
  introTitle:'神をタップしてみて',
  intro:'中央の天之御中主神から見始めて、外へたどる。押した神と関わりのある神だけが残り、線でつながる。上のボタンを順に押すと、物語の順に見られる。',
  // 色の値は、全部「和色大辞典」（https://www.colordic.org/w）のもの。行の右は、並び順どおりの和名
  colors:{
    bg:'#203744', deep:'#0f2350', ink:'#fbfaf5', soft:'#ddbb99', gold:'#efcd9a', moon:'#fbfaf5', sumi:'#281a14', // 褐返、濃藍、生成り色、白茶、香色、生成り色、鉄黒
    edge:'#5c9291', focus:'#fffffc', act:'#7ebea5', actOn:'#d6e9ca', actInk:'#281a14', // 錆浅葱、胡粉色、青磁色、白緑、鉄黒
    square:'#96514d', paper:'#e9e4d4', band1:'#3a5b52', band2:'#c39143', rim:'#203744', flower:'#f5b1aa', // 小豆色、灰白色、虫襖、黄土色、褐返、珊瑚色
    line:'#e9e4d4', twin:'#f4dda5', sketch:'#f4dda5', // 灰白色、砥粉色、砥粉色
  },
  fields:[ // 内の輪から順に、[地, 花びら, 花びらの縁]
    ['#8f2e14','#9e3d3f','#f5b1aa'], // 弁柄色、蘇芳、珊瑚色
    ['#3a5b52','#3b7960','#7ebea5'], // 虫襖、木賊色、青磁色
    ['#1c305c','#1e50a2','#89c3eb'], // 留紺、瑠璃色、勿忘草色
    ['#594255','#745399','#a89dac'], // 滅紫、江戸紫、薄色
  ],
  // 縁：櫨染、素鼠、蘇芳、琥珀色、縹色、緑青色、菫色。関係の線：砥粉色、鴇色、若苗色、水色
  groups:{
    hajime:{label:'別天つ神',color:'#d9a62e'},nana:{label:'神世七代',color:'#9fa0a0'},
    ama:{label:'天照と天孫',color:'#9e3d3f'},taka:{label:'高天原の神々',color:'#bf783a'},
    yama:{label:'山と海の神',color:'#2792c3'},shizen:{label:'火・風・食べ物の神',color:'#47885e'},
    izumo:{label:'須佐之男と出雲',color:'#7058a3'}},
  sectors:{ama:{label:'天孫',angle:0},umi:{label:'山と海',angle:62},shizen:{label:'火・風・食べ物',angle:112},izumo:{label:'出雲',angle:180},taka:{label:'高天原',angle:284}},
  nodes:[
    {id:'minaka',name:'天之御中主神',sub:'あめのみなかぬし',label:'天之|御中主',ring:0,group:'hajime',big:1,desc:'天地がはじめて開けたとき、高天原に最初に成った神。高御産巣日神、神産巣日神と合わせて造化の三神と呼ばれる。身を隠し、上つ巻の物語にはこのあと出てこない。',facts:[['成った順','1番目']]},
    // 1と中心：造化の三神
    {id:'takami',name:'高御産巣日神',sub:'たかみむすひ',label:'高御産|巣日',ring:1,angle:0,group:'hajime',desc:'2番目に成った、造化の三神の一柱。別名は高木神。天照大御神と並んで、国譲りと天孫降臨を指図する。',facts:[['成った順','2番目']]},
    {id:'kami',name:'神産巣日神',sub:'かむむすひ',label:'神産|巣日',ring:1,angle:180,group:'hajime',desc:'3番目に成った、造化の三神の一柱。兄弟の八十神に殺された大国主神を生き返らせるため、二柱の貝の女神を遣わした。少名毘古那神の親でもある。',facts:[['成った順','3番目']]},
    // 2：別天つ神のあとの二柱と、神世七代。右上から時計回りに成った順
    {id:'umashi',name:'宇摩志阿斯訶備比古遅神',sub:'うましあしかびひこぢ',label:'宇摩志',ring:2,angle:75,group:'hajime',desc:'国がまだ若く、浮いた脂のように漂っていたとき、葦の芽のように萌え上がるものから成った神。古事記は先の三柱で一度区切り、この神と天之常立神を「二柱」とまとめる。',facts:[['成った順','4番目']]},
    {id:'toko',name:'天之常立神',sub:'あめのとこたち',label:'天之|常立',ring:2,angle:125,group:'hajime',desc:'別天つ神五柱の最後に成った神。ここまでの五柱はみな独り神で、身を隠したと書かれている。',facts:[['成った順','5番目']]},
    {id:'kunitoko',name:'国之常立神',sub:'くにのとこたち',label:'国之|常立',ring:2,angle:180,group:'nana',desc:'神世七代の第一代。独り神で、身を隠した。'},
    {id:'toyokumo',name:'豊雲野神',sub:'とよくもの',label:'豊雲野',ring:2,angle:235,group:'nana',desc:'神世七代の第二代。ここまでが独り神で、第三代からは男女の対になる。'},
    {id:'nagi',name:'伊邪那岐神',sub:'いざなき',label:'伊邪|那岐',ring:2,angle:-20,group:'nana',big:1,desc:'神世七代の最後の代の男神。伊邪那美神と国や神を生み、妻を追った黄泉国から逃げ帰る。禊をすると、最後に三貴子が成った。'},
    {id:'nami',name:'伊邪那美神',sub:'いざなみ',label:'伊邪|那美',ring:2,angle:20,group:'nana',big:1,desc:'神世七代の最後の代の女神。火の神を生んで亡くなり、黄泉国で黄泉津大神と呼ばれるようになった。'},
    // 3：神生みと禊。大山津見から大宜都比売までは、伊邪那美との間を空けるため、並び順はそのままで2度ほど右へずらした
    {id:'ama',name:'天照大御神',sub:'あまてらすおほみかみ',label:'天照',ring:3,sector:'ama',group:'ama',big:1,desc:'伊邪那岐神が左の目を洗ったときに成った神。高天原を治めるよう命じられ、のちに孫を地上へ送り出す。'},
    {id:'tsuki',name:'月読命',sub:'つくよみ',label:'月読',ring:3,angle:-32,group:'ama',desc:'右の目を洗ったときに成り、夜の食国を治めるよう命じられた。上つ巻に、その後の話は出てこない。'},
    {id:'susa',name:'建速須佐之男命',sub:'たけはやすさのを',label:'須佐|之男',ring:3,sector:'izumo',group:'izumo',big:1,desc:'鼻を洗ったときに成った神。海原を治めず泣き続けて追われ、天の石屋の騒ぎのあと、出雲で大蛇を退治した。'},
    {id:'oyama',name:'大山津見神',sub:'おほやまつみ',label:'大山|津見',ring:3,sector:'umi',angle:29.5,group:'yama',big:1,desc:'山の神。娘の木花之佐久夜毘売は天孫と結ばれ、孫の櫛名田比売は須佐之男命と結ばれる。'},
    {id:'owata',name:'大綿津見神',sub:'おほわたつみ',label:'大綿|津見',ring:3,sector:'umi',angle:49.8,group:'yama',big:1,desc:'海の神。海の宮に火遠理命を迎え、潮を満ち引きさせる二つの珠を授けた。',facts:[['同じ神とみた所','海の宮の段では「綿津見の大神」と書かれている']]},
    {id:'kagu',name:'火之迦具土神',sub:'ひのかぐつち',label:'火之迦|具土',ring:3,sector:'shizen',angle:104,group:'shizen',desc:'火の神。生まれるときに母を焼き、父に斬られた。剣についた血からも神々が成った。'},
    {id:'shina',name:'志那都比古神',sub:'しなつひこ',label:'志那都|比古',ring:3,sector:'shizen',angle:121.6,group:'shizen',desc:'二神が生んだ風の神。'},
    {id:'oge',name:'大宜都比売神',sub:'おほげつひめ',label:'大宜都|比売',ring:3,sector:'shizen',angle:139.2,group:'shizen',desc:'須佐之男命に食べ物を出してもてなしたが、汚いと思われて殺された。その体から蚕、稲、粟、小豆、麦、大豆が生じた。'},
    {id:'sumi',name:'住吉三神',sub:'すみよしさんしん',label:'住吉|三神',ring:3,sector:'umi',angle:68.8,group:'yama',desc:'禊のとき、水の底、中、表で成った底筒之男命、中筒之男命、上筒之男命。「墨江の三前の大神」と書かれている。'},
    {id:'wata3',name:'綿津見三神',sub:'わたつみさんしん',label:'綿津見|三神',ring:3,sector:'umi',angle:86.4,group:'yama',desc:'住吉三神と交互に、水の底、中、表で成った三柱。阿曇連の祖神と書かれている。'},
    {id:'fune',name:'鳥之石楠船神',sub:'とりのいはくすふね',label:'鳥之石|楠船',ring:3,sector:'taka',group:'taka',desc:'二神が生んだ船の神。別名は天鳥船で、国譲りの交渉に向かう建御雷神に付き添った。'},
    // 4：うけひ・天の石屋・大蛇退治
    {id:'hohi',name:'天之菩卑能命',sub:'あめのほひ',label:'天之|菩卑',ring:4,sector:'ama',group:'ama',desc:'うけひで成った二番目の男神。国譲りの最初の使者だが、大国主神に媚びて三年たっても報告しなかった。子の建比良鳥命は出雲国造らの祖とされる。'},
    {id:'oshiho',name:'天之忍穂耳命',sub:'あめのおしほみみ',label:'天之忍|穂耳',ring:4,sector:'ama',group:'ama',desc:'うけひで、天照大御神の珠から最初に成った男神。地上へ降りる役目を、生まれた子に譲った。'},
    {id:'yoro',name:'万幡豊秋津師比売命',sub:'よろづはたとよあきづしひめ',label:'万幡豊|秋津師',ring:4,sector:'ama',group:'ama',desc:'高木神（高御産巣日神）の娘。天之忍穂耳命と結ばれ、天火明命と邇邇芸命を生んだ。'},
    {id:'toyouke',name:'豊宇気毘売神',sub:'とようけびめ',label:'豊宇気|毘売',ring:4,sector:'shizen',group:'shizen',desc:'伊邪那美神が病に伏したときに成った和久産巣日神の子。天孫降臨の段には、外宮の度相に坐す登由宇気神の名が出てくる。',facts:[['図にいない親','和久産巣日神']]},
    {id:'takiri',name:'多紀理毘売命',sub:'たきりびめ',label:'多紀理|毘売',ring:4,sector:'izumo',group:'izumo',desc:'うけひで、須佐之男命の剣から成った三女神の一柱。胸形の奥津宮に坐すと書かれ、大国主神の妻にもなる。'},
    {id:'ichiki',name:'市寸島比売命',sub:'いちきしまひめ',label:'市寸島|比売',ring:4,sector:'izumo',group:'izumo',desc:'三女神の一柱。古事記では胸形の中津宮に坐す。三つの宮と神の組み合わせは、日本書紀と合わない。'},
    {id:'takitsu',name:'多岐都比売命',sub:'たきつひめ',label:'多岐都|比売',ring:4,sector:'izumo',group:'izumo',desc:'三女神の一柱。古事記では胸形の辺津宮に坐す。'},
    {id:'kushi',name:'櫛名田比売',sub:'くしなだひめ',label:'櫛名田|比売',ring:4,sector:'izumo',group:'izumo',desc:'足名椎と手名椎の娘。大蛇に食べられるはずだったところを、櫛に変えられて須佐之男命の髪に挿され、のちに結ばれた。',facts:[['図にいない親','足名椎（大山津見神の子と名乗る）、手名椎']]},
    {id:'uka',name:'宇迦之御魂神',sub:'うかのみたま',label:'宇迦之|御魂',ring:4,sector:'izumo',group:'izumo',desc:'須佐之男命と、大山津見神の娘の神大市比売との子。大年神の次に生まれた。',facts:[['図にいない親','神大市比売']]},
    {id:'take',name:'建御雷之男神',sub:'たけみかづち',label:'建御雷',ring:4,sector:'taka',group:'taka',big:1,desc:'火之迦具土神を斬った剣の、つけ根についた血から成った神。伊耶佐の小浜に降りて、国譲りをまとめた。',facts:[['ほかの記述','国譲りの段では、天之尾羽張神が「僕が子」と呼んでいる']]},
    {id:'tamanoya',name:'玉祖命',sub:'たまのおや',label:'玉祖',ring:4,sector:'taka',group:'taka',desc:'天の石屋の前で榊に掛ける、勾玉の飾りを作った。天孫に従った五伴緒の一柱。'},
    {id:'ishikori',name:'伊斯許理度売命',sub:'いしこりどめ',label:'伊斯許|理度売',ring:4,sector:'taka',group:'taka',desc:'天の石屋の前で榊に掛ける鏡を作った。五伴緒の一柱。'},
    {id:'koyane',name:'天児屋命',sub:'あめのこやね',label:'天児屋',ring:4,sector:'taka',group:'taka',desc:'天の石屋の前で祝詞を唱えた。五伴緒の一柱。'},
    {id:'futo',name:'布刀玉命',sub:'ふとだま',label:'布刀玉',ring:4,sector:'taka',group:'taka',desc:'天の石屋の前で御幣を捧げ持った。五伴緒の一柱。'},
    {id:'uzume',name:'天宇受売命',sub:'あめのうずめ',label:'天宇|受売',ring:4,sector:'taka',group:'taka',desc:'天の石屋の前で、伏せた桶を踏み鳴らして神がかりし、神々を笑わせた。天孫降臨では、道に立つ猿田毘古神に名を問う。五伴緒の一柱。'},
    {id:'tajikara',name:'天手力男神',sub:'あめのたぢからを',label:'天手|力男',ring:4,sector:'taka',group:'taka',desc:'天の石屋の戸のわきに隠れて立ち、天照大御神の手を取って引き出した。天孫降臨にも添えられた。'},
    {id:'omoi',name:'思金神',sub:'おもひかね',label:'思金',ring:4,sector:'taka',group:'taka',desc:'高御産巣日神の子。天の石屋の前の策を考え、国譲りでは使者をすすめた。天孫降臨にも添えられ、政を受け持つよう命じられた。'},
    // 5：大国主・国譲り・天孫降臨
    {id:'hoakari',name:'天火明命',sub:'あめのほあかり',label:'天火明',ring:5,sector:'ama',group:'ama',desc:'天之忍穂耳命と万幡豊秋津師比売命の最初の子。邇邇芸命の兄にあたる。'},
    {id:'ninigi',name:'日子番能邇邇芸命',sub:'ひこほのににぎ',label:'邇邇芸',ring:5,sector:'ama',group:'ama',big:1,desc:'天照大御神の孫。勾玉、鏡、草薙の剣を授けられ、五伴緒を連れて地上へ降りた。'},
    {id:'sakuya',name:'木花之佐久夜毘売',sub:'このはなのさくやびめ',label:'木花之|佐久夜',ring:5,sector:'umi',group:'yama',desc:'大山津見神の娘。邇邇芸命と結ばれて一夜で身ごもる。疑われたため、産屋に火をつけて三柱を生んだ。'},
    {id:'iwa',name:'石長比売',sub:'いはながひめ',label:'石長|比売',ring:5,sector:'umi',group:'yama',desc:'妹と一緒に送られたが、返された。そのため天つ神の御子の命は、木の花のようにはかないものになったと語られる。'},
    {id:'saruta',name:'猿田毘古神',sub:'さるたびこ',label:'猿田|毘古',ring:5,sector:'taka',group:'taka',desc:'国つ神。天孫が降りると聞き、先に立って仕えるために道で待っていた。のちに阿耶訶で漁をしていて、貝に手をはさまれて溺れた。'},
    {id:'waka',name:'天若日子',sub:'あめのわかひこ',label:'天若|日子',ring:5,sector:'taka',group:'taka',desc:'国譲りの使者。下光比売と結婚して八年戻らず、自分の射た矢を高木神に返されて死んだ。'},
    {id:'sukuna',name:'少名毘古那神',sub:'すくなびこな',label:'少名毘|古那',ring:5,sector:'izumo',group:'izumo',desc:'神産巣日神の子。天之羅摩船（ガガイモの舟）で海から来て、大国主神と国を作り固めた。そのあと常世国へ渡った。'},
    {id:'suseri',name:'須勢理毘売命',sub:'すせりびめ',label:'須勢理|毘売',ring:5,sector:'izumo',group:'izumo',desc:'須佐之男命の娘で、大国主神の正妻。蛇や蜂の室を切り抜ける布を渡して、夫を助けた。'},
    {id:'okuni',name:'大国主神',sub:'おほくにぬし',label:'大国主',ring:5,sector:'izumo',group:'izumo',big:1,desc:'須佐之男命から数えて六代あとの子孫。大穴牟遅神、八千矛神などの名をもつ。国を作り、立派な宮に住むことを条件に天つ神へ譲った。',facts:[['間の代','八島士奴美神から天之冬衣神までの五代は図にいない']]},
    {id:'yakami',name:'八上比売',sub:'やがみひめ',label:'八上|比売',ring:5,sector:'izumo',group:'izumo',desc:'稲羽の姫。大国主神との子を生むが、正妻の須勢理毘売命をおそれ、子を木の俣にはさんで帰った。'},
    {id:'nuna',name:'沼河比売',sub:'ぬなかはひめ',label:'沼河|比売',ring:5,sector:'izumo',group:'izumo',desc:'高志国の姫。訪ねてきた八千矛神（大国主神）と戸をはさんで歌を交わし、次の夜に結ばれた。'},
    // 6：その子の代
    {id:'hoderi',name:'火照命',sub:'ほでり',label:'火照',ring:6,sector:'ama',group:'ama',desc:'海の獲物をとる海佐知毘古（海幸彦）。燃える産屋で最初に生まれた子。隼人の阿多君の祖とされる。'},
    {id:'hoori',name:'火遠理命',sub:'ほをり',label:'火遠理',ring:6,sector:'ama',group:'ama',big:1,desc:'山の獲物をとる山佐知毘古（山幸彦）。三番目に生まれた子で、別名は天津日高日子穂穂出見命。なくした兄の釣り針を探して、海の宮へ行った。'},
    {id:'hosuseri',name:'火須勢理命',sub:'ほすせり',label:'火須|勢理',ring:6,sector:'ama',group:'ama',desc:'燃える産屋で二番目に生まれた子。'},
    {id:'toyotama',name:'豊玉毘売命',sub:'とよたまびめ',label:'豊玉|毘売',ring:6,sector:'umi',group:'yama',desc:'海の神の娘。火遠理命と結ばれるが、出産の姿を見られ、海の道をふさいで帰った。'},
    {id:'mina',name:'建御名方神',sub:'たけみなかた',label:'建御|名方',ring:6,sector:'izumo',group:'izumo',desc:'大国主神が「我が子」と呼ぶ神。建御雷神に力比べで敗れ、科野国の州羽の海まで逃げた。大国主神の子を並べた系譜には名がない。'},
    {id:'koto',name:'八重事代主神',sub:'やへことしろぬし',label:'事代主',ring:6,sector:'izumo',group:'izumo',desc:'大国主神と神屋楯比売命の子。国は天つ神の御子に差し上げるようにと父に言い、青柴垣に隠れた。',facts:[['図にいない親','神屋楯比売命']]},
    {id:'aji',name:'阿遅鉏高日子根神',sub:'あぢすきたかひこね',label:'阿遅鉏',ring:6,sector:'izumo',group:'izumo',desc:'大国主神と多紀理毘売命の子。天若日子の弔いで死んだ本人と間違えられ、怒って喪屋を切り伏せ、蹴り飛ばした。'},
    {id:'shita',name:'下光比売命（高比売命）',sub:'したてるひめ・たかひめ',label:'下光|比売',ring:6,sector:'izumo',group:'izumo',desc:'大国主神と多紀理毘売命の子で、阿遅鉏高日子根神の妹。天から来た使者の天若日子と結婚した。'},
    // 7と門
    {id:'ugaya',name:'鵜葺草葺不合命',sub:'うがやふきあへず',label:'鵜葺草',ring:7,sector:'ama',group:'ama',desc:'鵜の羽で産屋の屋根を葺き終わらないうちに生まれた子。名はそのことから付いた。'},
    {id:'tamayori',name:'玉依毘売命',sub:'たまよりびめ',label:'玉依|毘売',ring:7,sector:'umi',group:'yama',desc:'豊玉毘売命の妹。姉の子を育てるために海から遣わされ、その子と結ばれて四柱を生んだ。'},
    {id:'jimmu',name:'神倭伊波礼毘古命',sub:'かむやまといはれびこ',label:'神倭伊|波礼毘古',gate:true,group:'ama',big:1,desc:'鵜葺草葺不合命と玉依毘売命の四番目の子。のちの神武天皇。上つ巻はこの兄弟の話で終わる。',facts:[['門に置いた理由','ここで神々の巻が終わり、次の中つ巻へ続くため']]}],
  relations:{
    oya:{label:'生んだ・もとになった',from:'親・もとになった神',to:'子・成った神',color:'#f4dda5',links:[
      'nagi nami:oyama owata shina fune oge kagu','nagi:ama tsuki susa sumi wata3','takami:omoi yoro','kami:sukuna','kagu:take',
      'ama:oshiho hohi','susa:takiri ichiki takitsu suseri uka','oshiho yoro:hoakari ninigi','oyama:sakuya iwa','owata:toyotama tamayori',
      'ninigi sakuya:hoderi hosuseri hoori','okuni:mina koto','okuni takiri:aji shita','hoori toyotama:ugaya','ugaya tamayori:jimmu']},
    sue:{label:'間の代をはさむ子孫',from:'先祖',to:'子孫',color:'#f4dda5',line:'dash',links:['susa:okuni']},
    tsuma:{label:'結ばれた',color:'#f4b3c2',links:['nagi:nami','susa:kushi','oshiho:yoro','ninigi:sakuya','hoori:toyotama','ugaya:tamayori','okuni:suseri yakami nuna takiri','waka:shita']},
    yaru:{label:'遣わした',from:'遣わした神',to:'遣わされた神',color:'#c7dc68',line:'dash',links:['takami ama:hohi waka take ninigi uzume']},
    en:{label:'同じ場面で関わる',color:'#bce2e8',line:'dot',links:['ama:susa omoi koyane futo uzume tajikara ishikori tamanoya','ninigi:koyane futo uzume ishikori tamanoya omoi tajikara saruta iwa','uzume:saruta','take:fune okuni mina koto','kami:okuni','sukuna:okuni','susa:oge','kami:oge','hoori:owata hoderi']}},
  scenes:[
    {title:'天地開闢',text:'天之御中主神をはじめに三柱が成り、続く二柱と合わせて別天つ神と呼ばれる。そのあとに神世七代が現れる。最後の代が伊邪那岐神と伊邪那美神。',ids:['minaka','takami','kami','umashi','toko','kunitoko','toyokumo','nagi','nami']},
    {title:'神を生む',text:'二神は島々を生み、続いて海、風、山、船、食べ物、火の神を生む。火の神を生んだ伊邪那美神は亡くなった。',ids:['nagi','nami','owata','shina','oyama','fune','oge','kagu']},
    {title:'禊',text:'黄泉国から逃げ帰った伊邪那岐神が身を洗うと、神々が次々に成った。最後が左の目の天照大御神、右の目の月読命、鼻の須佐之男命。',ids:['nagi','wata3','sumi','ama','tsuki','susa']},
    {title:'うけひと天の石屋',text:'須佐之男命は天照大御神と互いの持ち物から神を成らせる。その後の乱暴で天照大御神は石屋にこもり、思金神たちが外で祭りをした。',ids:['ama','susa','takiri','ichiki','takitsu','oshiho','hohi','omoi','koyane','futo','uzume','tajikara','ishikori','tamanoya']},
    {title:'出雲へ',text:'天を追われた須佐之男命は、大蛇を退治して櫛名田比売と結ばれる。大蛇の尾から出た大刀は天照大御神に献上された。',ids:['susa','kushi','ama','uka']},
    {title:'国を作る',text:'大国主神は兄弟の八十神に二度殺されて生き返り、須佐之男命の試練も越える。海から来た少名毘古那神と国を作り固めた。',ids:['kami','okuni','susa','suseri','yakami','nuna','takiri','sukuna']},
    {title:'国を譲る',text:'先の使者は戻らず、建御雷神が降りる。事代主神は承知し、建御名方神は敗れ、大国主神は宮を建てることを条件に譲った。',ids:['takami','ama','omoi','hohi','waka','shita','take','fune','okuni','koto','mina']},
    {title:'天孫が降りる',text:'天之忍穂耳命に代わって、子の邇邇芸命が降りる。五伴緒が従い、思金神と天手力男神も添えられ、猿田毘古神が道で待っていた。',ids:['takami','ama','oshiho','yoro','ninigi','koyane','futo','uzume','ishikori','tamanoya','omoi','tajikara','saruta']},
    {title:'山幸海幸',text:'天孫は山の神の娘と結ばれ、海幸彦の火照命と山幸彦の火遠理命の兄弟が生まれる。火遠理命は海の神の娘と結ばれる。天孫のひ孫が、門のところにいる神倭伊波礼毘古命。',ids:['oyama','sakuya','iwa','ninigi','hoderi','hosuseri','hoori','owata','toyotama','ugaya','tamayori','jimmu']}],
  notes:[
    '中心は古事記で最初に成った天之御中主神。外へ行くほど、物語にあとから出てくる。偉さの順ではない。',
    '方向は、上が天孫、右上が山と海、右下が火・風・食べ物、下が出雲、左が高天原。真上の天孫と真下の出雲は、国を譲られた側と譲った側。',
    '円の縁の色は神の仲間分けを示す。'],
  // 下の「この図について・出典」に畳まれる
  more:[
    '輪は内から、造化の三神（中心と最初の輪）、別天つ神のあとの二柱と神世七代、神生みと禊、うけひから大蛇退治まで、大国主と天孫降臨、その子の代、鵜葺草葺不合命の代の順。',
    '古事記の序文は、はじめの三柱を「参神、造化の首（はじめ）と作り」と書く。図の「造化の三神」はこの三柱のこと。',
    '別天つ神は五柱で、同じ色の縁でそろえた。古事記が「三柱」と「二柱」に分けて書くので、輪もそこで分けている。二番目の輪は、宇摩志阿斯訶備比古遅神から時計回りに成った順。',
    '輪は場面のまとまりで分けたもので、世代の数とは合わないところがある。大国主神は須佐之男命から六代あとだが、間の代を省き、線を破線にした。',
    '山と海を天孫の隣に置いたのは、娘たちが天孫の家と結ばれるから。高天原を反対の隣に置いたのは、天孫に従って降りた神が多いから。ほかの神どうしの向かいや隣には意味を持たせていない。',
    '門の神倭伊波礼毘古命は、神々の巻の外、次の中つ巻へ続く。',
    '載せたのは古事記の上つ巻の主な神だけ。神世七代の第三代から第六代、生まれた島々、大年神の子孫などは省いた。',
    '親子の線には禊や血、持ち物から「成った」神も含む。うけひで成った神は、もとの持ち物の持ち主の子とされている。',
    '神の名の字は広く使われている形にそろえた。古事記の本によって、伊耶那岐、伊邪那岐のように字が違うことがある。',
    'どの神を選び、どう並べるかは、この図のために決めた。'],
  sources:[
    {name:'古事記 上巻（ウィキブックス）',url:'https://ja.wikibooks.org/wiki/%E5%8F%A4%E4%BA%8B%E8%A8%98/%E4%B8%8A%E5%8D%B7',use:'説明、関係の線、場面。訓読文と照らし合わせた'},
    {name:'國學院大學 古事記学センター',url:'https://kojiki.kokugakuin.ac.jp/',use:'天地のはじまりから天孫降臨までの確認と、日本書紀との違い'},
    {name:'原色大辞典「和色大辞典」',url:'https://www.colordic.org/w',use:'図とページの色。和色の値をそのまま使った'}]
};
