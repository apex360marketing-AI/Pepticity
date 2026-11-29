# Pepticity header and hero preview

The full site includes the approved header changes and the subsequent hero annotations. The public site still serves v25.

## Original header scope

The owner requested: back up v25, then implement the approved header changes using Apex Next Level and Matt Pocock skills/agents, preserve the rest of the design, and show the complete preview before publishing.

- Base: exact saved v25, commit `424e8927acae3321f6cae97fa8409d1781e4f036`.
- Existing v25 deployment: `appgdep_6aff40c3b1cc81918e996ba6c5326004`.
- The saved v25 recovery bundle has SHA-256 `78b70dd0c5ffde26bbc52cf4062660321841af4235c6674df37e4a9380957c8b`.
- Header reference: earlier November 20 #3, with #5's bottom-light treatment. Neither v27 nor the later batch's #3 is the accepted design.
- Colors: preserve the existing site's five-state lighting system. Recovered v25 source printed in the primary chat already defines blue `#2A78FF`, white `#F2F9FF`, pink `#FF4AB4`, purple `#9753FF`, chartreuse `#CDFF00`, in that order. Reuse its existing state/event/persistence and ensure the new header/menu/cart treatment accurately represents those colors; do not introduce a second palette or change the rest of the site.
- Functional controls: retain working navigation, dropdown and cart behavior. Match existing site's button/hover treatment within the header and cart/Checkout scope.
- Preserve: hero, typography and brand lettering, Founders Reserve P, scroll behavior, sections, content, catalogue, footer and existing sitewide styling outside the requested header changes.
- Excluded from this slice: intro/loading changes, section-spacing changes, headline resizing, content replacement, catalogue decisions, account/dashboard repairs, new business integrations, and publication. Those remain separate items in the readiness audit.

## Reference observations

The exact #3 and #5 PNGs were downloaded by the research agent and visually inspected by the primary agent on November 21, 2026.

- Both are 1344 × 752 reference mockups, showing the menu with cart expanded over a perforated dark background.
- #3 has a slim elongated chamfered chrome rail, centered PEPTICITY wordmark, subtle vertical chrome dividers, and a centered lower notch/light. SHOP, PEPTIDES and RESEARCH sit left of the wordmark; ABOUT and CART sit right.
- #3's cart is a separate right-aligned chamfered dark glass/chrome panel below the rail, with simple thin row dividers and a prominent Checkout control.
- #5 supplies the selected centered bottom light treatment. Do not import its other differing geometry by accident.
- An explicit control-arrangement request in the selection turn places Research on the right, while the selected source image shows it on the left. Preserve the selected rail appearance while implementing that requested arrangement; do not claim the PNG itself shows Research on the right.
- Product names, quantities and prices in the mockups are sample artwork, not permission to change the real catalogue or cart values.
- The prior `menu-03-chartreuse` proof was a static image with two masked color overlays. It did not establish functional controls, a responsive header, a full-site integration or matching of every light/Checkout state.

## Subsequent owner annotations

The centered offer card uses the actual PEPTICITY wordmark glyphs where available. The other letters use its chrome strokes and the PepticityBlack contours. GRAND OPENING is 15% larger, PLATINUM CARDS. is 10% larger, 10% OFF FOR LIFE. is 8% larger, and 25 is 15% smaller. Mirror bevel is the default of the [eight numeral finishes](http://127.0.0.1:49251/review/numerals/). A moving edge reflection and brief electrical traces light the wordmark. The glass directly beneath it retains a neutral reflection in chartreuse mode.

The KPV and GHK-Cu vials use their separate catalogue fronts, with reconstructed side and rear views. The names sit low on clear glass in the brand lettering. Each has its own 72-frame sheet and matching still. They rotate together at 1.50× v25, an additional 20% over the previous preview. On widths below 800 px, they sit side by side beneath the centered card.

The standalone P immediately below the hero rotates 15% more slowly. Its two turns take one second. Talk with Pep is centered beside the beacon on desktop and phone. The central halo is half strength. A narrow gold reflection travels across the guide label and menu wordmark every 3.5 seconds. Reduced motion uses static treatments.

## Unpublished preview

[Open the full local site](http://127.0.0.1:49251/?preview=94b6360&numeral=01) or [download the full preview](Pepticity-full-preview.zip). Unzip the package and open **Launch Pepticity.command** to start a fresh preview on a Mac with Python 3. The launcher binds to a loopback address. Checkout can be reviewed as a local demonstration. Hosted account data and feedback submissions are outside this preview.

The complete candidate is commit `94b6360d32daa067962055767b311227f1c0ca6f`. Commit `1cf5fc7` preserves the header-only milestone. The full preview ZIP contains all static assets and a local launcher.

## Acceptance evidence

- **Recovery.** The complete v25 Git history and tracked source were bundled before editing. A fresh clone from the bundle resolved to the v25 commit, and Git’s integrity check passed. [Restore instructions](../pepticity-v25-backup/RESTORE.md)
- **Design.** The rail uses the actual #3 artwork with native controls over it. The short center light uses #5. Both narrow and wide layouts retain one centered wordmark, two subtle chrome dividers and a clickable light. The cart uses #3’s smooth chrome perimeter. The existing shared button treatment supplies the button faces, lettering and hover effects.
- **Interaction.** Browser checks covered the five-state light cycle, the mobile Menu and Peptides catalogue, Escape dismissal, reopening the cart and the local checkout summary. A two-item cart requires internal scrolling at some short viewport heights.
- **Scope review.** The standards and requirements reviews caught an overlap between the wordmark and light hit areas and a header height change that affected the hero’s scroll calculation. The final commit separates the two targets and restores the original sticky measurement box while allowing the rail to extend below it.
- **Device coverage.** Desktop Chromium and emulated phone sizes were used. Physical iPhone Safari remains untested.
- **Browser and regression checks.** All 23 scroll regression checks passed, including the inline-script hashes. Both vials reached frame 71 together in approximately 2.21 seconds on a full-range jump and returned to frame zero together. The local browser checked five ambient colors, static fallbacks, all eight numeral choices and the centered guide label at 320, 390, 820 and 1783 px.
- **Review boundary.** The live release remains v25. Publishing is a separate decision after reviewing this candidate.
