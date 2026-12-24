"""YouTubeの公開動画を新しい順に調べて videos.json を作り直す。
GitHubが1時間に1回ほど自動で動かす（.github/workflows/videos.yml）。手で直す必要はない。

一覧は、YouTube公式の埋め込みプレーヤーにチャンネルの再生リストを読ませて受け取る。
（更新フィード feeds/videos.xml は、動画のあるチャンネルでエラーが続くため使わない）"""
import http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time
import urllib.error, urllib.parse, urllib.request

CHANNEL = os.environ.get('CHANNEL') or 'UCTKS2rFZRfqj4_Mnme4QBeA'  # よりみち自作ゲーム部（@Can_You_Clear_It）
SHOW = 12  # ページに並べる本数（新しい順）
OUT = pathlib.Path(__file__).resolve().parent.parent / 'videos.json'
PAGE = '''<!doctype html><meta charset="utf-8"><div id="p"></div>
<script src="https://www.youtube.com/iframe_api"></script><script>
const send=ids=>fetch('/ids',{method:'POST',body:JSON.stringify(ids)});
function onYouTubeIframeAPIReady(){
  const p=new YT.Player('p',{width:480,height:270,playerVars:{listType:'playlist',list:'LIST'},events:{onReady(){
    let n=0;const t=setInterval(()=>{const ids=p.getPlaylist();if(ids&&ids.length||++n>20){clearInterval(t);send(ids||[])}},500);
  }}});
}
</script>'''.replace('LIST', 'UU' + CHANNEL[2:])  # UU… は「アップロード動画」の再生リスト


def listed():
    """新しい順の動画ID。読めなかったときや、まだ1本もないときは空。"""
    got, done = [], threading.Event()

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200 if self.path == '/' else 404)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.end_headers()
            if self.path == '/':
                self.wfile.write(PAGE.encode())

        def do_POST(self):
            got.extend(json.loads(self.rfile.read(int(self.headers['Content-Length']))))
            self.send_response(204)
            self.end_headers()
            done.set()

        def log_message(self, *a):
            pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    chrome = shutil.which('google-chrome') or shutil.which('chromium') or 'google-chrome'
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        run = subprocess.Popen([chrome, '--headless=new', '--no-sandbox', '--mute-audio', '--user-data-dir=' + profile,
                                f'http://localhost:{server.server_port}/'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        done.wait(45)
        run.terminate()
        run.wait(15)
    server.shutdown()
    return [i for i in got if re.fullmatch(r'[\w-]{11}', i)]


def look(vid):
    """題名と縦長かどうか。削除・非公開・埋め込み禁止なら None。つながらなければ例外。"""
    page = urllib.parse.quote('https://www.youtube.com/shorts/' + vid, safe='')
    for wait in (3, 10, 0):
        try:
            with urllib.request.urlopen('https://www.youtube.com/oembed?format=json&url=' + page, timeout=30) as r:
                d = json.load(r)
            return {'id': vid, 'title': d['title'], 'short': d['height'] > d['width']}
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                return None
            error = e
        except (urllib.error.URLError, TimeoutError) as e:
            error = e
        time.sleep(wait)
    raise error


def main():
    old = json.loads(OUT.read_text(encoding='utf-8'))['videos'] if OUT.exists() else []
    ids = listed() or listed()
    note = f'YouTubeの一覧 {len(ids)}本'
    if not ids:  # 前の一覧を残しつつ、消えた動画だけ外す
        ids = [v['id'] for v in old]
    videos = []
    for vid in ids:
        v = look(vid)
        if v:
            videos.append(v)
        if len(videos) == SHOW:
            break
    OUT.write_text(json.dumps({'videos': videos}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'::notice::{note}、ページに載せる動画 {len(videos)}本')  # Actionsの画面に出る


if __name__ == '__main__':
    sys.exit(main())
