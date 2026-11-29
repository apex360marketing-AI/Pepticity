import sys, re, hashlib, base64, pathlib
site = pathlib.Path(sys.argv[1])
f = site / 'index.html'
h = f.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    assert n == count, f'anchor count {n} != {count}: {old[:80]!r}'
    h = h.replace(old, new)

def script_hash(body):
    return 'sha256-' + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode()

# 1. Governor: never take the wheel or keys (native scrolling everywhere). Inline script -> rehash.
m = re.search(r'(<script data-pep-src="core/governor\.js">)(.*?)(</script>)', h, re.S)
old_body = m.group(2)
new_body = old_body
for a, b in [
    ("var mode = mqTouch && mqTouch.matches ? 'touch' : 'wheel';", "var mode = 'touch';   // owner, 29 Nov 2026: the browser scrolls; no wheel or key takeover"),
    ("  win.addEventListener('wheel', onWheel, { passive: false, capture: true });\n", ""),
    ("  win.addEventListener('keydown', onKey);\n", ""),
]:
    assert new_body.count(a) == 1, a
    new_body = new_body.replace(a, b)
oh, nh = script_hash(old_body), script_hash(new_body)
assert h.count(oh) == 1, 'old governor hash not in CSP'
h = h.replace(m.group(0), m.group(1) + new_body + m.group(3))
h = h.replace(oh, nh)

# 2. Phone snap off (CSS)
rep('html:not([data-pep-scroll="wheel"]):not([data-pep-snap="off"]) { scroll-snap-type: y mandatory; }',
    'html:not([data-pep-scroll="wheel"]):not([data-pep-snap="off"]) { scroll-snap-type: none; }')
rep('html[data-pep-scroll="touch"]:not([data-pep-snap="off"]) { scroll-snap-type: y mandatory; }',
    'html[data-pep-scroll="touch"]:not([data-pep-snap="off"]) { scroll-snap-type: none; }')

# 3. THE STANDARD: plain readable version (the long word-by-word scene and the giant cropped word are switched off)
n = h.count('[data-standard-mode="live"]')
h = h.replace('[data-standard-mode="live"]', '[data-standard-mode="live-retired"]')
assert n >= 10, n

# 4. Footer: no links to the account and owner dashboards from the public store
rep('      <a class="pep-footer-link" href="../client/">MY ACCOUNT</a>\n      <a class="pep-footer-link" href="../dashboard/">GRACE\'S DASHBOARD</a>\n', '')

# 5. JOIN links go to the Founders Reserve card form (the hero form is hidden)
rep('<a class="pep-footer-join" href="#join">', '<a class="pep-footer-join" href="#founder-card">')
rep('<a class="pep-cart-join" href="#join" data-leave>', '<a class="pep-cart-join" href="#founder-card" data-leave>')
rep('<a class="pep-guide-join" href="#join" data-join data-leave>', '<a class="pep-guide-join" href="#founder-card" data-join data-leave>', 3)
rep('Enter your email in the JOIN THE PEPTICITY TEAM card at the top of the page and tick the box so PEPTICITY may email you.',
    'Press CLAIM MY CARD at the top of the page, engrave your name and enter your email in the FOUNDERS RESERVE card.')

# 6. FROM VIAL TO SHELF is all placeholder text: hidden until Grace supplies the words; ABOUT goes to THE STANDARD
rep('<section data-module="story" id="story" aria-label="FROM VIAL TO SHELF">',
    '<section data-module="story" id="story" aria-label="FROM VIAL TO SHELF" hidden>')
rep('<a class="pep-header-key" href="#story" data-key="about">', '<a class="pep-header-key" href="#standard" data-key="about">')

# 7. Honest done states: nothing is sent yet
rep('<p class="pep-hooks-next">Your welcome email shows how to earn your card.</p>',
    '<p class="pep-hooks-next">Preview only: nothing was sent yet. The store is not open.</p>')
rep('<span class="pep-hooks-face">YOU\'RE IN THE FOUNDERS RESERVE.</span></p>\n',
    '<span class="pep-hooks-face">YOU\'RE IN THE FOUNDERS RESERVE.</span></p>\n            <p class="pep-hooks-next pep-fix-preview">Preview only: nothing was sent yet.</p>\n', 4)

# 8. Sample card: no real name, no implied number
rep('data-demo="GRACE TAYLOR"', 'data-demo="YOUR NAME"')
rep('aria-label="PEPTICITY Platinum Founders Reserve card, number 08 of 25"', 'aria-label="Sample PEPTICITY Platinum Founders Reserve card"')

# 9. Small CSS fixes, last in the head
css = '''<style data-pep-src="fixes/2026-11-29.css">
/* Owner fix pass 29 Nov 2026 (small, exact). */
[data-module="story"][hidden] { display: none !important; }
.pep-fix-preview + .pep-hooks-next { display: none; }        /* one preview line per done state */
@media (max-width: 600px) { .pep-hx-hooks li { font-size: 12px; } }   /* hero bullets were 11px on phones */
</style>
</head>'''
rep('</head>', css)
f.write_text(h, encoding='utf-8')

# 10. ONE BLUE: the rail light stays blue (other tones removed); a saved pink/purple/chartreuse falls back to blue
a = site / 'assets/ambient/ambient.js'
t = a.read_text(encoding='utf-8')
o = "var tones = ['blue', 'white', 'pink', 'purple', 'chartreuse'];"
assert t.count(o) == 1
a.write_text(t.replace(o, "var tones = ['blue'];   // owner rule: ONE BLUE (#2a78ff); other tones retired 29 Nov 2026"), encoding='utf-8')
print('ok; governor hash', oh[:20], '->', nh[:20])
