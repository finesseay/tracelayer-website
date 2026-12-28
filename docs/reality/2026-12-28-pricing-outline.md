## 2026-12-28 — Outlined homepage pricing buttons (verified in Chromium)

All four plan links and Compare plans now share the header Sign Up outline, hover fill and visible keyboard focus style. The billing selector, Most popular badge, signup destinations and comparison logic are unchanged.

[Compare desktop and phone-width screenshots](../design/render/pricing-outline/index.html). The website, analytics and waitlist checks passed. Chromium matched all five controls against Sign Up at rest at 1440, 768 and 390 pixels and on hover at 1440 and 768 pixels. Tabbing through the controls filled each in turn. Enter and Space toggled the comparison table.

At 390 and 320 pixels, emulated taps activated the plan links and opened and closed the comparison table without horizontal page overflow. The checks intercepted link activation locally. No physical phone, registration, email or payment was involved.
