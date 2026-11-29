import re, html, sys
SRC = sys.argv[1]; OUT = sys.argv[2]
md = open(SRC, encoding='utf-8').read()
# drop the internal note (first HTML comment, not a PAGE marker)
md = re.sub(r'<!--\s*\nINTERNAL NOTE.*?-->\s*', '', md, count=1, flags=re.S)
parts = re.split(r'<!--\s*PAGE\s+(\d+)\s*:\s*(.*?)\s*-->', md)
pages = []
for i in range(1, len(parts), 3):
    pages.append((int(parts[i]), parts[i+1], parts[i+2]))
TOTAL = len(pages)

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    # flag tags: [VERIFY], [VERIFY authors], [year: VERIFY], [VERIFY in ...], placeholders
    s = re.sub(r'\[([^\]]*VERIFY[^\]]*)\]', r'<span class="tag">[\1]</span>', s)
    s = re.sub(r'\[(legal business name|phone number|email address|Final legal copy to be approved by counsel\.)\]', r'<span class="tag">[\1]</span>', s)
    s = s.replace('"', '&#8221;')
    return s

def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

def block(body, n):
    lines = body.strip().split('\n')
    # strip trailing page separator
    while lines and lines[-1].strip() in ('---', ''):
        lines.pop()
    out = []; i = 0; in_ul = False
    def close_ul():
        nonlocal in_ul
        if in_ul: out.append('</ul>'); in_ul = False
    entry_open = False
    def close_entry():
        nonlocal entry_open
        if entry_open: out.append('</section>'); entry_open = False
    while i < len(lines):
        l = lines[i].rstrip()
        if not l.strip():
            close_ul(); i += 1; continue
        if l.startswith('### '):
            close_ul(); close_entry()
            t = l[4:].strip()
            out.append('<section class="entry"><h3 id="%s">%s</h3>' % (slug(t), inline(t))); entry_open = True
        elif l.startswith('## '):
            close_ul(); close_entry()
            t = l[3:].strip()
            out.append('<h2 id="%s">%s</h2>' % (slug(t), inline(t)))
        elif l.startswith('# '):
            close_ul(); close_entry()
            out.append('<h1>%s</h1>' % inline(l[2:].strip()))
        elif l.strip() == '---':
            close_ul(); close_entry(); out.append('<hr>')
        elif l.startswith('|'):
            close_ul()
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            hdr, body_rows = rows[0], [r for r in rows[1:] if not re.match(r'^-+$', r[0])]
            t = ['<table><thead><tr>' + ''.join('<th>%s</th>' % inline(c) for c in hdr) + '</tr></thead><tbody>']
            for r in body_rows:
                t.append('<tr><td class="lvl">%s</td><td>%s</td></tr>' % (inline(r[0]), inline(r[1])))
            t.append('</tbody></table>'); out.append(''.join(t)); continue
        elif l.startswith('- '):
            if not in_ul: out.append('<ul>'); in_ul = True
            out.append('<li>%s</li>' % inline(l[2:]))
        else:
            close_ul()
            cls = ''
            if l.strip() == '**PEPTICITY**':
                out.append('<p class="sign">PEPTICITY</p>'); i += 1; continue
            if n == 1:
                cls = ' class="cover-line"'
            out.append('<p%s>%s</p>' % (cls, inline(l.strip())))
        i += 1
    close_ul(); close_entry()
    return '\n'.join(out)

AREA = {3: 'athletes', 4: 'longevity', 5: 'energy', 6: 'recovery'}
body = []
for n, title, content in pages:
    inner = block(content, n)
    if n == 1:
        inner = '<img class="wordmark" src="../assets/glass/wordmark.webp" alt="PEPTICITY">\n<i class="rule" aria-hidden="true"></i>\n' + inner
    pid = AREA.get(n, 'page-%d' % n)
    foot = ('<footer class="foot"><span>PREVIEW DRAFT FOR COUNSEL REVIEW &middot; NOT FOR DISTRIBUTION &middot; 2026 PEPTICITY &middot; '
            '<span class="tag">[legal business name]</span></span><span>PAGE %d OF %d</span></footer>') % (n, TOTAL)
    body.append('<article class="page p%d" id="%s" data-page="%d">\n<div class="in">\n%s\n</div>\n%s\n</article>' % (n, pid, n, inner, foot))

tpl = open(sys.argv[3], encoding='utf-8').read()
open(OUT, 'w', encoding='utf-8').write(tpl.replace('<!--PAGES-->', '\n'.join(body)))
print('pages', TOTAL)
