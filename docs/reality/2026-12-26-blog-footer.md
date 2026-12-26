# Homepage footer on the blog

The blog index and three articles use the homepage sign-up section, landscape,
footer and newsletter. Run `node docs/website/sync-blog-header.cjs` to refresh
the blog bundle after changes to the homepage navigation or footer. The blog
keeps its existing sticky header. Its copy of the newsletter script omits the
homepage scroll handling and hero observer.

Chromium compared footer geometry, type, colours and link destinations at
320, 390, 600, 760, 768, 1024 and 1440 CSS pixels. The newsletter test intercepts
the request at 390 and 1440 pixels. No live subscription or account was created.
The blog header and main HTML match the original on each page. See
[desktop and mobile captures](../design/render/blog-footer/index.html).

All 30 website, analytics and waitlist checks passed in Linux Chromium and Node.
Physical phones and Windows were not tested.
