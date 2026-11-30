import sys, re, hashlib, base64, pathlib
V = pathlib.Path(sys.argv[1])
def h64(s): return 'sha256-' + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
ix = V / 'index.html'; h = ix.read_text()

# 2) hide the 10 flagged products (move flagged -> hidden). Inline config script -> rehash.
m = re.search(r'(<script data-pep-src="config\.js">)(.*?)(</script>)', h, re.S)
assert m, 'config script not found'
old = m.group(2)
fl = re.search(r"  flagged: \[\n(.*?)\n  \],", old, re.S)
items = fl.group(1)
new = old.replace("  hidden: [],", "  hidden: [   // owner (Tyson), 30 Nov 2026: the ten products still with counsel are held back from Grace's review copy\n" + items + "\n  ],", 1)
new = new.replace(fl.group(0), "  flagged: [],", 1)
assert new != old and new.count("hidden: [") == 1
oh, nh = h64(old), h64(new)
assert h.count(oh) == 1, 'config hash not in CSP'
h = h.replace(m.group(0), m.group(1) + new + m.group(3)).replace(oh, nh)

# 3) GRACE'S LETTER: the required box covers the letter only; PEPTICITY news is its own optional box
LET_OLD = """            <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may email me GRACE'S LETTER each month and PEPTICITY news. I can unsubscribe any time.</span>
          </label>"""
LET_NEW = """            <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may email me GRACE'S LETTER each month. I can unsubscribe any time.</span>
          </label>
          <label class="pep-hooks-consent">
            <span class="pep-hooks-tick"><input class="pep-hooks-check" type="checkbox" name="consent_news" data-consent="news"></span>
            <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may also email me PEPTICITY news. I can unsubscribe any time.</span>
          </label>"""
assert h.count(LET_OLD) == 1, h.count(LET_OLD)
h = h.replace(LET_OLD, LET_NEW)

# 4) a slim preview banner under the header (no new colour: the house hairline + platinum text)
BANNER = '<p class="pep-preview-banner" role="note">PREVIEW FOR REVIEW: sign-ups and checkout do not send anything yet.</p>\n'
CSS = '''<style data-pep-src="v4b/2026-11-30.css">
/* Owner pick B (30 Nov 2026): keep the new rail; no gold glint on the wordmark; cards clear (brand-lock); the one blue core. */
.pep-header-brand::after { display: none !important; }
[data-module="standard"] { --pep-standard-ramp: linear-gradient(180deg, #f9fdff 0%, #dbeaf8 20%, #8da3b8 38%, #304055 48%, #cfe6ff 56%, #f6fbff 65%, #8295aa 82%, #e8f4ff 100%); }
.pep-hero-card::before, .pep-hooks-room .pep-hooks-glass { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: transparent !important; }
.pep-preview-banner { position: relative; z-index: 2; margin: calc(var(--pep-review-header-clearance, 88px) + 4px) auto -40px; max-width: 760px; padding: 8px 16px;
  text-align: center; font-size: 12px; letter-spacing: .14em; color: #cfe6ff; border-top: 1px solid rgba(207,230,255,.22); border-bottom: 1px solid rgba(207,230,255,.22); }
</style>
</head>'''
assert h.count('</head>') == 1
h = h.replace('</head>', CSS)
anchor = '<section data-module="hero" id="top"'
assert h.count(anchor) == 1
h = h.replace(anchor, BANNER + anchor)
ix.write_text(h)

# research page: same consent split + letter photo + same card/banner CSS
ra = V / 'research-areas/index.html'; t = ra.read_text()
RA_OLD = """              <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may email me GRACE'S LETTER each month and PEPTICITY news. I can unsubscribe any time.</span>
            </label>"""
RA_NEW = """              <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may email me GRACE'S LETTER each month. I can unsubscribe any time.</span>
            </label>
            <label class="pep-hooks-consent">
              <span class="pep-hooks-tick"><input class="pep-hooks-check" type="checkbox" name="consent_news" data-consent="news"></span>
              <span class="pep-hooks-consent-text" data-consent-text>Yes, PEPTICITY may also email me PEPTICITY news. I can unsubscribe any time.</span>
            </label>"""
assert t.count(RA_OLD) == 1
t = t.replace(RA_OLD, RA_NEW)
i = t.index('id="letter" aria-labelledby'); j = t.index('<div class="pep-hooks-copy">', i); k = j + len('<div class="pep-hooks-copy">\n          ')
fig = ('<figure class="pep-photo" aria-hidden="true"><img src="../assets/photos/letter-1600.webp" srcset="../assets/photos/letter-900.webp 900w, ../assets/photos/letter-1600.webp 1600w" '
       'sizes="(max-width: 800px) 92vw, 46vw" width="1600" height="905" alt="" loading="lazy" decoding="async"></figure>\n          ')
t = t[:k] + fig + t[k:]
t = t.replace('</style>', '.pep-header-brand::after { display: none !important; }\n.pep-hooks-room .pep-hooks-glass { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: transparent !important; }\n</style>', 1)
ra.write_text(t)

# research-areas.js: record the optional news box in the payload
js = V / 'research-areas/research-areas.js'; s = js.read_text()
a = "        consent_sms: { given: false },\n        created_at: now\n      };"
assert s.count(a) == 1
s = s.replace(a, a + "\n      var news = form.querySelector('[data-consent=\"news\"]');\n      if (news) { var nt = news.closest('label') && news.closest('label').querySelector('[data-consent-text]'); payload.consent_news = news.checked ? { given: true, text: nt ? nt.textContent.replace(/\\s+/g, ' ').trim() : '', at: now } : { given: false }; }")
js.write_text(s)
print('ok', oh[:16], '->', nh[:16])
