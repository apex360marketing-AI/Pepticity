// Prints research-file/source.html to research-file/pepticity-research-file.pdf (Letter, one article per page, outline on),
// and pages 3-6 to research-file/brief-<area>.pdf (fix round, Nov 29 2026; round 2: brief disclaimer + PAGE 1 OF 1).
const { chromium } = require('playwright');
const OUT = process.argv[2], URL = process.argv[3] || 'http://localhost:8772/research-file/source.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.emulateMedia({ media: 'print' });
  const fit = await p.evaluate(() => [...document.querySelectorAll('.page')].map(pg => {
    const inn = pg.querySelector('.in'), foot = pg.querySelector('.foot');
    const kids = [...inn.children]; const last = kids.length ? Math.max(...kids.map(k => k.getBoundingClientRect().bottom)) : 0;
    const font = [...pg.querySelectorAll('h1,h2,h3')].map(h => getComputedStyle(h).fontFamily.split(',')[0]);
    return { page: +pg.dataset.page, contentBottom: Math.round(last), boxBottom: Math.round(inn.getBoundingClientRect().bottom), spare: Math.round(inn.getBoundingClientRect().bottom - last), overflow: last > inn.getBoundingClientRect().bottom + 0.5 };
  }));
  const fontOk = await p.evaluate(() => document.fonts.check('20px PepticityBlack', 'PEPTICITY'));
  console.log(JSON.stringify({ fit, fontOk, errs }, null, 0));
  const opt = { format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true, outline: true, tagged: true };
  await p.pdf({ path: OUT, ...opt });
  // the four one-page briefs (H72): pages 3 to 6 of the same print, each its own PDF beside the file
  const dir = require('path').dirname(OUT);
  // Round 2 (Rule 12): each brief carries its own short disclaimer at the foot and its own page count (PAGE 1 OF 1).
  // The change is made in the print DOM only, for that one print, then undone; source.html stays the 8-page file.
  const LEGAL = 'General information about published research. Not medical advice, and not an instruction for using any product. Nobody can promise a result, and we won\u2019t. In an emergency, call 911. In a mental-health crisis, call or text 9\u20118\u20118. You received this because you asked for it; unsubscribe from PEPTICITY emails using the link in any email. \u00a9 2026 [legal business name]. [Final legal copy to be approved by counsel.]';
  for (const [pg, area] of [[3, 'athletes'], [4, 'longevity'], [5, 'energy'], [6, 'recovery']]) {
    const fitB = await p.evaluate(([pg, legal]) => {
      const art = document.querySelector('.page[data-page="' + pg + '"]');
      art.dataset.saved = art.innerHTML;
      const nums = art.querySelector('.foot > span:last-child'); nums.textContent = 'PAGE 1 OF 1';
      const inn = art.querySelector('.in');
      const box = document.createElement('div'); box.className = 'brief-legal';
      box.setAttribute('style', 'position:absolute;left:0;right:0;bottom:0;border-top:1px solid var(--plat-1);padding-top:7px;');
      const para = document.createElement('p');
      para.setAttribute('style', 'margin:0;font-size:7.6pt;line-height:1.42;color:var(--plat-2);');
      const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      para.innerHTML = esc(legal).replace(/\[(legal business name|Final legal copy to be approved by counsel\.)\]/g, '<span class="tag">[$1]</span>');
      box.appendChild(para); inn.appendChild(box);
      const top = box.getBoundingClientRect().top;
      const kids = [...inn.children].filter(k => k !== box);
      const last = Math.max(...kids.map(k => k.getBoundingClientRect().bottom));
      return { page: pg, gap: Math.round(top - last), overlap: last > top - 4 };
    }, [pg, LEGAL]);
    console.log('brief', area, JSON.stringify(fitB));
    await p.pdf({ path: dir + '/brief-' + area + '.pdf', ...opt, pageRanges: String(pg) });
    await p.evaluate(pg => { const art = document.querySelector('.page[data-page="' + pg + '"]'); art.innerHTML = art.dataset.saved; delete art.dataset.saved; }, pg);
  }
  await b.close();
})();
