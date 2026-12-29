import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

const signup = 'rgb(15, 118, 110)';
const darkHover = 'rgb(17, 94, 89)';
const clear = 'rgba(0, 0, 0, 0)';

async function computed(control, property, pseudo = null) {
  return control.evaluate(async (element, { property, pseudo }) => {
    // Let the real hover/focus transitions finish before reading the final colour.
    await Promise.all(element.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
    return getComputedStyle(element, pseudo)[property];
  }, { property, pseudo });
}

it('[performance-case:performance:6bde04034dd4105e06cd52a2] compares built buttons and accents with blog Sign Up and rejects a wrong fill', async ({ onTestFinished }) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' });
  onTestFinished(() => browser.close());
  const results = new Map();
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await checkSite(page, results);
    await page.close();
  }
  for (const [result, ms] of results) console.log(`TRACELAYER_VERIFICATION_STAGE:passed:${ms}:${result}`);
}, 60000);

async function checkSite(page, results) {
  page.setDefaultTimeout(5000);
  const local = 'https://website.test';
  const missing = [];
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== local) return route.abort();
    const path = join('build/site', url.pathname);
    if (existsSync(path)) return route.fulfill({ path });
    missing.push(url.pathname);
    return route.fulfill({ status: 404 });
  });

  // One measured stage per type in Task evidence, with each instance in the Run log.
  async function check(control, label, expected, property = 'backgroundColor', pseudo = null) {
    const start = Date.now();
    const route = new URL(page.url()).pathname;
    const location = `${page.viewportSize().width}px ${route} ${control}${pseudo || ''} ${label} ${property}`;
    if (await control.getAttribute('id') !== 'dockContinue') {
      expect(await control.isVisible(), location).toBe(true);
    }
    const actual = await computed(control, property, pseudo);
    console.log(`${location} = ${actual} (expected ${expected})`);
    if (actual !== expected) throw new Error(`${location}: computed ${actual}, expected ${expected}`);
    const key = `${label} ${actual}`;
    results.set(key, (results.get(key) || 0) + Date.now() - start);
    return actual;
  }

  const find = selector => page.locator(selector);
  await page.goto(local + '/blog/index.html');
  const header = find('.tl-header-join');
  await check(header, 'Header at rest', clear);
  await header.hover();
  const target = await check(header, 'Blog Sign Up target', signup);

  async function outlined(control, label) {
    await page.mouse.move(0, 0);
    await check(control, 'Outlined button at rest', clear);
    await control.hover();
    await check(control, label + ' hover/focus', target);
    await check(control, 'Hover overlay', target, 'backgroundColor', '::after');
    await page.mouse.move(0, 0);
    await control.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(await control.evaluate(el => el.matches(':focus-visible')), label).toBe(true);
    await check(control, label + ' hover/focus', target);
    await control.blur();
  }

  for (const file of ['blog/index.html', 'blog/brief.html', 'blog/report.html', 'blog/review.html', 'index.html']) {
    await page.goto(local + '/' + file);
    await outlined(header, 'Header Sign Up');
    const footer = find('.ares-closing .ds-btn-primary');
    await check(footer, 'Footer Sign Up', target);
    await footer.hover();
    await check(footer, 'Footer hover overlay', darkHover, 'backgroundColor', '::after');
    await find('.newsletter-trigger').click();
    await check(find('#dockJoin'), 'Subscribe', target);
    await find('#dockJoin').hover();
    await check(find('#dockJoin'), 'Subscribe hover', darkHover);
    await find('#dockJoin').click();
    await page.mouse.move(0, 0);
    await check(find('#dockSend'), 'Join', target);
    await find('#dockSend').hover();
    await check(find('#dockSend'), 'Join hover', darkHover);
    // The alternate handoff stays hidden when inline subscription is enabled.
    await check(find('#dockContinue'), 'Continue to signup (hidden)', target);
    await page.keyboard.press('Escape');

    if (file === 'blog/index.html') {
      await check(find('.topics [aria-current]'), 'Selected topic', target, 'color');
      await find('.topics a[href="?section=guides"]').hover();
      await check(find('.topics a:hover'), 'Topic hover', target, 'color');
      await check(find('.read'), 'Read link underline', target, 'textDecorationColor');
      const categories = await find('.category').all();
      expect(categories).toHaveLength(3);
      for (const category of categories) await check(category, 'Category', target, 'color');
      const titles = await find('.feature h2, .card h3').all();
      expect(titles).toHaveLength(3);
      for (const title of titles) {
        await title.hover();
        await check(title, 'Post title hover', target, 'color');
      }
      await page.goto(local + '/blog/index.html?section=changelog');
      await check(find('.empty a'), 'View all posts', target, 'color');
    } else if (file.startsWith('blog/')) {
      await check(find('.back'), 'All posts', target, 'color');
      await check(find('.category'), 'Read next', target, 'color');
      await check(find('blockquote'), 'Quote border', target, 'borderLeftColor');
      await find('.next').hover();
      await check(find('.next'), 'Next article hover', target, 'color');
    }
  }

  const how = find('.how-link');
  await page.mouse.move(0, 0);
  await check(how, 'How It Works', target);
  await how.hover();
  await check(how, 'How It Works hover', darkHover);
  await check(find('.tl-plan-badge'), 'Popular plan badge', target);
  for (const interval of ['monthly', 'yearly']) {
    const button = find(`[data-set-billing="${interval}"]`);
    await button.click();
    expect(await button.getAttribute('aria-pressed')).toBe('true');
    await check(button, interval + ' billing', target);
  }
  await check(find('.tl-billing-save'), 'Yearly savings text', target, 'color');
  const plans = await find('.tl-plan-cta').all();
  expect(plans).toHaveLength(4);
  for (const plan of plans) await outlined(plan, (await plan.innerText()).replace(/\s+/g, ' ').trim());
  await outlined(find('.tl-compare-toggle'), 'Compare plans');
  await find('.team-chat .view').click();
  await check(find('.live-dialog .play'), 'Chat playback', target);
  await page.keyboard.press('Escape');
  expect(missing).toEqual([]);

  // Exercise the same comparison against a real CSS override, without changing source.
  const override = await page.addStyleTag({ content: '.how-link { background: red !important }' });
  await expect(check(how, 'Deliberate mismatch', target)).rejects.toThrow(
    `computed rgb(255, 0, 0), expected ${target}`
  );
  await override.evaluate(el => el.remove());
}
