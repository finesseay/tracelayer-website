# Landscape footer

The [desktop and mobile comparison](../../footer-preview.html) shows Chromium
captures of the original and updated homepage and blog index. Open either
footer to use the page. The banner uses the existing landscape and the
approved B layout. The sign-up button retains the green hover state.

The homepage supplies the blog footer, fonts and newsletter through
`node docs/website/sync-blog-header.cjs`. The three former preview buttons
link to headings in [one comparison guide](../../blog/alternatives.html).
The guide links to the product sites and uses illustrative workflows.
It makes no pricing or benchmark claims.

Website tests compare rendered layouts and destinations at 320, 390, 600,
760, 768, 1024 and 1440 pixels. Chromium followed each alternative from
both pages and checked that the blog header did not obscure the heading.
Newsletter tests intercept requests locally. No subscription was made.
