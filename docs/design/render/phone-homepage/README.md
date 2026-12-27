# Homepage on phones: team chat, 4-person Team card, full-screen popup, three use cases

Open `index.html` in this folder for the "Current screen" and "Proposed mockup" comparison at 390px and 1440px.

- `cur*` renders: commit `3db21c5` (main before this change). `pro*` renders: this change.
- Rendered with `capture.cjs` (Playwright, Chromium, reduced motion, header hidden):
  `WEBSITE_URL=http://127.0.0.1:8000 PREFIX=pro node docs/design/render/phone-homepage/capture.cjs`
- `pro390n-hero.png`, `pro390n-roles.png` (second animation step) and `pro390-popup3.png` (Knowledge popup)
  come from the Task's earlier preview snapshot of the same code.
- `pro-check.json`: at 390px all 4 team members are visible (Rebecca, and Jony Ive, Spielberg, MrBeast marked AI agent),
  the popup is 390 by 844 (full screen), 3 use cases render, no page errors, no horizontal scroll.
- `cur1440-hero.png`/`pro1440-hero.png` and `cur1440-roles.png`/`pro1440-roles.png` are byte-identical: desktop does not change there.
- `website-check.log`: `node --test docs/website/verify.cjs` with git history, 13 of 13 pass.
  The 1440px keyboard test had a timing race (main too): the popup's close event returned focus to its opener after
  the test had moved focus. The test now waits for the popup to finish closing.

Not deployed. The operator reviews and deploys.

## Photo carousel revision

The before* images are the stacked and column views from 6f860a2, the previous review and main at the start of this revision.
The three business photos are the original s3, s1 and s0 covers. The nine JPEGs match the
TraceLayer app's expert library in apps/web/src/assets/experts. The source record in
docs/reality/2026-12-19-expert-portraits.md in the app repository does not establish
permission for public marketing use. The example messages are written for this demo.
They are not quotations or endorsements.

For each width the stories, shop and estate PNGs show the three carousel positions.
The example PNG shows the marketing chat after the third agent replies. Local Chromium
emulation covered swipe, mouse, arrow keys, pause, Escape, reduced motion and focus
return. The updated website checks wait for the close handler to clear the old dialog
before moving focus. The original hero and Team images are unchanged. No physical
phone or Safari testing was performed.
