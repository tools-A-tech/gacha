from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox']);t=b.new_page()
 t.set_content('''<style>body{margin:0;display:grid;place-items:center;height:100vh;background:radial-gradient(circle,#9c51ec,#29155a 55%,#08051c)}div{width:52vw;height:66vw;transform:rotate(-12deg);border-radius:5vw;border:2vw solid #ffdf8a;box-shadow:0 0 6vw #fca5ff,inset 0 0 5vw #0a023c,6vw 4vw #8c43c5,8vw 5vw #ffd97b;display:grid;place-items:center;background:repeating-conic-gradient(#241154 0 12deg,#4e2089 12deg 24deg)}i{width:31vw;height:31vw;background:linear-gradient(125deg,#ffb93c,#fffec2,#d48a28);transform:rotate(45deg);display:grid;place-items:center;outline:1vw solid #fff3b5;outline-offset:2vw}b{font:900 33vw/1 Georgia;transform:rotate(-45deg);color:#28134a}</style><div><i><b>✦</b></i></div>''')
 for n in (180,192,512):
  t.set_viewport_size(dict(width=n,height=n));t.screenshot(path='apple.png' if n==180 else 'icon%d.png'%n)
