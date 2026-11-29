# BUILDER A CHANGELOG (29 Nov 2026)

Working copy: `scratchpad/v3/` (served at http://localhost:8772/). Reference `scratchpad/fixed/` was not touched.
Backups taken before edits: `audit/v3/build-a/index.before.html`, `audit/v3/build-a/founders.before.js`, `audit/v3/build-a/ext-before/*`.
Edit scripts (exact old -> new strings, each asserted unique): `audit/v3/build-a/tools/e1.py` to `e14.py`. CSP re-hash tool: `tools/rehash.py`.

## 1. SCROLL FIXES

| # | File | What | Why |
|---|---|---|---|
| 1 | index.html, standard.js (inline) | `var want = false;` in apply() | The scroll scene's CSS was retired, so the scene had 162px to run in: the sentence sat dim, then the block vanished and left an empty screen. Now the plain layout shows (as with reduced motion): fully lit sentence plus the PEPTICITY word. Checked: sentence opacity 1 and word visible at 0/300/600/900px into the section (it was 0 before). |
| 2 | index.html, lineup.js (inline) | onWheel: inside the held stretch the block from `p = newPush(...)` to `push(p.dir, true)` became `return;` | The lineup no longer swallows the wheel or the trackpad's coasting. onScroll still moves the stage to the nearest case and settleSoon lands on it. Checked: wheel events inside the zone blocked 0 of 6 (was 6 of 6). |
| 2 | index.html, lineup.css | Removed `[data-held][data-pinned] .pep-lineup-stage { touch-action: pinch-zoom; }` | Fingers can pan while the stage is held. Checked: touch-action is now `pan-y pinch-zoom` (was `pinch-zoom`). |
| 2 | index.html, lineup.js | Removed `if (e.repeat) { e.preventDefault(); return; }` | Holding an arrow key is no longer blocked. |
| 3 | index.html, lineup.js | In onScroll: `if (mqTouch && mqTouch.matches) { door = -1; }` | A finger's own scroll into the lineup is not written back at the door (stopped dead / pulled back 87px). |
| 4 | none | not needed | Item 2 takes away the swipe step that called leave(). |
| 5 | index.html, lineup.js | Entering glide: a new push is no longer queued (`newPush(...); gest.used = true; return;`) | Stops the extra 288px jump that skipped the opening picture. |
| 6 | index.html, lineup.js | The `wheel` listener {passive:false, capture:true} is added only while the lineup track is within one screen (IntersectionObserver, rootMargin '100% 0px') and removed outside | The rest of the page (founder card engraver, 3D P) scrolls without waiting for scripts. Checked with CDP getEventListeners: none at the founder card, active+capture near the lineup (was active+capture everywhere). |
| 7 | none | not needed | Item 2 makes header/beacon and stage behave the same (all native). |
| 8 | index.html, r4/founders.css | `.pep-fr-stage canvas { ...; width: 0; height: 0; }` | The engraver canvases no longer render at 300x150 before engrave.js sizes them (it sets inline sizes). Checked: layout shift near the founder card 0.0056 -> none. |
| 9 | assets/founders/founders.js | `block: 'center'` -> `'nearest'` at both scrolls; position saved after the first move, the return scroll is skipped if the visitor has scrolled since | ENGRAVE MY CARD moved the page 344px by itself, then again 900ms after. Checked: 2713 -> 2369 before; now 2713 -> 2664 and no return jump. |
| 10 | index.html, core/governor.js (inline) | `if (mode !== 'wheel') { return; }` at the top of remeasure() | The inactive governor no longer re-measures on every resize tick. |

## 2. AUDIT FIXES

| # | File | What | Why / check |
|---|---|---|---|
| D1 | index.html | FIND YOUR PICKS done step: added `<p class="pep-hooks-next pep-fix-preview">Preview only: nothing was sent yet.</p>` | Success screen claimed sends. Note: the existing rule `.pep-fix-preview + .pep-hooks-next {display:none}` now hides the next line ("And you're in the FOUNDERS RESERVE."), the same pattern the other done screens already use. |
| D2 | index.html | FIRST ACCESS done step: same preview line after the heading | Same. It hides "You're in the FOUNDERS RESERVE. [texts too]" in preview, as the pattern does. |
| D3 | index.html | SHARE link step (after the data-joined-line) and the hidden twin form's done step: same preview line | Same. |
| D4 | index.html (new block fixes/2026-11-29b.css) | `@media (max-width:899px){#founder-card .pep-fr-consents{order:1}#founder-card .pep-fr-right{order:2}}` | Phone: consent boxes now 22px under SEND MY CARD (were 849px below). Desktop unchanged. Note: CSS order does not change keyboard Tab order; that part of D4 is NOT fixed. |
| D5 | index.html, hooks.js (inline) | update(): the exit card is not closed while its done step shows | The GRACE'S LETTER exit card vanished within 300ms of a send. t6.js: the exit card opens, a send shows YOU'RE IN + the preview line, it is still on 2.5s later, and Esc closes it. The audit's exact page shift was not reproduced here (the reference kept the card in this run too), so this is a guard. |
| D6 | assets/shared-buttons.css | `.pep-lineup-add`: `display:inline-grid !important; place-items:center; --pep-button-padding:8px 10px; letter-spacing:.08em` ; SKIP word letter-spacing .06em | Real cause found: the shared flex box put the hidden ADDED word beside the label, so ADD TO CART wrapped to 3 lines. The audit's suggested nowrap rule made the price bar overlap the key, so it was NOT used. Checked: ADD TO CART on one line inside its shape; SKIP FORWARD 166/160 -> 160/160. |
| D7 | index.html | Cart join link label wrapped in one `<span>` | Was 3 columns with the 10 stranded; now one centred 2-line label. Wording unchanged. |
| D8 | index.html | `overflow-wrap: normal` on `.pep-header-item` and `.pep-lineup-item-name`; phone (<=520px) letter-spacing .06em / 13px | Checked: mid-word breaks RETATRUTIDE, TESAMORELIN, 5-AMINO-1MQ, GLUTATHIONE -> none. |
| D9 | index.html, header.js (inline) | Click handler: `setDrop(hovAt && dropOpen() ? true : !dropOpen()); hovAt = 0;` | Hover, wait, click no longer closes the PEPTIDES menu. Checked: drop-open true, aria-expanded true (was false/false). |
| D10 | none (tried, reverted) | `anyAskInView(0)` was tried and measured: the phone bar still had no place (every phone position has a room, a door form or THE LINEUP in view). Reverted so no dead change ships | Needs Tyson's call: let the bar show over THE LINEUP (it would sit over the lineup's bottom controls) or leave H68 as is. |
| D11 | assets/ambient/hero-scrub.js; index.html | Frame sheets load after window load; `fetchpriority="high"` on the KPV still image | The 2.9MB turntable sheets no longer compete with the LCP picture. Not re-measured on a throttled profile here. |
| D12 | index.html (+ CSS) | Lighting key: `tabindex="-1" aria-hidden="true"`, `pointer-events:none` | It did nothing. Glow kept. |
| D13 | assets/site-intro/intro.css, intro.js | `object-fit: cover`; `?intro` replays the intro | No letterbox bars. |
| D14 | index.html (fixes/2026-11-29b.css) | Cart count, STEP 1 OF 2, OF 28, TALK WITH PEP (phone) at least 12px | Checked: all 12px (were 10.08/11.16/11.52/10). |
| D15 | none | SKIPPED | Hiding REFER A FRIEND before joining changes the visible HOW YOU EARN IT layout: owner decision. |
| D16 | index.html (fixes/2026-11-29b.css) | Phone: `.pep-fr-choice span` letter-spacing .08em; `.pep-header-brand` min-height 44px | Brand link 43 -> 44px (it is the invisible hotspot over the menu-58 picture; nothing visible changes). |
| D17 | see section 4 | GRACE'S LETTER now has a permanent footer key | |

## 3. SECURITY HARDENING

| # | File | What | Why |
|---|---|---|---|
| S1 | index.html | Deleted the last inline `<script>` (root-path `import("/assets/review-notes/notes.js")`) and its hash `sha256-DD0m...` from the CSP | On GitHub Pages that path left the repository; anyone could open the review bar with ?review=1. assets/review-notes/ is still on disk but nothing loads it (leave it out of the publish). |
| S2 | none | Owner decision | Visible [FROM GRACE] / counsel placeholders and the HIDE BEFORE LAUNCH band: left as they are. |
| S3 | index.html, config.js (inline) | Reworded the 5 legal/staff comment lines (lawyer, counsel review, [counsel to confirm], "Jeff's skills: recommend delist", "until a lawyer clears that item in writing") | Comments only; no data changed. Comment stripping in a publish copy is not done here (release step). |
| S4 | index.html | `data-ghl-form` -> `data-form-name` on all 10 forms and in the 2 getAttribute calls (doors.js, hooks.js) | The CRM's name is gone from the markup. The payload key stays `form`. New forms use `data-form-name` too. |
| S5 | index.html (CSP) | Removed `https://cdn.jsdelivr.net/npm/three@0.185.1/` and hash `sha256-by3M...` | Preview CDN fallback is out. The local import map hash (gh7N...) stays; 3D still loads from vendor/three (status ready, 0 CSP reports). |
| S6 | index.html, hero.js and hooks.js (inline) | First lines of post(): `if (!endpoint) return flags.PREVIEW ? resolve(null) : reject('no endpoint')`, plus a https-only check | A live page with no endpoint can no longer say "you're in". Preview behaviour is unchanged. Release gate still needed: add the endpoint's origin to connect-src at launch. |
| S7 | review/numerals/index.html; review/colour-controls/index.html | numerals: noindex, referrer and the colour-controls CSP; colour-controls: referrer meta | Do not publish review/ with the store anyway. |
| S8 | none | Optional: skipped | Moving the frame guard into the head needs care with the cover dialog; accepted as is. |
| S9 | assets/founders/founders.js | The referral code (pep_ref_v1) is only made when the visitor opens REFER A FRIEND (refURL()), never on page load | No lasting ID for every visitor. A code already stored is still used. |
| S10, S11 | none | Owner decisions (own domain with real headers; PREVIEW false only at launch) | |

CSP re-hashed for every changed inline script: config.js, header.js, hero.js, standard.js, lineup.js, doors.js, hooks.js, governor.js. Policy now has 20 hashes for 19 inline scripts plus the runtime local import map. Check: every inline script hash matches, 0 `securitypolicyviolation` events at 1440x900 and 390x844.

## 4. NEW HOOKS (spec sections 3.1 to 3.6)

| Hook | File | What |
|---|---|---|
| H71 THE PEPTICITY RESEARCH FILE | index.html | DOOR 03 after DOOR 02 in FOR THE LAB (spec markup, `data-form-name="research-file"`). Wired by the existing doors.js (no new JS). Optional unticked box. Done step: preview note + OPEN THE RESEARCH FILE (`research-file/pepticity-research-file.pdf`, 200) + SEE THE RESEARCH AREAS (`research-areas/`, 200) + SEND A NEW REQUEST. Layout change from the spec: three across at 1440 clipped the 3D door names ("DOCUMENT", "PEPTICITY"), so the row stays two across and DOOR 03 spans the full row under it at 900px and up (live build: 01 + 03 side by side, unchanged rules). |
| H70 GRACE'S LETTER | index.html | Footer keys added after CONTACT: GRACE'S LETTER (opens the sheet) and THE RESEARCH AREAS (`research-areas/`). Footer is now 3 across x 2 rows (desktop), 2 across x 3 rows (phone). Sheet `#pep-letter-sheet` (smoked glass `.pep-fr-dialog`), required unticked box. |
| H73 TELL ME WHEN IT'S ON THE SHELF | index.html | COMING SOON template now wraps the plate in `.pep-lineup-outbox` with the lineup's own `.pep-lineup-restock` key "TELL ME WHEN IT ARRIVES" (restock gate). Shows on HGH (13) and IGF-1 LR3 (16). Sheet `#pep-shelf-sheet` with the catalogue name (e.g. IGF-1 LR3). Also opens on `ask:restock` (SOLD OUT, state out). |
| H74 SAVE MY SHORTLIST | index.html | Form inside `#picks [data-result]` after the H64 form, shown only while H64 shows its MEMBER step. Payload `picks` = catalogue size ids (checked: epitalon-10mg, aod-9604-5mg, mots-c-10mg). Hidden on START AGAIN. |
| sheets root | index.html | `<div data-module="hooks" data-hooks="sheets" class="pep-hooks-sheets">` after `<!-- HOOKS:END overlays -->`. |
| CSS | index.html | New block `hooks-more/2026-11-29.css`: the three-door row rule, the sheets root, and eyebrow padding so "IGF-1 LR3 · COMING SOON" does not run under CLOSE on phones. |
| JS | assets/hooks-more.js (new) + `<script src="assets/hooks-more.js" defer>` | Shared by the store and research-areas/. Delegated events only. Validation (house regex, on blur), required boxes, 750/450ms submit morph, preview line, payload per spec (consent_email record, interest for H72 only), flow marker only after a ticked box, PEP.track with hook/slot/sku/kind only, Esc/CLOSE resets the form and returns focus, COMING SOON keys follow the restock gate and mirror the case's Tab order. No CSP change needed ('self'). |

## 5. VERIFICATION (scripts in audit/v3/build-a/)

- t1.js: 0 page errors, 0 CSP violations, all 16 modules ready, at 1440x900 and 390x844.
- t3.js (both sizes, all PASS): H71 unticked box, empty email error, sends with the optional box unticked, preview note; H70 opens on click, focus on title, bad email error, required box blocks, done + preview line, Esc closes, focus back on the key, form reset unticked; H73 key visible, sheet opens with IGF-1 LR3, required box blocks, done + preview line, CLOSE; H74 shows for a member, done + preview line, hidden after START AGAIN; dataLayer holds no email and no interest.
- t8.js (research-areas/, other builder's page using hooks-more.js): 4 brief keys, sheet opens with THE ATHLETES BRIEF, sends with the optional box unticked, link `../research-file/pepticity-research-file.pdf#page=3`, Esc closes, 0 CSP reports, 0 errors.
- Brand audit `node tools/brand-audit.js http://localhost:8772/` vs the reference 8771 (audit/v3/build-a/brand-8771.txt): the identical 6 baseline FAILs (MENU x2, ONE BLUE gold sweep + #d1edff x2, CLEAR CARDS hero card + hooks glass x2). No new FAIL. PIXELS warm 0.000%, violet 0.000%, GROUND pass.
- BEFORE/AFTER screenshots at the same scroll positions: `audit/v3/build-a/shots/*-before.png` / `*-after.png` (standard, standard-mid, doors, footer, founder, picks at 1440 and 390), plus cmp-*.png, combo-*.png, sheet-*.png, lineup-soon-*.png, picks-member-*.png, door3-done-1440.png, combo-d6.png, combo-d6d7.png, combo-phone.png.
- Page height: desktop 16945 -> 17493, phone 18448 -> 19103 (DOOR 03). No horizontal overflow (scrollWidth = viewport).

## 6. NOT DONE / FOR TYSON

- D4 keyboard order (CSS order cannot fix it; needs a markup move inside the founder card).
- D10 phone bar: show it over THE LINEUP, or leave it.
- D15 REFER A FRIEND before joining.
- S2, S8, S10, S11 and the S6 connect-src step at launch.
- The static "Preview only" lines (D1-D3 and the ones already on the page) must be removed or hidden in the live build: release gate.
- Item 2 changes the lineup's feel (free scroll with snap to the nearest case instead of one case per push). The old one-push stepping can be brought back by restoring the onWheel block from index.before.html.
