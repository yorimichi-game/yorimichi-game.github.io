/* 道場の教材。盤は SFEN、手は「77-76」「88-22+」「KI*52」。
   say=見る  play=盤が動く  ask=指してみる  mate=詰ます(手数) */
const DOJO = (() => {
  const LET = { P: 1, L: 2, N: 3, S: 4, G: 5, B: 6, R: 7, K: 8 }, TY = { FU: 1, KY: 2, KE: 3, GI: 4, KI: 5, KA: 6, HI: 7 };
  function pos(sfen) {
    const [bd, turn = 'b', hand = '-'] = sfen.split(' '), p = new E.Pos(); let i = 0;
    for (let k = 0, pr = 0; k < bd.length; k++) { const c = bd[k]; if (c === '/') continue; if (c === '+') { pr = 8; continue; } if (c >= '1' && c <= '9') { i += +c; continue; } p.b[i++] = E.mk(LET[c.toUpperCase()] + pr, c === c.toUpperCase() ? 0 : 1); pr = 0; }
    if (i !== 81) throw new Error('sfen ' + sfen + ' = ' + i);
    let n = 0; if (hand !== '-') for (const c of hand) { if (c >= '0' && c <= '9') n = n * 10 + +c; else { p.h[c === c.toUpperCase() ? 0 : 1][LET[c.toUpperCase()]] += n || 1; n = 0; } }
    p.turn = turn === 'w' ? 1 : 0; p.refresh(); return p;
  }
  const move = s => { const pr = s.endsWith('+') ? 1 << 14 : 0, t = s.replace('+', ''); if (t.includes('*')) { const [a, b] = t.split('*'); return (80 + TY[a]) | (CASTLE.sq(b) << 7); } const [a, b] = t.split('-'); return CASTLE.sq(a) | (CASTLE.sq(b) << 7) | pr; };
  const START = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -';
  const CATS = [['nyumon', '入門'], ['tesuji', '手筋'], ['tsumi', '詰み'], ['senpou', '戦法'], ['yougo', '用語']];

  const LESSONS = [
    /* ---------- 入門 ---------- */
    { id: 'nagare', cat: 'nyumon', name: '一局の流れ', lead: '序盤・中盤・終盤で、考えることが変わります', steps: [
      { sfen: START, say: '将棋は、大きく3つの場面に分かれます。まずは「序盤」です。' },
      { sfen: 'ln1g1gsnl/1r1s1k1b1/p1pppp1pp/6p2/1p5P1/2P6/PPSPPPP1P/1BGK3R1/LN3GSNL b -', say: '序盤は「準備」。玉を安全な場所へ動かし、攻めの駒を前に出します。', marks: 'o42 o68' },
      { sfen: 'ln1g3nl/1r1s1kg2/p1p1pp1pp/3p2p2/1p2S2P1/2PP5/PP2PPP1P/2GKG2R1/LNS4NL b BSb', say: '「中盤」は、駒がぶつかり合います。得な取り合いを重ねて、リードをねらいます。', marks: 'o55' },
      { sfen: 'ln3+R1nl/4g4/p1p1ppkpp/3p1Bp2/1p7/2PP2P2/PP2PP2P/2G1K4/LNS4NL w GSrgsp', say: '「終盤」は、玉を追いつめる競争です。駒の損得より、先に詰ますスピードが大切になります。', marks: '41>33' },
      { say: '準備 → 取り合い → 追いこみ。対局中に場面が変わると、実況でもお知らせします。' }] },
    { id: 'kachi', cat: 'nyumon', name: '駒の価値と「駒得」', lead: '高い駒を取って、安い駒を渡す', steps: [
      { sfen: '7k1/9/1r4p2/9/9/4B4/9/9/4K4 b -', say: '駒には価値の差があります。高い順に、飛車・角・金・銀・桂馬・香車・歩です。' },
      { ask: '角で取れる駒が2つあります。価値の高いほうを取りましょう。', ans: '56-83+', hint: '56>83', ok: '飛車を手に入れました！ 取った駒は、自分の持ち駒として使えます。', miss: 'もっと価値の高い駒が取れます。' },
      { say: '相手より価値の高い駒を手に入れることを「駒得」、逆を「駒損」といいます。まずは駒得を目指しましょう。' }] },
    { id: 'himo', cat: 'nyumon', name: 'ひも（守りの駒）', lead: '守られている駒と、浮いている駒を見分ける', steps: [
      { sfen: '5k3/4s4/9/9/1s2R4/9/9/9/4K4 b -', say: '相手の銀が2枚あります。でも、片方だけ「守り」がついています。', marks: '41>52' },
      { say: '5二の銀を取ると、玉に飛車を取り返されます。仲間の駒が守っている状態を「ひもがついている」といいます。', marks: '41>52' },
      { ask: 'ひもがついていない銀を、飛車で取りましょう。', ans: '55-85', hint: '55>85', ok: 'ただで銀を取りました！ 守りのない駒を「浮き駒」といいます。', miss: 'その銀は守られています。取ると、飛車を取り返されます。' },
      { say: '自分の駒にひもがついているか、相手に浮き駒がないか。指す前に見るだけで、ぐっと強くなります。' }] },
    { id: 'kakumichi', cat: 'nyumon', name: '最初の一手', lead: '角と飛車を使えるようにする', solo: true, steps: [
      { sfen: START, say: '最初は、角も飛車も歩にふさがれて動けません。' },
      { ask: '7七の歩を進めて、角の通り道を開けましょう。', ans: '77-76', hint: '77>76', ok: '角の利きが、相手の陣地まで届きました。これを「角道を開ける」といいます。', okMarks: '88>33' },
      { ask: '次は飛車。2七の歩を進めましょう。', ans: '27-26', hint: '27>26', ok: '飛車の前の歩を進めて、攻める準備をします。「飛車先を伸ばす」といいます。', okMarks: '26>23' },
      { say: '7六歩は、どんな戦い方でもよく指されます。2六歩は、飛車を最初の場所で使う「居飛車」の手です。' }] },
    { id: 'kakou', cat: 'nyumon', name: '玉を囲う', lead: '美濃囲いを組んでみる', solo: true, steps: [
      { sfen: 'lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/2PP5/PP2PPPPP/1B1R5/LNSGKGSNL b -', say: '玉が最初の場所のままだと、攻められたときに弱いです。美濃囲いで守りましょう。' },
      { ask: 'まず玉を右へ。矢印のとおりに動かします。', ans: '59-48', hint: '59>48', show: true, ok: '飛車がいなくなった右側へ、玉が引っ越します。' },
      { ask: 'もう一つ右へ。', ans: '48-38', hint: '48>38', show: true, ok: 'いい調子です。' },
      { ask: 'さらに右へ。', ans: '38-28', hint: '38>28', show: true, ok: '玉が安全な場所に着きました。' },
      { ask: '銀を上げて、玉の横を守ります。', ans: '39-38', hint: '39>38', show: true, ok: '銀が玉のとなりに来ました。' },
      { ask: '最後に、左の金を寄せて完成です。', ans: '69-58', hint: '69>58', show: true, ok: '美濃囲いの完成です！ 横からの攻めに強い形です。', castle: 'mino' },
      { say: '守りが整うと、思い切って攻められます。ほかの囲いは「奥義帳」で見られます。' }] },

    /* ---------- 手筋 ---------- */
    { id: 'fundoshi', cat: 'tesuji', name: 'ふんどしの桂', lead: '桂馬1枚で、2枚の駒をねらう', term: 'fundoshi', best: true, fork: 'fundoshi', steps: [
      { sfen: 'ln1g4l/1r1s1gk2/p1p3ppp/3p1p3/1p2p4/2P1P4/PP1P1PPPP/2K1G2R1/LNSG2SNL b BNb', say: '相手の銀と金が、1マスあけて並んでいます。桂馬のチャンスです。', marks: 'o62 o42' },
      { ask: '銀と金を同時にねらう場所に、桂馬を打ちましょう。', ans: 'KE*54', hint: 'o54', ok: '両取り！ 相手は1枚しか逃げられないので、どちらかを取れます。', okMarks: '54>62 54>42', miss: '桂馬は、2つ前の左右に飛びます。両方に届く場所を探しましょう。' },
      { play: '42-43 54-62+', say: '金が逃げたので、銀を取れました。桂馬と銀の交換で、大きな得です。' }] },
    { id: 'wariuchi', cat: 'tesuji', name: '割り打ちの銀', lead: '銀を、2枚の金のうしろに打つ', term: 'wariuchi', best: true, fork: 'wariuchi', steps: [
      { sfen: 'ln4snl/1r2g1gk1/p1ppppppp/9/1p7/2P6/PP1PPPPPP/2G3SR1/LNSK1G1NL b BSb', say: '金が2枚、1マスあけて並んでいます。金は、ななめうしろに動けません。', marks: 'o52 o32' },
      { ask: '2枚の金を同時にねらう場所に、銀を打ちましょう。', ans: 'GI*41', hint: 'o41', ok: '割り打ちの銀！ 金はうしろの銀を取れません。どちらかの金が取れます。', okMarks: '41>52 41>32', miss: '銀は、ななめうしろに下がれます。2枚の金の、うしろ側を見てみましょう。' },
      { play: '52-42 41-32+', say: '金と銀の交換です。相手の守りもくずれました。' }] },
    { id: 'dengaku', cat: 'tesuji', name: '田楽刺し', lead: '香車で、たてに並んだ駒を串刺しにする', term: 'dengaku', best: true, fork: 'dengaku', steps: [
      { sfen: 'lns2gsnl/1r2g1k2/p1pp1pppp/4b4/1p7/2P6/PPBP1PPPP/2GK3R1/LNS2GSN1 b L', say: '相手の角と金が、たてに並んでいます。', marks: 'o54 o52' },
      { ask: '角の正面、少し離れた場所に香車を打ちましょう。', ans: 'KY*56 KY*57 KY*58 KY*59 KY*55', hint: 'o56', ok: '串に刺したような形から「田楽刺し」といいます。角が逃げると、うしろの金を取れます。', okMarks: '56>54', miss: '香車は、まっすぐ前にどこまでも進めます。5筋を見てみましょう。' }] },
    { id: 'outebisha', cat: 'tesuji', name: '王手飛車', lead: '王手と、飛車取りを同時にかける', term: 'outebisha', best: true, fork: 'outebisha', steps: [
      { sfen: 'ln1g2snl/1r3kg2/p4pppp/2p1p4/1p7/2P1P4/PP1P1PPPP/2GK3R1/LNS2GSNL b Bb', say: '相手の玉と飛車が、角のななめのラインで結ばれています。', marks: 'o42 o82' },
      { ask: '王手をしながら、飛車もねらえる場所に角を打ちましょう。', ans: 'KA*64', hint: 'o64', ok: '王手飛車！ 相手は玉を守るしかないので、次に飛車を取れます。', okMarks: '64>42 64>82', miss: '玉と飛車、両方のななめが交わる場所を探しましょう。' },
      { play: '42-41 64-82+', say: '飛車を手に入れました。「王手飛車」は、将棋でいちばん気持ちのいい手筋の一つです。' }] },
    { id: 'tarefu', cat: 'tesuji', name: '垂れ歩', lead: '次に「と金」を作る、静かなねらい', term: 'tarefu', steps: [
      { sfen: 'ln1gk1snl/1r1s2gb1/p1ppppp1p/9/1p7/2P6/PP1PPPP1P/1BG3SR1/LNSGK2NL b P', say: '歩は、敵陣（上から3段目まで）に入ると「と金」になれます。', marks: 'o23' },
      { ask: '次に「と金」になれる場所へ、歩を打ちましょう。', ans: 'FU*24', hint: 'o24', ok: '一歩手前で待つので「垂れ歩」といいます。次に成るのが楽しみな手です。', okMarks: '24>23', miss: '敵陣の一つ手前、飛車の前を見てみましょう。' },
      { play: '73-74', say: '相手が気づかずに、ほかの手を指したら…' },
      { ask: 'チャンスです。歩を成りましょう！', ans: '24-23+', hint: '24>23', ok: 'と金ができました。取られても、渡すのは歩1枚だけです。' },
      { play: '32-23 28-23+', say: '金で取られても、飛車で取り返して成れました。歩1枚で金を手に入れ、龍までできました。' }] },
    { id: 'tataki', cat: 'tesuji', name: 'たたきの歩', lead: '歩で金をたたいて、形をくずす', term: 'tataki', steps: [
      { sfen: 'ln1g1k2l/1r2s1g2/p1pppp1pp/6p2/1p3N3/2P6/PP1PPP1PP/2G3SR1/LNSGK3L b BPb', say: '相手の金が、玉をしっかり守っています。桂馬は3三の場所をねらっています。', marks: '45>33 o32' },
      { ask: '金の頭に歩を打って、いやがらせをしましょう。', ans: 'FU*33', hint: 'o33', ok: '「たたきの歩」です。取れば桂馬で取り返し、逃げれば守りがくずれます。', okMarks: '33>32', miss: '金のすぐ前に打ちます。' },
      { play: '32-33 45-33+', say: '金で取ってきたので、桂馬で取り返して成りました。歩1枚で、守りの金をはがせました。' }] },
    { id: 'sokofu', cat: 'tesuji', name: '金底の歩', lead: '歩1枚で、横からの攻めを止める', term: 'sokofu', steps: [
      { sfen: 'ln1gkgsnl/7b1/p1ppppppp/9/9/2P6/P2P1PPPP/4G1SK1/L+r3G1NL b BP', say: '相手の龍が、横からねらっています。このままだと、金に攻めが集まります。', marks: '89>49' },
      { ask: '金の真下、いちばん下の段に歩を打って守りましょう。', ans: 'FU*59', hint: 'o59', ok: '「金底の歩、岩より堅し」という格言があるほど、頼もしい守りです。', okMarks: 'o59 o58', miss: '5八の金の、真下に打ちます。' }] },
    { id: 'kazu', cat: 'tesuji', name: '数の攻め', lead: '攻めの数が、守りの数より多ければ勝ち', term: 'kazu', steps: [
      { sfen: 'ln1gkg1nl/1r5b1/pppp1pppp/4p4/4s4/5S3/PPPP1PPPP/1B2R4/LNSGKG1NL b P', say: '相手の銀を、銀と飛車の2枚でねらっています。守っているのは歩の1枚です。', marks: '46>55 58>55 54>55' },
      { ask: '攻めは2枚、守りは1枚。安いほうの駒から取りましょう。', ans: '46-55', hint: '46>55', ok: '正解です。安い駒から取るのがコツです。', miss: '飛車で先に取ると、歩に飛車を取られて大損です。' },
      { play: '54-55 58-55', say: '取り返されても、飛車でもう一度取れました。銀どうしの交換に、歩1枚の得です。' }] },

    /* ---------- 詰み ---------- */
    { id: 'atamakin', cat: 'tsumi', name: '頭金', lead: 'いちばん大切な、詰みの形', term: 'tsumi', steps: [
      { sfen: '4k4/9/4P4/9/9/9/9/9/4K4 b G', say: '玉がどこへも逃げられず、王手も防げない。それが「詰み」です。' },
      { mate: 1, ask: '持ち駒の金を打って、詰ましましょう。', hint: 'o52', ok: '「頭金」です。歩が金を守っているので、玉は金を取れません。' }] },
    { id: 'ikkenryu', cat: 'tsumi', name: '一間龍', lead: '龍と金の、息の合った詰み', term: 'tsumi', steps: [
      { sfen: '6+Rnk/9/9/9/9/9/9/9/4K4 b G', say: '龍と玉が、1マスあけて並んでいます。「一間龍」という強い形です。桂馬が間に入っていますが、龍の力は続いています。', marks: 'o31 o11' },
      { mate: 1, ask: '金をどこに打てば詰むでしょう？', hint: 'o22', ok: '龍が金を守り、金が逃げ道をふさぎました。' }] },
    { id: 'tsurushikei', cat: 'tsumi', name: 'つるし桂', lead: '仲間の駒が、玉の逃げ道をふさぐ', term: 'tsumi', steps: [
      { sfen: '7nk/7bl/8p/9/9/9/9/9/4K4 b N', say: '相手の玉は、自分の駒に囲まれています。じつは、とても危険な形です。', marks: 'o11' },
      { mate: 1, ask: '桂馬1枚で詰ましましょう。', hint: 'o23', ok: '桂馬は、ほかの駒を飛びこえて王手できます。間に駒を入れて防ぐこともできません。' }] },
    { id: 'gin1', cat: 'tsumi', name: '銀で決める', lead: '龍が見はる段に、銀を打つ', term: 'tsumi', steps: [
      { mate: 1, sfen: '6k2/4+R4/8p/9/9/9/9/9/4K4 b S', ask: '銀を打って詰ましましょう。打つ場所は1つだけです。', hint: 'o22', ok: '龍の横の利きが銀を守っています。離れていても、龍は味方を守れます。' }] },
    { id: 'san1', cat: 'tsumi', name: '3手詰 その一', lead: '龍で追って、金でとどめ', term: 'tsumi', steps: [
      { mate: 3, sfen: '5l1k1/9/9/8+R/9/9/9/9/4K4 b G', ask: '3手詰です。まず龍を近づけて、王手しましょう。', hint: 'o23', ok: '龍で近くから王手をかけ、金でとどめ。基本の形です。' }] },
    { id: 'san2', cat: 'tsumi', name: '3手詰 その二', lead: '金2枚と馬の連係', term: 'tsumi', steps: [
      { mate: 3, sfen: '5l3/6k2/9/7+B1/9/9/9/9/4K4 b 2G', ask: '3手詰です。馬の利きを使って、玉の頭に金を打ちます。', hint: 'o33', ok: '玉を下の段に追いこんでから、もう1枚の金でとどめです。' }] },
    { id: 'san3', cat: 'tsumi', name: '3手詰 その三', lead: '玉を端に追いこむ', term: 'tsumi', steps: [
      { mate: 3, sfen: '6n2/6p1k/9/8P/9/9/9/9/4K4 b 2G', ask: '3手詰です。歩に守られた場所へ、金を打ちましょう。', hint: 'o13', ok: '「玉は下段に落とせ」。下の段に追うと、逃げ道が少なくなります。' }] },

    /* ---------- 戦法 ---------- */
    { id: 'ibifuri', cat: 'senpou', name: '居飛車と振り飛車', lead: 'まず、飛車の場所を決める', term: 'furibisha', steps: [
      { sfen: 'lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/2P4P1/PP1PPPP1P/1B5R1/LNSGKGSNL b -', say: '飛車を最初の場所で使うのが「居飛車」。前の歩を伸ばして、正面から攻めます。', marks: '28>23' },
      { sfen: 'lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/2PP5/PP2PPPPP/1B1R5/LNSGKGSNL b -', say: '飛車を左へ動かすのが「振り飛車」。相手の攻めを受けてから、反撃をねらいます。', marks: '28>68' },
      { say: '玉は、飛車と反対がわに囲うのが基本です。居飛車なら左へ、振り飛車なら右へ動かします。', marks: '59>28' }] },
    { id: 'bougin', cat: 'senpou', name: '棒銀', lead: '銀をまっすぐ進める、わかりやすい攻め', term: 'bougin', adv: 200, steps: [
      { sfen: START, say: '居飛車の攻めの基本です。飛車と銀の力を合わせて、2筋の突破をねらいます。' },
      { play: '27-26 33-34 26-25 22-33', say: 'まず飛車の前の歩を伸ばします。相手は角で受けました。' },
      { play: '39-38 31-32 38-27 53-54 27-26 61-52', say: '銀をまっすぐ前へ。飛車の前を進む棒のような形から「棒銀」です。', marks: 'o26 o28' },
      { play: '26-15 71-62', say: '銀が1五に出て、準備ができました。', marks: '15>24' },
      { ask: '歩を突いて、攻めを始めましょう！', ans: '25-24', hint: '25>24', ok: '歩をぶつけて、相手の守りをこじ開けます。' },
      { play: '23-24 15-24', say: '銀が前に出ました。飛車・銀の2枚が、2筋に集まっています。', marks: '28>23' },
      { play: '33-24 28-24', say: '角と銀の交換になりました。角のほうが価値が高いので、成功です！' }] },
    { id: 'shiken', cat: 'senpou', name: '四間飛車', lead: '美濃囲いと相性のいい、人気の振り飛車', term: 'furibisha', steps: [
      { sfen: START, say: '飛車を、左から4筋目に振る戦法です。守りが堅く、初心者にもおすすめです。' },
      { play: '77-76 33-34 67-66 83-84', say: '角道を開けたあと、6六歩でいったん角の道を止めます。角の交換をさけて、落ち着いて組めます。', marks: 'o66' },
      { play: '28-68 71-62', say: '飛車を6八へ。これが「四間飛車」です。', marks: '28>68' },
      { play: '59-48 51-42 48-38 42-32 38-28 61-52 39-38 53-54', say: '玉を右へ動かして、美濃囲いを目指します。', marks: 'o28 o38' },
      { play: '79-78 84-85 88-77', say: '相手が飛車先を伸ばしてきたら、角を7七へ。これで8筋を守れます。', marks: '77>86' },
      { play: '52-53 69-58', say: '美濃囲いが完成しました。ここから、攻めてきた相手に反撃します。', castle: 'mino' }] },
    { id: 'nakabisha', cat: 'senpou', name: '中飛車', lead: 'まん中から、どーんと攻める', term: 'furibisha', steps: [
      { sfen: START, say: '飛車をまん中に置いて、中央の突破をねらう戦法です。ねらいがわかりやすいのが魅力です。' },
      { play: '57-56 83-84 28-58 84-85', say: '中央の歩を突いて、飛車を5八へ振ります。', marks: '28>58' },
      { play: '77-76 71-62 88-77 51-42', say: '角を7七に上がって、相手の飛車の攻めを受けておきます。', marks: '77>86' },
      { play: '56-55 42-32 79-68 61-52 68-57 73-74 57-56', say: '歩を5五まで伸ばして、銀をそのうしろへ。中央に力が集まりました。', marks: '58>53' },
      { say: 'このあと玉を右へ囲えば準備完了です。5筋から攻めていきましょう。' }] },
  ];

  /* ---------- 用語 ---------- */
  const TERMS = [
    ['勝負の流れ', [
      ['joban', '序盤', '駒を組み上げる準備の時間。玉を囲い、攻めの形を作ります。', 'nagare'],
      ['chuban', '中盤', '駒がぶつかり、取り合いが始まる時間。駒得をねらいます。', 'nagare'],
      ['shuban', '終盤', '玉を追いつめる競争の時間。スピードが大切です。', 'nagare'],
      ['keisei', '形勢', 'どちらが有利かということ。盤の上のゲージで見られます。'],
      ['tsumi', '詰み', '玉がどうやっても取られる状態。詰まされたら負けです。', 'atamakin'],
      ['oute', '王手', '次に玉を取るぞ、という手。必ず防がなければいけません。'],
      ['tsumero', '詰めろ', '放っておくと次に詰まされる状態。受けるか、先に詰ますかの場面です。'],
      ['hisshi', '必至', '詰めろを、どうやっても防げない状態です。'],
      ['tesuu', '手番', '次に指す権利のこと。1手でも早いほうが勝つ場面がよくあります。']]],
    ['駒の使い方', [
      ['naru', '成る', '敵陣に入った駒を裏返して強くすること。銀・桂・香・歩は、金と同じ動きになります。'],
      ['mochigoma', '持ち駒', '取った相手の駒。自分の番に、盤の空いた場所へ打てます。'],
      ['komadoku', '駒得・駒損', '価値の高い駒を手に入れたら駒得、逆なら駒損です。', 'kachi'],
      ['koukan', '交換', 'おたがいに駒を取り合うこと。価値をくらべて、得か損かを考えます。', 'kachi'],
      ['himo', 'ひも', '仲間の駒が守っている状態。取られても、取り返せます。', 'himo'],
      ['ukigoma', '浮き駒', 'ひもがついていない駒。ねらわれやすいので注意します。', 'himo'],
      ['kazu', '数の攻め', '一つの場所を攻める数と守る数をくらべる考え方です。', 'kazu'],
      ['katsuyou', '駒の働き', '駒がよく動け、役に立っていること。使われない駒は「遊び駒」です。'],
      ['oogoma', '大駒', '飛車と角のこと。遠くまで動ける、攻めの主役です。'],
      ['aigoma', '合駒', '離れた所からの王手を、間に駒を入れて防ぐことです。']]],
    ['手筋', [
      ['ryotori', '両取り', '1枚の駒で、2枚を同時にねらうこと。片方は必ず取れます。', 'fundoshi'],
      ['fundoshi', 'ふんどしの桂', '桂馬でかける両取りです。', 'fundoshi'],
      ['wariuchi', '割り打ちの銀', '金などのうしろに銀を打つ両取りです。', 'wariuchi'],
      ['dengaku', '田楽刺し', '香車で、たてに並んだ駒をまとめてねらう手です。', 'dengaku'],
      ['outebisha', '王手飛車', '王手と飛車取りを同時にかける手。決まれば大きな得です。', 'outebisha'],
      ['tarefu', '垂れ歩', '次に「と金」になれる場所で待つ歩です。', 'tarefu'],
      ['tataki', 'たたきの歩', '相手の駒のすぐ前に打って、形をくずす歩です。', 'tataki'],
      ['sokofu', '底歩', '自分の陣のいちばん下に打つ守りの歩。横からの攻めに強いです。', 'sokofu']]],
    ['構えと戦法', [
      ['kakoi', '囲い', '玉を金や銀で守る形。矢倉・美濃・穴熊などがあります。', 'kakou'],
      ['kakumichi', '角道', '角が動ける、ななめの通り道。7六歩で開きます。', 'kakumichi'],
      ['hishasaki', '飛車先', '飛車の正面のこと。前の歩を伸ばすと攻めの準備になります。', 'kakumichi'],
      ['ibisha', '居飛車', '飛車を最初の場所の近くで使う戦い方です。', 'ibifuri'],
      ['furibisha', '振り飛車', '飛車を左へ動かして使う戦い方です。', 'ibifuri'],
      ['bougin', '棒銀', '銀を飛車の前に進めて、突破をねらう戦法です。', 'bougin']]],
    ['決まりごと', [
      ['nifu', '二歩', '同じたての列に、自分の歩を2枚置くこと。反則です（と金は数えません）。'],
      ['uchifu', '打ち歩詰め', '持ち駒の歩を打って、玉を詰ますこと。反則です。盤の歩を進めて詰ますのは大丈夫です。'],
      ['sennichite', '千日手', '同じ局面が4回出ること。引き分けです。王手の連続なら、王手をかけた側の負けです。']]],
  ];
  const TERM = {}; for (const [, l] of TERMS) for (const [id, name, text, lesson] of l) TERM[id] = { id, name, text, lesson };
  const BY = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  const marks = s => (s || '').split(' ').filter(Boolean).map(x => x[0] === 'o' ? { ring: CASTLE.sq(x.slice(1)) } : { from: CASTLE.sq(x.split('>')[0]), to: CASTLE.sq(x.split('>')[1]) });
  return { pos, move, START, CATS, LESSONS, BY, TERMS, TERM, marks };
})();
if (typeof module !== 'undefined') module.exports = DOJO;
