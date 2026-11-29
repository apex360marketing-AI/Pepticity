# FIX ROUND: confirmed blockers (29 Nov 2026)

Working copy: scratchpad/v3 (served at http://localhost:8772/). Backup before the round: audit/v3/fix/v3-before/.
Edit scripts (exact replacements with counts checked, CSP re-hashed by script): audit/v3/fix/tools/edit_store.py, edit_more.py, edit_ra.py, edit_rajs.py, csp.py.

## What changed

1. **Research-areas GROUND FAIL** (research-areas/index.html, inline ground script). `mount()` now runs 1.5 s after `load` (`function later() { setTimeout(mount, 1500); }`), like the store. CSP hash re-computed for the exact text: `RnTuvnA0...oP3I=` -> `LnDXFP4dojXlKd7bkH/0bOsbSN3dWgfbn0Y3KU8pyNo=`. This is not the hash in the brief because the indentation is different; it was checked against the file.
2. **Empty GRACE'S LETTER panel after SEND** (index.html, `<style data-pep-src="hooks-more/2026-11-29.css">`). Added `.pep-hooks-sheets .pep-hooks-step { animation: none; }`. CSS only.
3. **Phone scroll in THE LINEUP** (index.html, lineup.js inline). Added a `fingerDown` flag: window touchstart/touchend/touchcancel listeners, passive and capture. touchend also calls `settleSoon()`. `settleSoon`'s `again()` waits 130 ms and tries again while a finger is down. CSP: `VNThtYZY...W0Ic=` -> `fkxDHZp6PVrWm0ctJ2aUbFUtbCp88Uor6LdHcwLCIfg=`.
4. **Research file: only the no-names edition is published.**
   - audit/v3/pdf/research-file.md was rewritten as the no-names edition. The named draft is saved as audit/v3/pdf/research-file-named-draft.md.
   - The named PDF and its source.html were moved out of the served folder to audit/v3/fix/named-draft-not-served/.
   - The new text has:
     - no compound or product names
     - no COMING SOON label
     - no "WHAT THIS FILE LEAVES OUT" list
     - no study summaries or conditions
     - no clinician, prescription or pharmacy lines
     - no "Research use only"
     - no [VERIFY] tags
     - no McMaster quote
   - The p2 sentence and the p8 lines are the exact wording from the brief.
   - The disclaimer now says "Get your own medical advice before making any health decision."
   - The rule-6 line is the exact wording from the brief.
   - The area pages are built from the research-areas page copy. ATHLETES carries the exact WADA note.
   - Page 7 is now WHAT A LABEL DOES AND DOES NOT MEAN, followed by SOURCES.
   - Citations kept were opened on 29 Nov:
     - Health Canada advisory of 2026-04-09: wording confirmed on recalls-rappels.canada.ca.
     - FDA warning letters of 2026-08-24: fda.gov refused the automated fetch (401). The wording was confirmed through a law-firm alert that quotes the letters. **Open the FDA page once before sending.**
   - Removed because it could not be checked: the FDA "could not confirm what labels said" purity line.
   - Rebuilt with audit/v3/fix/pdf/md2html.py and build-pdf.js: research-file/pepticity-research-file.pdf (8 pages) and source.html. A text scan of the PDF found none of 36 banned terms (names, VERIFY, clinician, prescri, pharmac, research use only, COMING SOON, catalogue...).
5. **One single-page PDF per area (H72 honesty, option 1).**
   - New files: research-file/brief-athletes.pdf, brief-longevity.pdf, brief-energy.pdf, brief-recovery.pdf (pages 3 to 6 of the same print).
   - research-areas.js: OPEN THE BRIEF now links to `../research-file/brief-<area>.pdf`. The sheet copy "One page from THE PEPTICITY RESEARCH FILE" is now true.
6. **Draft links behind the preview gate.**
   - The links: store door 03 OPEN THE RESEARCH FILE; research-areas H71 row; H72 OPEN THE BRIEF.
   - Each now carries `data-gate="preview" hidden`. The store's door link also has `data-preview-link`, which hooks-more.js uses to show it in preview only. research-areas.js shows `[data-gate="preview"]` only when `data-pep-preview="true"`.
   - Success lines now read "PEPTICITY will email the file to you when it is ready." For H72: "...the brief to you when it is ready."
   - The store door comment was corrected: it no longer says the PDF names no product.
7. **H71 copy.**
   - index.html door line: "...and how to read the strength of published evidence. No product names, no promises and no advice."
   - research-areas H71: "All four research areas, and how to read the evidence, in one PDF. No product names."
8. **Rule 7: privacy link on every new form.**
   - Forms changed: store H74, H71 door, H70 sheet and H73 sheet; research-areas H71, H70 and H72.
   - Fine print is now: "For adults. Sent by PEPTICITY, [FROM GRACE: legal business name], only to send what you asked for. Your details never go to ad platforms." It is followed by the existing footer key: `<button class="pep-footer-link" ... data-sheet-open="privacy">READ THE PRIVACY PROMISE</button>`.
   - Store: hooks-more.js delegates the click. It closes the form's own dialog first, then clicks the footer's own PRIVACY key, so footer.js is unchanged.
   - Research-areas: research-areas.js footer() now wires every `[data-sheet-open]` on the page. A dialog the key sits in closes first.
9. **Privacy sheet, WHAT WE COLLECT** (both pages): the exact wording from the brief, which now covers the research file, research brief, GRACE'S LETTER, shelf alert, shortlist and the research-area interest.
10. **H74 consent.**
    - `data-required`, aria-describedby and the "Tick the box..." error were removed.
    - The box now reads "Yes, PEPTICITY may also email me PEPTICITY news. I can unsubscribe any time." It is unticked and optional.
11. **H73 consent.**
    - The required box now reads "Yes, PEPTICITY may email me once when [name] is on the shelf. I can unsubscribe any time."
    - A new optional, unticked box (`data-consent="news"`): "Yes, PEPTICITY may also email me PEPTICITY news. I can unsubscribe any time."
    - hooks-more.js records it on its own as `consent_news`. When there is a news box, the member marker follows that box, not the alert box.
12. **Rule 12.** "[counsel to confirm: final legal copy]" was changed to "[Final legal copy to be approved by counsel.]" in the research-areas footer and the index.html footer.
13. **Frame guard on the store.**
    - New file assets/frame-guard.js (same code as research-areas.js), loaded non-deferred early in `<head>`. Added `<style data-pep-src="frame-guard.css">html[data-pep-framed] body { display: none; }</style>`. No CSP change.
    - Note: the store already had a guard (R2SEC/R3SEC in the core inline script: inert, plus an opaque cover dialog with "Open PEPTICITY in its own tab"). The audit's search missed it because it uses `win.top`.
    - The cover is a child of `<html>`, not of `<body>`, so it still shows. Framed now: body hidden, and the cover link is the only thing that can be pressed.

## Proof (all on 8772 after the edits)
- **CSP:** every inline script hash is listed (store 19/19; research-areas 1/1). One unused store hash was already there before this round (`gh7NRJ7M...`). No CSP violations or page errors in any run.
- **Brand audit, research-areas:** GROUND at rest 0.000% PASS; pointer light PASS (2446 lit px, 0 outside the circle). 4 FAILs (ONE BLUE x2, MENU x2), the same as the reference. The new GROUND FAIL is gone.
- **Brand audit, store:** 6 FAILs, the same as the baseline (ONE BLUE 5 colours x2, CLEAR CARDS 2 x2, MENU x2). No new FAIL.
- **Phone touch, 30 real CDP swipes from #founder-card (qa/touch.js):**
  - before (backup copy): 2 dead swipes
  - after, run 1: 0 dead swipes, 0 jumps, 0 throw-backs
  - after, run 2: 0 dead swipes, 0 jumps, 0 throw-backs
  - stuck3.js, 12 swipes in the lineup: every y path climbs steadily, with no throw-back while the finger is down.
- **Forms, desktop and phone (audit/v3/fix/qa/forms.js -> forms-after.txt):**
  - H70 done step opacity 1 at 1.5 s, with the preview line showing.
  - Privacy key inside H70: the letter sheet closes, then the privacy sheet opens with the new WHAT WE COLLECT text.
  - H73: sending is blocked until the required box is ticked; the news box is optional; the done step shows.
  - H74: no box is required.
  - H71 door done: the new line, the link shows in preview, PDF returns 200 application/pdf.
  - Research-areas: H71 done shows the link; H72 links to brief-energy.pdf (200); the privacy key in the brief sheet works.
- **Live build (preview off):** the store door link and both research-areas links are hidden (gates-after.txt).
- **Framed from 127.0.0.1:8790:** store data-pep-framed=true, body display none, cover link on top. Research-areas framed=true, body none. Unframed store: no attribute, body block.
- **Screenshots:** audit/v3/fix/qa/shots/ (cmp-desk.png, cmp-phone.png, door-desk.png, door-phone.png, door-desk-before.png). PDF contact sheet: audit/v3/fix/pdf/contact.png.

## Left for the owner or counsel (not changed)
- The done headings "YOUR RESEARCH FILE IS READY." / "YOUR BRIEF IS READY." now sit above "...when it is ready." Small wording clash; owner's call.
- The H73 sheet still shows product names (e.g. "HGH · COMING SOON") in the preview build. This was there before and is the names switch, not part of this round.
- The no-names PDF still carries "PREVIEW DRAFT FOR COUNSEL REVIEW · NOT FOR DISTRIBUTION" and stays behind the preview gate until counsel clears it.
- The `data-brief-page` attributes are still on the research-areas keys. Nothing uses them now; they do no harm.

---

# FIX ROUND 2 (29 Nov 2026, 19:10 UTC): research-areas wording, lineup links, PDF wording, brief disclaimer

Backups made before this round: fix/ra-index.before-round2.html, fix/research-file.before-round2/, fix/research-file.before-round2.md, fix/pdf/build-pdf.before-round2.js.
The store page (v3/index.html) was not touched in this round. Its last change was at 17:57, before this round started.

## Changes
1. **research-areas/index.html: area headings (Rules 1 and 2).** Changed both data-text and the face span.
   - "ATHLETES AND PERFORMANCE" -> "IF YOU TRAIN"
   - "55+ AND LONGEVITY" -> "IF YOU'RE 55+"
   - "ENERGY" -> "HOW CELLS MAKE ENERGY"
   - "RECOVERY" -> "HOW TENDONS WORK"
2. **research-areas/index.html: the line under each heading.** "Compounds researched in the context of X." -> "The field: X, in plain words." Done for growth-hormone biology, ageing biology, cellular energy (mitochondria) and connective-tissue biology.
3. **research-areas/index.html: chips and brief keys.**
   - Chip "ENERGY" -> "CELL ENERGY"; chip "RECOVERY" -> "TENDONS".
   - "SEND ME THE ENERGY BRIEF" / data-brief-title "THE ENERGY BRIEF" -> "SEND ME THE CELL ENERGY BRIEF" / "THE CELL ENERGY BRIEF".
   - "SEND ME THE RECOVERY BRIEF" / "THE RECOVERY BRIEF" -> "SEND ME THE TENDONS BRIEF" / "THE TENDONS BRIEF".
4. **research-areas/index.html: adjacency (C.01.044).** All four `<a class="pep-hooks-alt" href="../#lineup">SEE THE WHOLE LINEUP</a>` -> `<a class="pep-hooks-alt" href="#top"><span>GET THE RESEARCH FILE</span></a>`. #top is the intro room holding the H71 form. The header SHOP/PEPTIDES keys and BACK TO THE STORE were left as they were. The four room comments were updated to say there is no lineup link under a goal area. The inline script was not touched, so the CSP hash is unchanged.
5. **audit/v3/pdf/research-file.md (source text of the PDF).**
   - Cover line -> "IF YOU TRAIN · IF YOU'RE 55+ · HOW CELLS MAKE ENERGY · HOW TENDONS WORK".
   - The headings on pages 3 to 6 (and their PAGE markers) changed to the same four.
   - The line under each heading -> "The field: ... , in plain words." On page 5 it is "The field: cellular energy (mitochondria, the parts of each cell that make energy), in plain words."
   - Page 2, Rule 6: "...and what the labels on research products do and do not mean." -> "...and what a lab-chemical label does and does not mean."
   - Page 2, sameness wording: the ladder row now reads "A branded medicine is approved somewhere, for one specific condition. That approval covers only that branded medicine, for that condition, and no other product, person or purpose."
6. **Brief disclaimer and page count (Rule 12), in fix/pdf/build-pdf.js.**
   - Before each brief is printed, the script adds this line at the foot of that page, in the print DOM only: "General information about published research. Not medical advice, and not an instruction for using any product. Nobody can promise a result, and we won't. In an emergency, call 911. In a mental-health crisis, call or text 9‑8‑8. You received this because you asked for it; unsubscribe from PEPTICITY emails using the link in any email. © 2026 [legal business name]. [Final legal copy to be approved by counsel.]"
   - It sits above a hairline, in grey (--plat-2), at 7.6pt. The two placeholders use the existing .tag style.
   - The running footer for each brief is set to "PAGE 1 OF 1".
   - The page is put back as it was after each print, so the 8-page file is unchanged by this step.
7. **fix/pdf/source.tpl.html: one CSS line.** `.p1 .cover-line { text-wrap: balance; }`. The longer cover line had left "WORK" alone on a second line. It now breaks into two even lines. This affects the cover line only and changes no colour, font or size.
8. **Rebuilt** research-file/source.html (md2html.py), pepticity-research-file.pdf (8 pages) and brief-athletes/longevity/energy/recovery.pdf (1 page each).

## Proof
- **PDF text scan** of all 5 PDFs found none of: researched, research product(s), active ingredient, performance, longevity, lineup, "OF 8" in a brief.
  - Each brief has "PAGE 1 OF 1", "call 911", 9‑8‑8 and "[Final legal copy to be approved by counsel.]".
  - The full file still has PAGE n OF 8 and its page-8 IMPORTANT block.
- **PDF fit:** no page overflows. The brief disclaimer clears the content above it by 491 to 563 px on every brief. PepticityBlack is loaded and there are no console errors. Contact sheet: fix/pdf/round2/contact.png. Close-up of a brief: fix/pdf/round2/hi-long-1.png.
- **research-areas in a browser** (fix/qa/round2/check.js), desktop 1440 and phone 390:
  - The four headings read as above, and data-text matches the face.
  - No heading spills out of its column. HOW CELLS MAKE ENERGY and HOW TENDONS WORK wrap to two lines.
  - The page text no longer contains "researched in the context", PERFORMANCE, LONGEVITY or LINEUP.
  - All four second keys are href="#top" "GET THE RESEARCH FILE". Clicking one lands on #top with the H71 form in view.
  - The CELL ENERGY key opens the sheet titled "THE CELL ENERGY BRIEF", linking to ../research-file/brief-energy.pdf.
  - 0 console, CSP or page errors.
  - Screenshots: fix/qa/round2/{athletes,longevity,energy,recovery,sheet-energy}-{desk,phone}.png.
- **CSP:** research-areas has 1 inline script and its hash is still listed.
- **Brand audit, research-areas** (fix/qa/round2/brand-research-areas.txt): 4 FAILs (ONE BLUE x2, MENU x2). This is the same as before the round, and there is no new FAIL. GROUND, CLEAR CARDS, TYPE, SHAPES and PIXELS all PASS.

## Left alone (outside these blockers)
- The intro chip "ATHLETES" and the button "SEND ME THE ATHLETES BRIEF" / "THE 55+ BRIEF" are unchanged. They were not in the blocker list.
- On page 5 the heading "HOW CELLS MAKE ENERGY" now matches its third entry title, "HOW CELLS MAKE ENERGY". On the web page it also matches fact 03. The wording was as specified; whether to rename the entry or the fact is the owner's call.
- The store's menu drop-down heading "PERFORMANCE" is locked brand (CLAUDE.md) and was not touched.
