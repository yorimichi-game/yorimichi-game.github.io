#!/usr/bin/env python3
"""src/ をまとめて、1枚の HTML にする。フォントは使う文字だけ埋め込む。
  index.html（README.md と同じ場所で動かしたとき）＝GitHub で公開する版
  dist/index.html ＝ claude.ai 版
はじめに pip install fonttools brotli。フォントの元ファイルは、font/ になければ npm から取ってくる"""
import base64, io, pathlib, re, shutil, subprocess, tempfile
from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).parent
src = root / 'src'
read = lambda n: (src / n).read_text(encoding='utf-8')
core = '\n'.join(read(n) for n in ['engine.js', 'ai.js', 'castle.js', 'coach.js', 'lessons.js', 'tsume.js'])
app = '\n'.join(read(n) for n in ['sound.js', 'dragon.js', 'guardian.js', 'quest.js', 'fx.js', 'moves.js', 'ui.js'])
page = read('page.html')
chars = ''.join(sorted(set(core + app + page + '0123456789')))

def font(pkg, name, family, weight):
    path = root / 'font' / pkg / 'package' / 'files' / name
    if not path.exists():
        short, version = pkg.removeprefix('fontsource-').rsplit('-', 1)
        with tempfile.TemporaryDirectory() as tmp:
            tgz = subprocess.check_output(['npm', 'pack', f'@fontsource/{short}@{version}', '--silent'], cwd=tmp, text=True).split()[-1]
            subprocess.check_call(['tar', 'xzf', tgz], cwd=tmp)
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(pathlib.Path(tmp) / 'package' / 'files' / name, path)
    f = TTFont(path, recalcTimestamp=False)
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']
    s = subset.Subsetter(opt); s.populate(text=chars); s.subset(f)
    missing = [c for c in chars if ord(c) > 0x2fff and ord(c) not in f.getBestCmap()]
    if missing: print(family, 'missing', ''.join(missing))
    buf = io.BytesIO(); f.flavor = 'woff2'; f.save(buf)
    data = base64.b64encode(buf.getvalue()).decode()
    print(family, len(data) // 1024, 'KB')
    return f'@font-face{{font-family:"{family}";font-weight:{weight};font-display:swap;src:url(data:font/woff2;base64,{data}) format("woff2")}}'

fonts = '\n'.join([
    '/* Yuji Syuku / Shippori Mincho B1 (SIL Open Font License 1.1) */',
    font('fontsource-yuji-syuku-5.3.2', 'yuji-syuku-japanese-400-normal.woff2', 'Ougi Brush', '400'),
    font('fontsource-shippori-mincho-b1-5.3.1', 'shippori-mincho-b1-japanese-700-normal.woff2', 'Ougi Mincho', '400 800'),
])
out = page.replace('/*FONTS*/', fonts).replace('/*CORE*/', core).replace('/*APP*/', app)

DESC = '香車が地面をえぐり、角は電撃、飛車はレーザーになって走る。成れば龍が舞い、囲いが完成すれば必殺技。ルールしか知らない人でも、実況と道場で戦い方がわかる将棋ゲームです。スマホでもパソコンでも、インストールなしで遊べます。'
URL = 'https://yorimichi-game.github.io/shogi/'
PUB_HEAD = f'''<!-- アクセス計測（Googleタグマネージャー）。更新するときに消さない -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WTRQRHVG"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="よりみち自作ゲーム部">
<meta property="og:title" content="奥義将棋">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="img/icon.png"><link rel="apple-touch-icon" href="img/icon.png">'''
PUB_NOTE = '<p class="note">遊ばれた回数などを、Googleアナリティクスで計測しています。<a href="https://yorimichi-game.github.io/#analytics" target="_blank" rel="noopener" style="color:inherit">くわしく</a></p>'

def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')
    print(path.relative_to(root), len(text.encode()) // 1024, 'KB')

# claude.ai 版：計測も案内文も入れない
write(root / 'dist' / 'index.html', out.replace('<!--PUB_HEAD-->\n', '').replace('    <!--PUB_NOTE-->\n', ''))
# GitHub 版：計測タグ・共有用の情報・案内文を入れる
pub = re.sub(r'<meta name="claude:search"[^>]*>\n', '', out).replace('<!--PUB_HEAD-->', PUB_HEAD).replace('<!--PUB_NOTE-->', PUB_NOTE)
write(root / 'index.html' if (root / 'README.md').exists() else root / 'dist' / 'github' / 'index.html', pub)
