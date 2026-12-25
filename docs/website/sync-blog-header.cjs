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
  for (const file of fs.readdirSync(blog).filter(name => name.endsWith('.html'))) {
    const current = file === 'index.html' ? 'page' : 'location';
    const menu = header[0].replaceAll('href="#', 'href="https://tracelayer.com/#')
      .replace('href="blog/"', 'href="index.html" aria-current="' + current + '"');
    const page = read('blog/' + file).toString();
    const block = /<header>[\s\S]*?<\/header>/;
    if (!block.test(page)) throw Error('Missing header in ' + file);
    emit(file, page.replace(block, () => '<header>\n' + menu + '\n</header>'));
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
