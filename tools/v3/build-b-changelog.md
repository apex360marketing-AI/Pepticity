# BUILD B CHANGELOG (29 Nov 2026)

Scope: two new pieces only. `v3/index.html` was NOT edited by build B (builder A owns it). No image was drawn. The only picture is the store's own `assets/glass/wordmark.webp`.

## 1. New files in v3 (the site)
| File | What it is |
|---|---|
| `research-file/pepticity-research-file.pdf` | THE PEPTICITY RESEARCH FILE. 8 Letter pages, 445 KB, outline (bookmarks) on |
| `research-file/source.html` | The PDF's source. Own CSP, noindex, referrer policy |
| `research-areas/index.html` | The page THE RESEARCH AREAS |
| `research-areas/store.css` | Generated copy of the store's 27 `<style data-pep-src>` head blocks. Only `url(assets/` is rewritten to `../assets/` |
| `research-areas/research-areas.js` | All of the page's behaviour, in one external file |

## 2. Build scripts (in `audit/v3/build-b/`, not shipped)
- `md2html.py` + `source.tpl.html`: turn `audit/v3/pdf/research-file.md` into `source.html`. The text is unchanged; only the internal note is stripped.
- `build-pdf.js`: Chromium `page.pdf` (Letter, `printBackground`, `outline: true`, `tagged: true`). It checks that each page's content fits.
- `gen-store-css.py`: regenerates `store.css` from `../index.html`. **Re-run it after builder A's last edit:** `python3 gen-store-css.py ../../../v3/index.html ../../../v3/research-areas/store.css`
- `gen-page.py`: regenerates `research-areas/index.html`. It copies the footer from the store, writes the rooms, and computes the ground-script hash for the CSP.
- Test scripts: `shots.js`, `forms.js`, `header-cmp.js`, `csp.js`, `scan.py`, `audit-copy.js`. The last one is a copy of the audit that also saves the at-rest screenshot; `tools/brand-audit.js` itself was not touched.

## 3. The PDF
- **Look:** matte black page `#0b0b0c` and gunmetal panels `#141416`. Chrome and platinum text. ONE BLUE `#2a78ff` is used only for hairline rules (under headings, the entry edge, the table rule).
- **Lettering:** headings use the PEPTICITY lettering, with the store's `@font-face` and the same unicode-range. So B falls through to the next face, exactly as on the store. Conversion to TTF was not possible (no brotli or fontTools installed), so Chromium embeds the woff2 directly.
- **Pages:**
  1. Cover
  2. Welcome and evidence key
  3. ATHLETES AND PERFORMANCE
  4. 55+ AND LONGEVITY
  5. ENERGY
  6. RECOVERY
  7. What the file leaves out / what every product shares
  8. Closing page: newsletter hook, disclaimer, 911 / 9-8-8
- **Fit:** every page fits one Letter sheet, with 125–530 px spare. `pypdf` reports 8 pages at 612×792.
- **Bookmarks:** the H1, every H2 area and every H3 product, each pointing to its correct page. `#page=3/4/5/6` opens the four areas.
- **Footer on every page:** "PREVIEW DRAFT FOR COUNSEL REVIEW · NOT FOR DISTRIBUTION · 2026 PEPTICITY · [legal business name] · PAGE n OF 8".
- **Left visible on purpose:** the `[VERIFY …]` tags and the placeholders, shown as small gunmetal chips so nobody can miss them. Removing them would be a false claim that the facts were verified.
- **Known limit:** the heading glyphs do not extract as text (custom font with no ToUnicode map). Body text extracts fine.

## 4. THE RESEARCH AREAS page (`/research-areas/`)
- **Head:**
  - CSP `default-src 'none'`, with `script-src 'self'` plus ONE hash (the inline ground script)
  - `style-src 'self' 'unsafe-inline'`
  - `connect-src 'self'`, `form-action 'none'`, `base-uri 'none'`
  - `noindex, nofollow`, referrer `strict-origin`
  - Frame guard: `research-areas.js` hides the page inside another site's frame. Tested: inside an iframe the body is hidden.
- **Ground:** a small inline script, `PEPQuilt.mount(root, { surface: SURFACE, variant: 'none', reach: REACH })` with SURFACE 0.10 and REACH 75, the same as the store. It is inline because brand-audit reads it from the page HTML. Its hash is in the CSP: `sha256-RnTuvnA0BXwYGmfZ/Vi0DeBmPrv9cXaIUIDnXH8oP3I=`.
- **Header:** the store's markup and classes, with the menu-58 rail picture and the same labels. Only the hrefs change, to point back into the store. There is no ambient picker and no drop-down. The header matches the store at 1440×900 and 390×844: 0 pixels differ in the header box.
- **Rooms:** they reuse `.pep-hooks-room → frame → glow/glass (bevel, sweep, sill) → in`, the house reveal and the K25 buttons (`../assets/shared-buttons.js`).
  1. Intro, with H71 THE PEPTICITY RESEARCH FILE inline. The box is optional.
  2–5. The four areas, each with ONE key that opens the H72 brief sheet, plus SEE THE WHOLE LINEUP (unfiltered).
  6. H70 GRACE'S LETTER inline. The box is required.
- **H72 brief sheet:**
  - Smoked glass `.pep-fr-dialog`, opened only on request
  - Title from `data-brief-title`
  - OPEN THE BRIEF goes to `../research-file/pepticity-research-file.pdf#page=3..6`
  - Esc and CLOSE close it, and focus returns to the key that opened it
  - The interest goes in the payload ONLY
- **Footer:** the store's footer and sheets copied from `../index.html`. The changes:
  - JOIN THE TEAM goes to `../#founder-card`
  - the label lines are hidden
  - builder A's store-only GRACE'S LETTER key and its RESEARCH AREAS link are swapped for `GRACE'S LETTER → #letter` and `BACK TO THE STORE → ../`
- **The only new CSS (in `page.css`, new rooms only; nothing existing is restyled):**
  - each room fills a screen (100svh), so there is one ask per screen
  - the area heading is slightly smaller, so PERFORMANCE fits its column (it overflowed at 1440)
  - the sheet heading uses the house sheet size
  - the eyebrow sits below CLOSE on phones
  - inside the sheet, steps show without the house fade, because Chromium left that fade stuck at opacity 0 after a reopen
- **Copy:** exactly as in the spec. No product name anywhere on the page.

## 5. Checks (fresh)
- **Console / CSP:** 0 errors and 0 CSP violations at 1440 and 390. The quilt canvas mounts, so the hash matches. No sideways scroll (scrollWidth equals innerWidth at both sizes).
- **Forms:** `forms.js` passes 53 of 53 checks:
  - boxes start unticked
  - the required box blocks the send (H70); optional boxes do not block it (H71, H72)
  - the bad-email message shows
  - the preview line shows
  - focus moves to the done heading
  - the PDF returns 200 `application/pdf`
  - each brief link goes to `#page=3/4/5/6`
  - Esc closes the sheet and focus returns to its key
  - the flow marker is written only with a ticked box, and holds no email
  - the H72 payload has `interest`, but no interest appears in the URL, localStorage, sessionStorage or dataLayer
  - a live build with an empty endpoint refuses with the send error
  - the frame guard works
  - Tab order is fine
  - 0 console errors
- **Brand audit** on `/research-areas/`:
  - **PASS:** ONE METAL, CLEAR CARDS (3 kinds, 0% fill, no blur), TYPE, NAME, SHAPES, PIXELS (0.000% warm, 0.000% violet), GROUND mount (0.1 / none / 75), GROUND pointer (about 2,450 lit pixels, 0 outside the circle), PAGE
  - **FAIL, same as the store's baseline:** ONE BLUE (the gold glint and `#0000ee` on `a.pep-header-brand::after`) and MENU (header `::before` is `content:none`). Both come from the store's own `approved-header.css`. Fixing them here would make this header differ from the store's, so they stay as the owner's pending decision.
  - **GROUND "blue at rest":** intermittent. It failed 0.057% in 4 of 7 runs, including the final one, and passed in the others (always exactly 736 px). The saved screenshot shows the lit circle at the top-left corner (0–121, 0–134): the quilt lights its pointer-only circle where Playwright's pointer sits at (0,0). This is the store's own `pep-quilt.js` behaving as designed. The store never shows it in the audit because its quilt starts later than the audit's 7-second window.
- **Wording scan** (`scan.py`, the wording-rules B list):
  - On the page, the only hits are PERFORMANCE and LONGEVITY in the area headings. The spec allows these: they are the visitor's own words.
  - On the PDF, the hits are false "heal" matches inside "Health Canada", the negations "how to use anything" and "not the same as those medicines", and the line '"Research use only" is not a safety label', which all come from the supplied text.

## 6. Open points for Tyson and counsel
- **Counsel gate on the PDF:** task item 1 said to build the PDF from the supplied text. That text names products under the four area headings with study summaries next to each name. The spec's section 0.3 and section 6 (no product names beside an area) and `peptide-regulatory` C.01.044 both forbid this. I built it from the text as instructed and marked every page PREVIEW DRAFT FOR COUNSEL REVIEW / NOT FOR DISTRIBUTION. A Canadian health-law lawyer must clear it before any send. The fallback is the same file with product names removed.
- **The links point into that file:** the page's H71 and H72 done steps open that PDF (H72 at each area's page). So until counsel clears the file, the preview page links to a draft that names products.
- **`assets/hooks-more.js` is not loaded on the new page:** builder A wrote it to cover the new page too. To avoid double handlers, the page runs only `research-areas.js`. The orchestrator should pick one. If hooks-more.js is chosen, remove the form, sheet and reveal parts from research-areas.js.
- **Frosted glass on the store:** the store's `.pep-hooks-glass` is frosted, which is a baseline FAIL from `hero-card.css` and others. The new page does not load those files, so its cards are CLEAR per CLAUDE.md. The rooms therefore look a little clearer than the store's until the owner rules on it.
- **Slow forms in testing are not a page bug:** in this no-GPU container the software-WebGL quilt slows Playwright clicks. Done steps appear after 3–5 s here. With the quilt blocked it takes 1.37 s, which is the designed 750 + 450 ms morph.

## 7. Screenshots and proof (all in audit/v3/build-b/)
- Page, top to bottom: `shots-final3/desk-00..06.png` and `shots-final3/phone-00..07.png`, plus the contact sheets `shots-final2/contact-desk.png` and `contact-phone.png`. Those contact sheets were taken before the footer de-duplication.
- Header next to the store's header: `header-compare-desk.png` and `header-compare-phone.png` (store on top, new page below; 0 px differ).
- Forms and sheets:
  - `forms/form-h71-done.png`, `forms/form-h70-done.png`
  - `forms/sheet-h72-desk-open.png`, `forms/sheet-h72-desk-done.png`
  - `forms/sheet-h72-phone-open.png`, `forms/sheet-h72-phone-done.png`
  - `forms/footer-privacy.png`
- PDF, all 8 pages: `pdf-contact.png`, plus single pages in `pdfpng/p-1..8.png`.
- Audits: `audit-research-areas-final.txt`, `audit-store-ref.txt` (baseline). Ground evidence: `audit-rest-1795971232275.png` and its crop `audit-rest-corner.png`.
- Test logs: `forms-result-final.txt` (53/53 PASS), `shots-final3/log.txt`.
