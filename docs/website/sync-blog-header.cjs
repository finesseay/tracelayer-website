// GitHub Pages serves static HTML and a blog-only preview cannot load ../ assets.
// Keep the menu usable without JS and verify the bundle against the homepage.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const blog = path.join(root, 'blog');
const read = file => fs.readFileSync(path.join(root, file));

function sync(check = false) {
  function emit(file, data) {
    const target = path.join(blog, file);
    if (check) {
      if (!fs.existsSync(target) || !fs.readFileSync(target).equals(Buffer.from(data)))
        throw Error('Run node docs/website/sync-blog-header.cjs to refresh blog/' + file);
    } else {
      fs.mkdirSync(path.dirname(target), {recursive:true});
      fs.writeFileSync(target, data);
    }
  }
  const home = read('index.html').toString();
  const header = home.match(/  <div class="ds-header-wrapper waitlist-theme">[\s\S]*?\n  <\/div>/);
  if (!header) throw Error('Homepage navigation not found');
  const closing = home.match(/    <footer id="footer"[\s\S]*?<!-- waitlist dock -->[\s\S]*?\n  <\/div>/);
  if (!closing) throw Error('Homepage footer or newsletter missing');
  const footer = '<div class="waitlist-area waitlist-theme">\n' + closing[0]
    .replaceAll('href="#', 'href="https://tracelayer.com/#')
    .replaceAll('href="legal/', 'href="https://tracelayer.com/legal/')
    .replace('href="blog/"', 'href="index.html"')
    .replaceAll('href="blog/alternatives.html#', 'href="alternatives.html#')
    .replace('assets/e945c26ea88aba90.svg', 'assets/tracelayer-logo.svg')
    + '\n<script src="waitlist/signup.js"></script>';
  // The blog has its own sticky header and no orbit hero to observe.
  const signup = read('waitlist/signup.js').toString()
    .replace(/  function updateHeader\(\)[\s\S]*?\n  updateHeader\(\);/, '  updateDockVisibility();');
  emit('waitlist/signup.js', signup);
  for (const file of ['footer-options/layouts.css', 'platform/style.css', 'assets/6ef15091167b26d0.png',
    'assets/fonts/tracelayer-outfit-500.woff2', 'assets/homepage/fonts/inter.woff2', 'assets/homepage/fonts/onest.woff2']) {
    emit(file, read(file));
  }
  // Older cached blog CSS stretches every image, including the footer logo.
  const version = require('node:crypto').createHash('sha256').update(read('blog/style.css')).digest('hex').slice(0, 12);
  for (const file of fs.readdirSync(blog).filter(name => name.endsWith('.html'))) {
    const current = file === 'index.html' ? 'page' : 'location';
    // Keep the blog's two existing walkthrough entry points.
    const menu = header[0]
      .replace('<a href="#platform">How It Works</a>', '<a href="#team-benefits">How It Works</a>\n        <a href="#platform">Platform</a>')
      .replaceAll('href="#', 'href="https://tracelayer.com/#')
      .replace('href="blog/"', 'href="index.html" aria-current="' + current + '"');
    const page = read('blog/' + file).toString();
    const block = /<header>[\s\S]*?<\/header>/;
    if (!block.test(page)) throw Error('Missing header in ' + file);
    const end = /<div class="waitlist-area waitlist-theme">[\s\S]*?<script src="waitlist\/signup.js"><\/script>/;
    if (!end.test(page)) throw Error('Missing footer in ' + file);
    const stylesheet = /href="style\.css(?:\?v=[a-f0-9]+)?"/;
    if (!stylesheet.test(page)) throw Error('Missing blog stylesheet in ' + file);
    emit(file, page.replace(stylesheet, 'href="style.css?v=' + version + '"')
      .replace(/href="footer-options\/layouts\.css[^"]*"/, home.match(/href="footer-options\/layouts\.css[^"]*"/)[0])
      .replace(block, () => '<header>\n' + menu + '\n</header>')
      .replace(end, () => footer));
  }
  for (const file of ['assets/mobile-navigation.js','assets/mobile-layout.css','waitlist/style.css','waitlist/fonts.css']) {
    emit(file, read(file));
  }
  for (const [,font] of read('waitlist/fonts.css').toString().matchAll(/url\((assets\/[^)]+)\)/g)) {
    emit('waitlist/' + font, read('waitlist/' + font));
  }
}
if (require.main === module) sync();
module.exports = sync;
