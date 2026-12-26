(() => {
  const params = new URLSearchParams(location.search);
  const design = params.get('design') || 'layers';
  if (design === 'current') return;

  const main = document.querySelector('main');
  const nav = main.querySelector('.topics');
  const links = [...nav.querySelectorAll('a')];
  const selected = links.find(link => new URL(link.href).searchParams.get('section') === params.get('section')) || links[0];
  const section = new URL(selected.href).searchParams.get('section');
  const messages = {
    changelog: 'Once a month, we’ll round up the most useful changes to TraceLayer and show you how to use them.',
    launches: 'New products and major features will appear here when they launch.',
    team: 'The team will share stories about building TraceLayer here.',
    community: 'This is where readers will share how they work with AI teammates.',
    press: 'News coverage and interviews will appear here.'
  };
  main.dataset.design = design;
  main.querySelector('.intro p').hidden = false;
  nav.hidden = false;
  selected.setAttribute('aria-current', 'page');
  for (const link of [...links, main.querySelector('.empty a')]) {
    if (params.has('design')) link.search += '&design=' + encodeURIComponent(design);
  }
  const posts = [...main.querySelectorAll('[data-section]')];
  for (const post of posts) post.hidden = section !== 'all' && post.dataset.section !== section;
  const empty = main.querySelector('.empty');
  empty.hidden = posts.some(post => !post.hidden);
  main.querySelector('.more').hidden = !posts.slice(1).some(post => !post.hidden) || posts[0].hidden;
  if (!empty.hidden) {
    empty.querySelector('h2').textContent = 'No posts yet';
    empty.querySelector('p').textContent = messages[section];
  }

  // Draw the masthead at the browser's resolution using the two brand colours.
  const svg = main.querySelector('.intro svg');
  svg.removeAttribute('hidden');
  function draw(tag, attrs) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    svg.append(node);
  }
  const line = (d, opacity, width = 1) => draw('path', {d, opacity, stroke:'url(#trace)', 'stroke-width':width});
  if (design === 'signal') {
    for (let i = 0; i < 32; i++) {
      const y = 110 - i * 2;
      line(`M0 ${y} C140 ${y} 145 ${-75+i*7} 240 90 S380 ${y} 480 ${y}`, .72);
    }
  } else if (design === 'dots') {
    for (let x = 0; x < 48; x++) {
      for (let y = 0; y < 17; y++) {
        const r = 3.8 - Math.abs(y - 8 - 4*Math.sin(x/5 + y/8)) * .39;
        if (r > .5) draw('circle', {cx:x*10+5, cy:y*10+10, r, fill:x+y < 32 ? '#6366f1' : '#14b8a6', opacity:r/4});
      }
    }
  } else if (design === 'routes') {
    for (let i = 0; i < 7; i++) {
      const y = 18 + i * 24;
      line(`M0 ${75+i*5} H${80+i*20} L${170+i*20} ${y} H480`, .65, 1.5);
      draw('circle', {cx:310+i*21,cy:y,r:4,fill:'#fff',stroke:'#14b8a6','stroke-width':2});
    }
  } else if (design === 'orbit') {
    for (let i = 0; i < 20; i++) {
      draw('ellipse', {cx:160+i*9, cy:90, rx:120-i*2, ry:45+i, transform:`rotate(${i*3-28} ${160+i*9} 90)`,stroke:'url(#trace)',opacity:.6});
    }
  } else {
    for (let i = 0; i < 15; i++) {
      const y = 2 + i * 5;
      line(`M240 ${y} l192 52 -192 52 -192 -52 Z`, .85-i*.036, 1.3);
    }
  }
})();
