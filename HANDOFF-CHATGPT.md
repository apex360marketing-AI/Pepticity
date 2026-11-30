# PEPTICITY: hand-off to ChatGPT (30 Nov 2026)

Owner: Tyson. Client: Grace. Work from THIS branch (`chatgpt/v5-dialled`), folder `Pepticity preview/site/`.
Live review copy: https://apex360marketing-ai.github.io/Pepticity/pepticity-v5/ (noindex). Research page: /pepticity-v5/research-areas/

## What is in this version (do not undo)
- Native scrolling: no wheel/key takeover, no phone snap; THE STANDARD shows plain; THE LINEUP scrolls normally and settles on each vial. Phone: 30 swipes, 0 jumps, 0 throw-backs.
- 5 hooks: H70 GRACE'S LETTER (monthly), H71 THE PEPTICITY RESEARCH FILE (PDF), H72 one brief per research area, H73 TELL ME WHEN IT'S ON THE SHELF, H74 SAVE MY SHORTLIST. All forms say "Preview only" until a webhook is set in PEP_CONFIG.form.endpoint (also add that host to CSP connect-src).
- New page research-areas/ (ATHLETES, 55+, CELL ENERGY, TENDONS). No product names beside goal areas (Canadian C.01.044).
- research-file/: 8-page PDF + 4 one-page briefs, built from tools/v3/research-file.md with tools/v3/md2html.py + build-pdf.js. Footer says "draft for counsel review" until a lawyer signs off.
- 7 Higgsfield photos in assets/photos/, each beside a sign-up. Spend log: tools/v4/higgsfield-spend-log.md.
- Owner pick B: new rail kept; glint is PLATINUM CHROME (never gold); all cards clear (0% fill, no blur); ONE BLUE #2a78ff (core #cfe6ff).
- The 10 products still with counsel are in PEP_CONFIG.hidden (not shown).
- Newsletter consent split: letter box required, news box optional.
- Preview banner under the header. Frame guard and hash CSP on both pages.

## Rules you must keep
- index.html has a hash CSP: any edit to an inline <script> needs its sha256 recomputed in the CSP meta (see tools/v5/apply_v4b.py for how). New JS goes in external files.
- Brand check: `node tools/brand-audit.js <url>` in the main repo. Current result: only "MENU not built from the menu-58 picture" (the owner chose the new rail).
- Imagery only via Higgsfield. Small exact edits only. No product names next to goals; no doses; no outcome claims.

## Still open (owner / Grace)
- Webhook address for sign-ups; Grace's legal business name, shipping, returns, contact; e-transfer email.
- Videos: idea #1 "Meet PEPTICITY" (10-15 s, ~160-240 credits) and #4 laser-engraved card. Not made yet.
- New vial set (26 Nov, Higgsfield): Epitalon, GHK-Cu, KPV only; owner reviewing.
