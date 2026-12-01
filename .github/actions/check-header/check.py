"""Check rendered AppHeader controls against every other target and the viewport."""
import argparse
import json
import subprocess
from time import monotonic, sleep
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

SIZES = [(320,568),(360,800),(390,844),(414,896),(520,740),(568,320),(667,375),
         (740,360),(759,600),(760,600),(761,600),(768,1024),(820,1180),(844,390),
         (1024,768),(1039,700),(1040,700),(1041,700),(1099,800),(1100,800),
         (1199,800),(1200,800),(1201,800),(1280,720),(1366,768),(1440,900),
         (1536,864),(1920,1080),(2560,1080)]
CHECK = """header => {
  const box = e => e.getBoundingClientRect();
  const targets = [...header.querySelectorAll('button,a[href],input,[role=tab]')].filter(e => {
    const b = box(e); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden';
  });
  const name = e => e.getAttribute('aria-label') || e.title || e.textContent.trim();
  const errors = [];
  if (!targets.some(e => e.matches('.pq-search-trigger'))) errors.push('missing Search');
  for (const [i,e] of targets.entries()) {
    const b = box(e);
    if (b.left < -0.5 || b.right > innerWidth+.5 || b.bottom > innerHeight+.5 || b.top < -.5)
      errors.push(name(e)+' outside viewport');
    if (!e.disabled && !e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
      errors.push(name(e)+' obscured');
    for (const other of targets.slice(i+1)) {
      if(e.contains(other) || other.contains(e)) continue;
      const r=box(other);
      if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>.5 &&
         Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>.5)
        errors.push(name(e)+' overlaps '+name(other));
    }
  }
  return errors;
}"""
def audit(url, executable=None, picture=None):
    failures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=executable, args=['--enable-unsafe-swiftshader'])
        page=browser.new_page()
        page.goto(url)
        header=page.locator('header.pq-app-header')
        header.locator('.pq-search-trigger').wait_for()
        page.evaluate('document.fonts.ready')
        for w,h in SIZES:
            page.set_viewport_size({'width':w,'height':h})
            page.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
            errors=header.evaluate(CHECK)
            if errors: failures.append(f'{w}x{h}: '+', '.join(errors))
            if picture and w==1440: header.screenshot(path=picture)
        browser.close()
    print(f'{len(SIZES)-len(failures)}/{len(SIZES)} viewports passed',flush=True)
    for f in failures: print(f)
    return not failures

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--server', help='JSON argv for an optional local server'); p.add_argument('url'); p.add_argument('--chromium'); p.add_argument('--picture')
    args=p.parse_args()
    server = subprocess.Popen(json.loads(args.server)) if args.server else None
    try:
        if server:
            deadline = monotonic() + 30
            while True:
                if server.poll() is not None:
                    raise RuntimeError(f"Server exited: {server.returncode}")
                try:
                    with urlopen(args.url, timeout=1):
                        break
                except OSError:
                    if monotonic() >= deadline:
                        raise
                    sleep(.2)
        raise SystemExit(not audit(args.url, args.chromium, args.picture))
    finally:
        if server and server.poll() is None:
            server.terminate()
            try:
                server.wait(timeout=5)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()
