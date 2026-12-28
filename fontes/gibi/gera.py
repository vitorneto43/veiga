import sys
from playwright.sync_api import sync_playwright as P
q=[int(a) for a in sys.argv[2:]] or range(10); e=float(sys.argv[1])
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1000,'height':1400},device_scale_factor=e);g.on('pageerror',lambda x:print('ERRO',x));g.goto('http://localhost:8132/pagina.html')
    for n in q: g.evaluate(f'faz({n})');g.wait_for_timeout(250);g.screenshot(path=f'/home/claude/gibi/p{n}.png')
    b.close()
