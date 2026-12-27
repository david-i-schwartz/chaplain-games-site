"""Offline checks: python3 offline/test.py [SITE_FOLDER or https://address/]
Opens the front page once, cuts the connection, then opens every page and starts every game from the saved copy.
Uses Playwright with Chromium, so it checks the logic, not Safari itself."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = sys.argv[1] if len(sys.argv) > 1 else ROOT
live = arg.startswith('https://')
cfg = json.load(open(os.path.join(ROOT if live else arg, 'site.json'), encoding='utf-8'))
games = [a['folder'] for a in cfg['apps'] if a.get('file')]
hubs = [c['folder'] for c in cfg['categories'] if c.get('folder')]
fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    def handle_error(self, *a): pass
down, broken, hang = False, None, threading.Event()
class Site(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if hang.is_set(): threading.Event().wait(8); self.close_connection = True; return
        if down or (broken and broken in self.path): self.close_connection = True; self.connection.close(); return
        super().do_GET()
if live: base = arg
else:
    site = os.path.join(tempfile.mkdtemp(), 'site')
    shutil.copytree(arg, site, ignore=shutil.ignore_patterns('.git', 'out'))
    srv = Server(('127.0.0.1', 0), functools.partial(Site, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}/'
READY = f'Ready offline: all {len(games)} games'
def ready(pg, text=READY): pg.wait_for_function('t=>document.getElementById("offline").textContent.includes(t)', arg=text, timeout=60000)
PHONE = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
def open_all(pg, when):
    for f in [''] + hubs + ['install'] + games:
        errors = []; note = lambda e: errors.append(str(e)); pg.on('pageerror', note)
        try:
            pg.goto(base + (f + '/' if f else '')); title = pg.title(); ok = len(pg.inner_text('body')) > 100
            if f in games:
                go = pg.locator('#overlay button.go, .btn.primary, .lc-visit, .ntk-scene, .mw-person').locator('visible=true').first
                if f != 'one-way': before = pg.inner_html('body'); go.click(timeout=5000); pg.wait_for_timeout(300); ok = ok and pg.inner_html('body') != before
            check(ok and not errors, f'{when}: {f or "front page"} opens' + (' and starts' if f in games and f != 'one-way' else '') + f' ({title})' + (': ' + errors[0] if errors else ''))
        except Exception as e: check(False, f'{when}: {f or "front page"}: {str(e)[:200]}')
        pg.remove_listener('pageerror', note)
with sync_playwright() as p:
    b = p.chromium.launch()
    # opened once, then no connection
    c = b.new_context(**PHONE); pg = c.new_page(); pg.goto(base); ready(pg); print('  ' + pg.inner_text('#offline'))
    check(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'the front page still fits the screen')
    down = True; c.set_offline(True)
    pg.close(); pg = c.new_page(); open_all(pg, 'offline, only CHG opened before')
    pg.goto(base); ready(pg); check(True, 'offline: the front page says every game is saved')
    pics = pg.evaluate('''async()=>{document.getElementById("found").hidden=false;const i=[...document.images];await Promise.all(i.map(x=>x.decode().catch(()=>0)));return i.filter(x=>!x.naturalWidth).length}''')
    check(pics == 0, 'offline: every game picture on the front page shows')
    pg.goto(base + hubs[0] + '/'); pg.click('a.app >> nth=0'); pg.wait_for_url('**/' + '*/'); pg.click('#ribbon .rb-back'); check(hubs[0] in pg.url, 'offline: a tile opens a game, and its back button returns')
    pg.goto(base + games[0]); check(pg.url.endswith(games[0] + '/'), 'offline: an address without its last slash still opens the game')
    down = False; c.set_offline(False); c.close()
    # games opened online first keep their own helper; still fine offline
    c = b.new_context(**PHONE); pg = c.new_page(); pg.goto(base); ready(pg)
    for g in games:   # a game's page adds its helper itself only on https, so a local test adds it here
        pg.goto(base + g + '/'); pg.evaluate('navigator.serviceWorker.register("sw.js")'); pg.evaluate('async()=>{await navigator.serviceWorker.ready}')
    down = True; c.set_offline(True); open_all(pg, 'offline, every game opened before'); down = False; c.close()
    if not live:
        # a download that fails part way never says ready, and carries on next time
        broken = games[-1] + '/?v='; c = b.new_context(**PHONE); pg = c.new_page(); pg.goto(base)
        ready(pg, 'Not ready offline yet'); check(True, 'a broken download says it is not ready'); broken = None; pg.reload(); ready(pg); check(True, 'the next visit finishes it')
        # a very weak signal: connected, but nothing answers
        hang.set(); pg2 = c.new_page(); pg2.goto(base + games[1] + '/', timeout=7000); check(len(pg2.title()) > 0, 'a signal that never answers: the saved game opens'); hang.clear(); pg2.close()
        # a new version replaces the old one; the old copies go
        for f in (games[0] + '/index.html',):
            s = open(os.path.join(site, f), encoding='utf-8').read(); open(os.path.join(site, f), 'w', encoding='utf-8').write(s.replace('<title>', '<title>NEW ', 1))
        sw = os.path.join(site, 'sw.js'); s = open(sw, encoding='utf-8').read(); i = s.index("chg-offline-") + 12; k = s.index('"./' + games[0] + '/": "') + len('"./' + games[0] + '/": "')
        s = s[:k] + 'newnewnew1' + s[k + 10:]; s = s[:i] + 'newversion' + s[i + 10:]; open(sw, 'w', encoding='utf-8').write(s)
        pg.goto(base); check(pg.evaluate('async()=>{for(let i=0;i<150;i++){const k=(await caches.keys()).filter(x=>x.startsWith("chg-offline-"));if(k.length===1&&k[0].endsWith("newversion"))return true;await new Promise(r=>setTimeout(r,200))}return false}'), 'a new version clears the old copies')
        down = True; c.set_offline(True); pg.goto(base + games[0] + '/'); check(pg.title().startswith('NEW '), 'a new version replaces the old one offline (' + pg.title() + ')'); down = False; c.close()
    b.close()
print('All checks passed.' if not fails else f'{len(fails)} FAILED'); sys.exit(bool(fails))
