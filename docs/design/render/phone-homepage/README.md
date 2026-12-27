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
  the test had moved focus. The test now waits for the popup to finish closing. Six runs in a row pass.

Not deployed. The operator reviews and deploys.
