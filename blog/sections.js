(() => {
  const params = new URLSearchParams(location.search);
  const compareOriginal = window !== window.top && params.get('design') === 'current';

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
  main.classList.add('layers');
  if (!compareOriginal) main.classList.add('night-hero');
  main.querySelector('.intro p').hidden = false;
  nav.hidden = false;
  selected.setAttribute('aria-current', 'page');
  const toggle = nav.querySelector('button');
  const extra = nav.querySelector('#extra-topics');
  toggle.setAttribute('aria-expanded', String(extra.contains(selected)));
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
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
  for (let i = 0; i < 15; i++) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', `M240 ${2 + i * 5} l192 52 -192 52 -192 -52 Z`);
    path.setAttribute('stroke', 'url(#trace)');
    path.setAttribute('stroke-width', '1.3');
    path.setAttribute('opacity', .85 - i * .036);
    svg.append(path);
  }
})();
