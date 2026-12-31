// Static release checks with real Chromium. No production submissions or analytics.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../..');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname,'source-manifest.json')));
const explainer = manifest.files.find(item => item.path === 'assets/tracelayer-explainer-subtitled.mp4');
const types = {'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.pdf':'application/pdf','.txt':'text/plain'};

test('selected source assets and preserved archives', () => {
  for (const item of manifest.files) {
    if (item.path.endsWith('.html')) continue;
    const data = fs.readFileSync(path.join(root,item.path));
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'), item.sha256, item.path);
  }
  const homepage = fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert(!homepage.includes('name="robots" content="noindex'));
  assert(!homepage.includes('/cdn-cgi/'));
  assert(homepage.includes('href="mailto:hello@tracelayer.com"'));
  assert(!/trial|14.day|free for 14|try pro/i.test(homepage));
  assert.equal((homepage.match(/src="\/assets\/analytics.js"/g)||[]).length,1);
  assert(!homepage.includes('waitlist/demo.js'));
  // Brand: every inline logo mark is the canonical one (guides/brand.md), never the old short pulse.
  assert(!homepage.includes('M2 12h3l2.5-6 5 12 2.5-6h3'), 'old logo pulse is still on the homepage');
  const canonicalPulse = 'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.48 12H2';
  for (const id of ['tlg-hd','tlg-dk','tlg-dk-confirmed']) {
    const svg = new RegExp(`<svg[^>]*viewBox="0 0 48 48"[^>]*><defs><linearGradient id="${id}"[^>]*><stop stop-color="#6366F1"></stop><stop offset="1" stop-color="#14B8A6"></stop></linearGradient></defs><rect width="48" height="48" rx="14.4" fill="url\\(#${id}\\)"></rect><g transform="translate\\(11 11\\) scale\\(1.0833\\)"><path d="([^"]+)"`).exec(homepage);
    assert(svg, `${id} is not the canonical mark`);
    assert.equal(svg[1], canonicalPulse, `${id} pulse path`);
  }
  const headPrefix = homepage.slice(0, 4096);
  assert(headPrefix.includes('<meta property="og:image" content="https://tracelayer.com/assets/brand/og-share.png?v=1">'));
  assert(headPrefix.includes('<meta name="twitter:image" content="https://tracelayer.com/assets/brand/og-share.png?v=1">'));
  assert(headPrefix.includes('<meta name="twitter:card" content="summary_large_image">'));
  const shareImage = fs.readFileSync(path.join(root, 'assets/brand/og-share.png'));
  assert.equal(shareImage.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(shareImage.readUInt32BE(16), 1200);
  assert.equal(shareImage.readUInt32BE(20), 630);
  assert(shareImage.length < 300_000, `og-share.png should stay under 300KB (got ${shareImage.length})`);
  for (const [archive,original] of [['archive1','index.html'],['archive2','v2/index.html']]) {
    const archived = fs.readFileSync(path.join(root,archive,'index.html'),'utf8');
    const expected = require('node:child_process').execFileSync('git',['show',manifest.archiveSourceCommit+':'+original],{cwd:root,encoding:'utf8'})
      .replace('<head>','<head>\n<meta name="robots" content="noindex,follow">')
      .replace(/(<link rel="canonical" href=")[^"]+/g,'$1https://tracelayer.com/'+archive+'/');
    assert.equal(archived,archive==='archive2'?expected.replaceAll('href="/v2/"','href="/archive2/"'):expected);
  }
});

test('homepage, archives, navigation, newsletter and native video in Chromium', async t => {
  const server = http.createServer((req,res) => {
    const url=new URL(req.url,'http://localhost');
    let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if (!filename.startsWith(root+path.sep) && filename!==root) {res.writeHead(403).end();return;}
    if (fs.existsSync(filename)&&fs.statSync(filename).isDirectory()) {
      if (!url.pathname.endsWith('/')) {res.writeHead(301,{Location:url.pathname+'/'+url.search}).end();return;}
      filename=path.join(filename,'index.html');
    }
    if (!fs.existsSync(filename)||!fs.statSync(filename).isFile()) {res.writeHead(404).end();return;}
    const size=fs.statSync(filename).size, headers={'Content-Type':types[path.extname(filename)]||'application/octet-stream','Accept-Ranges':'bytes'};
    let start=0,end=size-1,status=200;
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){start=Number(range[1]);end=range[2]?Math.min(Number(range[2]),end):end;status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;}
    res.writeHead(status,{...headers,'Content-Length':end-start+1});fs.createReadStream(filename,{start,end}).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  t.after(()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve);}));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  for(const viewport of [{width:1440,height:1000},{width:768,height:1024},{width:390,height:844}]) {
    await t.test(`layout and interactions at ${viewport.width}px`,async()=>{
      const context=await browser.newContext({viewport,reducedMotion:'reduce',isMobile:viewport.width<=760,hasTouch:viewport.width<=760});
      t.after(()=>context.close());context.setDefaultTimeout(10000);
      let submissions=0;
      await context.route('**/*',route=>{
        const u=new URL(route.request().url());
        if(u.origin===base)return route.continue();
        if(u.href==='https://api.tracelayer.com/waitlist'){
          submissions++;
          assert.equal(route.request().method(),'POST');
          assert.equal(route.request().postDataJSON().email,'website-test@example.invalid');
          return route.fulfill({contentType:'application/json',body:JSON.stringify({number:13,ahead:12,ref:'test-invite'})});
        }
        if(u.hostname==='tracelayer.com'&&['/login','/signup'].includes(u.pathname))return route.fulfill({contentType:'text/html',body:'<h1>Isolated auth destination</h1>'});
        return route.abort();
      });
      const page=await context.newPage();const errors=[],missing=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());});
      await page.goto(base+'/');await page.evaluate(()=>document.fonts.ready);
      assert.match((await page.locator('h1').innerText()).replace(/\s+/g,' '),/A new era of Collaborative AI/);
      assert.equal(await page.locator('#features .demo').count(),4);
      assert.equal(await page.locator('.how-link').getAttribute('href'),'#platform');
      assert.equal(await page.locator('#tl-header-links a[href="#platform"]').innerText(),'How It Works');
      const join = page.locator('.tl-header-join');
      const buttonStyle = control => control.evaluate(async el => {
        await Promise.all(el.getAnimations().map(animation => animation.finished));
        const {backgroundColor, border, color} = getComputedStyle(el);
        return {backgroundColor, border, color, hoverFill:getComputedStyle(el,'::after').backgroundColor};
      });
      const outline = await buttonStyle(join);
      assert.equal(outline.backgroundColor,'rgba(0, 0, 0, 0)');
      const actions = await page.locator('#pricing .tl-plan-cta, #pricing .tl-compare-toggle').all();
      assert.equal(actions.length,5);
      for (const action of actions) assert.deepEqual(await buttonStyle(action),outline);
      if (viewport.width > 760) {
        await join.hover();
        const filled = await buttonStyle(join);
        assert.equal(filled.backgroundColor,'rgb(15, 118, 110)');
        for (const action of actions) {
          await action.hover();
          assert.deepEqual(await buttonStyle(action),filled);
        }
        await page.mouse.move(0,0);
        assert.deepEqual(await buttonStyle(actions.at(-1)),outline);
      }
      for (const selector of ['.how-link',
        '.tl-billing button[aria-pressed="true"]', '.tl-plan-badge',
        '.tl2-dock-join', '.tl2-dock-send']) {
        const fills = await page.locator(selector).evaluateAll(nodes => nodes.map(el => getComputedStyle(el).backgroundColor));
        assert(fills.length && fills.every(fill => fill === 'rgb(15, 118, 110)'), selector+' '+fills);
      }
      const footerSignup = page.locator('#footer .footer-signup');
      assert.equal(await footerSignup.getAttribute('href'), 'https://tracelayer.com/signup');
      assert.equal((await buttonStyle(footerSignup)).backgroundColor, 'rgb(255, 255, 255)');
      if (viewport.width > 760) {
        await footerSignup.hover();
        assert.equal((await buttonStyle(footerSignup)).backgroundColor, 'rgb(15, 118, 110)');
        await page.mouse.move(0,0);
      }
      await page.locator('#hero-demo .view').click();
      await page.locator('#modal .nextframe').click();
      await page.locator('#modal img').evaluate(img=>img.decode());
      await page.keyboard.press('Escape');
      // The dialog's close event returns focus to the opener after a task; wait so later focus() calls are not undone.
      await page.waitForFunction(()=>!document.querySelector('#modal .viewport')&&!document.querySelector('#modal').open&&document.activeElement?.matches('#hero-demo .view'));
      const examples=page.locator('#stories .story');
      assert.equal(await examples.count(),3);
      assert.equal(new Set(await examples.locator('.cast img').evaluateAll(imgs=>imgs.map(img=>img.src))).size,9);
      assert.match(await examples.first().innerText(),/Dave Gerhardt/);
      const forward=page.getByRole('button',{name:'Next example'});
      for(let i=0;i<3;i++){
        if(i)await forward.click();
        const example=examples.nth(i);
        await example.locator('.cover').scrollIntoViewIfNeeded();
        assert.equal(await example.locator('.agent-tag').count(),3);
        assert(await example.evaluate(el=>el.classList.contains('current') && el.getBoundingClientRect().right<=innerWidth));
        await example.locator('.cover').click();
        const dialog=page.locator('#modal.story-player');
        assert.equal(await dialog.locator('.play-story').getAttribute('aria-label'),'Play story');
        if(viewport.width===390)assert.equal((await dialog.boundingBox()).height,viewport.height);
        await page.keyboard.press('ArrowRight');
        await dialog.locator('.nextframe').click();
        const names=await dialog.locator('.example-chat b').allTextContents();
        assert.deepEqual(names,['Rebecca',...await example.locator('.cast div > span').evaluateAll(list=>list.map(el=>el.firstChild.textContent))]);
        assert(await dialog.locator('.example-chat').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
        await dialog.locator('.zoom').click();
        assert.equal(await dialog.locator('.zoom').getAttribute('aria-label'),'Zoom out');
        await page.keyboard.press('Escape');
        await page.waitForFunction(()=>!document.querySelector('#modal .viewport')&&document.activeElement?.matches('.current .cover'));
      }
      assert(await forward.isDisabled());
      await page.keyboard.press('ArrowLeft');
      assert(await examples.nth(1).evaluate(el=>el.classList.contains('current')));
      await page.getByRole('button',{name:'Previous example'}).click();
      assert(await examples.first().evaluate(el=>el.classList.contains('current')));
      await page.evaluate(()=>document.querySelectorAll('img').forEach(img=>img.loading='eager'));
      assert.equal(await page.locator('#tl2Dock').isVisible(),false);
      if(viewport.width>760) {
        await page.locator('#tl-header-bar > a[aria-label="TraceLayer home"]').focus();
        for(const label of ['How It Works','Pricing','Blog','Log In','Sign Up']) {
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),label);
        }
      }
      for(const target of ['login','signup']){
        if(target==='login' && viewport.width<=760)await page.getByRole('button',{name:'Open menu',exact:true}).click();
        const link=page.locator(`#tl-header-bar a[href="https://tracelayer.com/${target}"]`).first();
        const popupPromise=context.waitForEvent('page');await link.click();const popup=await popupPromise;
        await popup.waitForURL(`https://tracelayer.com/${target}`);await popup.close();
      }
      // Pricing: plain sign-up links, Monthly/Yearly, and Compare plans and Questions opened in place.
      const pricing=page.locator('#pricing');
      assert.equal(await page.locator('#tl-header-links a[href="#pricing"]').innerText(),'Pricing');
      assert.deepEqual(await page.locator('main > #demo, main ~ .waitlist-area > section').evaluateAll(els=>els.map(el=>el.id)),['demo','pricing']);
      assert.deepEqual(await pricing.locator('.tl-plan h3').allInnerTexts(),['Free','Start','Professional','Enterprise']);
      assert.deepEqual(await pricing.locator('.tl-compare-table thead th[scope="col"]').evaluateAll(els=>els.map(el=>el.textContent)),['What you get','Free','Start','Professional','Enterprise']);
      assert.deepEqual(await pricing.locator('.tl-plan-cta').allInnerTexts(),['Start free','Choose Start','Choose Professional','Talk to us']);
      assert(!/\bPro\b|\bTeam\b/.test(await pricing.evaluate(el=>el.textContent)));
      assert.deepEqual(await pricing.locator('.tl-plan-cta').evaluateAll(els=>els.map(el=>el.getAttribute('href'))),
        ['https://tracelayer.com/signup','https://tracelayer.com/signup?plan=start&interval=month','https://tracelayer.com/signup?plan=professional&interval=month','mailto:hello@tracelayer.com']);
      assert.equal(await pricing.locator('.is-popular .tl-plan-badge').innerText(),'Most popular');
      assert.equal(await pricing.locator('.is-popular h3').innerText(),'Start');
      const prices=()=>pricing.locator('.tl-plan-price').evaluateAll(els=>els.map(el=>el.innerText.replace(/\s+/g,' ').trim()));
      assert.deepEqual(await prices(),['$0 always','$49 a month','$199 a month','Talk to us']);
      const addons=()=>pricing.locator('.tl-addon').evaluateAll(els=>els.map(el=>el.innerText.replace(/\s+/g,' ').trim()));
      assert.deepEqual(await addons(),['+$25/mo extra','+$29/mo extra','+$35/mo extra','+$29/mo extra']);
      await pricing.getByRole('button',{name:/Yearly/}).click();
      assert.deepEqual(await prices(),['$0 always','$490 a year','$1,990 a year','Talk to us']);
      assert.deepEqual(await addons(),['+$250/yr extra','+$290/yr extra','+$350/yr extra','+$290/yr extra']);
      // US dollars, no VAT wording, and Tasks at once listed on Free, Start and Professional.
      assert(!/€|VAT|\btax\b/i.test(await pricing.evaluate(el=>el.textContent)));
      assert.deepEqual(await pricing.locator('.tl-plan li').evaluateAll(els=>els.map(el=>el.innerText.replace(/\s+/g,' ').trim()).filter(t=>/at once/.test(t)&&!/browser/.test(t))),
        ['1 Task at once','2 Tasks at once +$290/yr extra','4 Tasks at once +$290/yr extra']);
      await pricing.getByRole('button',{name:'Monthly'}).click();
      assert.equal(await pricing.getByRole('button',{name:'Monthly'}).getAttribute('aria-pressed'),'true');
      const compare=pricing.locator('.tl-compare-toggle'),table=page.locator('#tl-compare-table');
      assert.equal(await table.isVisible(),false);
      await compare.click();
      assert.equal(await compare.getAttribute('aria-expanded'),'true');assert.equal(await table.isVisible(),true);
      assert(await table.getByRole('rowheader',{name:'Security and support'}).count());
      assert.deepEqual(await table.locator('tr',{has:page.getByRole('rowheader',{name:'People',exact:true})}).locator('td').allInnerTexts(),['1','1 included, add more','5 included, add more','Any number']);
      assert.deepEqual(await table.locator('tr',{has:page.getByRole('rowheader',{name:'Tasks at once',exact:true})}).locator('td').allInnerTexts(),['1','2 included, add more','4 included, add more','8+']);
      assert(!(await pricing.innerText()).includes('SOC 2'));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      await compare.click();assert.equal(await table.isVisible(),false);
      const question=pricing.getByRole('button',{name:'What counts as a Task?'}),answer=page.locator('#tl-faq-0');
      assert.equal(await answer.isVisible(),false);
      await question.click();assert.equal(await answer.isVisible(),true);
      await question.click();assert.equal(await answer.isVisible(),false);
      if(viewport.width<=640)assert.equal(new Set(await pricing.locator('.tl-plan').evaluateAll(els=>els.map(el=>Math.round(el.getBoundingClientRect().x)))).size,1);
      for (const [button, interval, expectedTerms] of [['Yearly','year','Billed yearly · cancel anytime'], ['Monthly','month','Billed monthly · cancel anytime']]) {
        await pricing.getByRole('button',{name:new RegExp(button)}).click();
        for (const plan of ['start','professional']) {
          const link = pricing.locator(`a[data-paid-plan="${plan}"]`);
          const terms = link.locator('..').locator('.tl-plan-terms');
          assert.equal(await terms.innerText(), expectedTerms);
          const popupPromise = context.waitForEvent('page');
          await link.click();
          const popup = await popupPromise;
          await popup.waitForURL(`https://tracelayer.com/signup?plan=${plan}&interval=${interval}`);
          await popup.close();
        }
      }
      await page.locator('#demo').scrollIntoViewIfNeeded();
      const video=page.locator('video');assert.equal(await video.count(),1);
      await video.evaluate(v=>{v.muted=true;v.load();});
      await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
      const duration=await video.evaluate(v=>v.duration);assert(Math.abs(duration-explainer.durationSeconds)<.1);
      assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight]),[explainer.width,explainer.height]);
      await video.evaluate(v=>v.play());await page.waitForFunction(()=>document.querySelector('video').currentTime>.1);
      await video.evaluate(v=>{v.currentTime=65;});await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.currentTime>=65;});
      await video.evaluate(v=>v.pause());
      await page.locator('.newsletter-trigger').click();assert.equal(await page.locator('#tl2Dock').getAttribute('data-state'),'idle');
      await page.locator('#dockJoin').click();await page.locator('#dockEmail').fill('invalid');await page.locator('#dockSend').click();
      assert.equal(submissions,0);assert.equal(await page.locator('#dockEmail').getAttribute('aria-invalid'),'true');
      await page.locator('#dockEmail').fill('website-test@example.invalid');await page.locator('#dockSend').click();
      await page.waitForFunction(()=>document.querySelector('#tl2Dock').dataset.state==='done');assert.equal(submissions,1);
      await page.keyboard.press('Escape');assert.equal(await page.locator('#tl2Dock').isVisible(),false);
      for(const href of ['legal/terms.html','legal/privacy.html','https://www.linkedin.com/company/143889446/','https://x.com/tracelayer'])assert(await page.locator(`footer a[href$="${href}"]`).count());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      assert.deepEqual(await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)),[]);
      for(const route of ['/archive1','/archive2']){
        await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);
        assert.equal(new URL(page.url()).pathname,route+'/');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        assert(await page.locator('h1').innerText());
      }
      await page.goto(base+'/v2/?invite=example#models');await page.waitForURL('**/archive2/index.html?invite=example#models');
      assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
      await context.close();
    });
  }
  for(const viewport of [{width:320,height:740},{width:390,height:844},{width:600,height:800},{width:760,height:360}]) {
    await t.test(`mobile navigation, focus and footer at ${viewport.width}px`,async()=>{
      const context=await browser.newContext({viewport,reducedMotion:'reduce',isMobile:true,hasTouch:true});
      t.after(()=>context.close());context.setDefaultTimeout(10000);
      await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
      const page=await context.newPage();await page.goto(base+'/');await page.evaluate(()=>document.fonts.ready);
      const toggle=page.locator('.tl-menu-toggle');
      const links=page.locator('#tl-header-links');
      const header=page.locator('#tl-header-bar');
      assert.equal(await links.isVisible(),false);
      assert((await header.boundingBox()).height<=64);
      for(const control of [toggle,page.locator('.tl-header-join')]) {
        const box=await control.boundingBox();assert(box.width>=44&&box.height>=44);
      }
      await toggle.focus();await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      assert.equal(await toggle.getAttribute('aria-controls'),await links.getAttribute('id'));
      assert.equal(await links.isVisible(),true);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'How It Works');
      await page.keyboard.press('Escape');
      assert.equal(await links.isVisible(),false);
      assert.equal(await toggle.evaluate(el=>el===document.activeElement),true);

      // Clicking outside or tabbing beyond the disclosure closes it without a focus trap.
      await toggle.click();await page.mouse.click(viewport.width-4,viewport.height-8);
      assert.equal(await links.isVisible(),false);
      await toggle.focus();await page.keyboard.press('Space');
      for(let i=0,count=await links.locator('a').count();i<=count;i++)await page.keyboard.press('Tab');
      assert.equal(await links.isVisible(),false);
      assert.equal(await links.evaluate(el=>el.contains(document.activeElement)),false);

      for(const id of ['platform','pricing']) {
        await toggle.click();await links.locator(`a[href="#${id}"]`).click();
        assert.equal(await links.isVisible(),false);
        assert.equal(new URL(page.url()).hash,'#'+id);
        assert.equal(await page.evaluate(()=>document.activeElement.id),id);
        const target=await page.locator('#'+id).boundingBox(),bar=await header.boundingBox();
        assert(target.y>=bar.y+bar.height,`${id} is obscured by the fixed header`);
        assert(target.y<140,`${id} did not scroll into view`);
      }
      await toggle.click();await header.getByRole('link',{name:'TraceLayer home',exact:true}).click();
      assert.equal(await links.isVisible(),false);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'main');

      await toggle.click();await page.keyboard.press('Tab');
      await page.setViewportSize({width:1024,height:800});
      assert.equal(await page.locator('.tl-menu-toggle').isVisible(),false);
      assert.equal(await links.isVisible(),true);
      await page.setViewportSize(viewport);
      assert.equal(await links.isVisible(),false);
      assert.equal(await toggle.evaluate(el=>el===document.activeElement),true);

      const signup=page.locator('.tl-header-join');await signup.focus();
      await page.setViewportSize({width:1024,height:800});
      assert.equal(await signup.evaluate(el=>el===document.activeElement),true);
      await page.setViewportSize(viewport);
      assert.equal(await signup.evaluate(el=>el===document.activeElement),true);

      await page.locator('#footer').scrollIntoViewIfNeeded();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      if(viewport.width<=600) {
        assert((await page.locator('#footer').boundingBox()).height<800);
        for(const box of await page.locator('#footer a,#footer button').evaluateAll(els=>els.map(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}))))assert(box.width>=44&&box.height>=44);
      }
      await page.locator('.newsletter-trigger').click();await page.keyboard.press('Escape');
      assert.equal(await page.locator('.newsletter-trigger').evaluate(el=>el===document.activeElement),true);
      await context.close();
    });
  }
  await t.test('mobile navigation links stay available without JavaScript',async()=>{
    const context=await browser.newContext({viewport:{width:320,height:740},javaScriptEnabled:false});
    t.after(()=>context.close());
    const page=await context.newPage();await page.goto(base+'/');
    assert.equal(await page.locator('.tl-menu-toggle').isVisible(),false);
    for(const link of await page.locator('#tl-header-links a,.tl-header-join').all())assert(await link.isVisible());
    for(const panel of ['#tl-compare-table','#tl-faq-0'])assert(await page.locator(panel).isVisible());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await context.close();
  });
  const range=await fetch(base+'/assets/tracelayer-explainer-subtitled.mp4',{headers:{Range:'bytes=0-1023'}});
  assert.equal(range.status,206);assert.equal(range.headers.get('content-range'),`bytes 0-1023/${explainer.bytes}`);
  for(const asset of ['/legal/downloads/terms.pdf','/legal/downloads/privacy.pdf','/legal/downloads/terms.txt','/legal/downloads/privacy.txt'])assert.equal((await fetch(base+asset)).status,200);
});

test('blog pages use the homepage navigation, styles and fonts', () => {
  require('./sync-blog-header.cjs')(true);
});

test('blog navigation matches homepage layout and mobile disclosure', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route(/^https?:/, route => route.abort());
  async function measure(file) {
    await page.goto(require('node:url').pathToFileURL(path.join(root,file)).href, {waitUntil:'domcontentloaded'});
    await page.evaluate(() => document.fonts.ready);
    return page.locator('#tl-header-bar, .tl-brand-word, .tl-header-links a, .tl-header-join').evaluateAll(nodes =>
      nodes.map(node => {
        const {x,y,width,height} = node.getBoundingClientRect();
        const {font,color} = getComputedStyle(node);
        return [x,y,width,height,font,color];
      }));
  }
  for (const width of [320,390,760,768,1024,1440]) {
    await page.setViewportSize({width,height:800});
    const home = await measure('index.html');
    for (const file of ['index','brief','report','review','alternatives']) {
      const blog = await measure('blog/'+file+'.html');
      // The blog retains Platform, so the first navigation links sit further left.
      assert.equal(await page.locator('#tl-header-links a').nth(1).textContent(),'Platform');
      if (width > 760) {
        const gap = home[3][0] - home[2][0] - home[2][2];
        assert(Math.abs(blog[3][0] - blog[2][0] - blog[2][2] - gap) < 1);
      }
      blog.splice(3,1);
      // Compare size and styling for How It Works, and full geometry for all other controls.
      blog[2] = blog[2].slice(1);
      const expected = home.map((box, i) => i === 2 ? box.slice(1) : box);
      assert.deepEqual(blog, expected, file+' at '+width);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (width <= 760) {
        const links = page.locator('#tl-header-links');
        assert(await links.isHidden());
        await page.click('.tl-menu-toggle');
        assert(await links.isVisible());
        await page.keyboard.press('Escape');
        assert(await links.isHidden());
      }
    }
  }
});

test('blog closing section matches the homepage and opens the newsletter', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  t.after(() => browser.close());
  const page = await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  await page.route(/^https?:/, route => route.abort());
  await page.route('https://api.tracelayer.com/waitlist', route =>
    route.fulfill({json:{number:1, ahead:0}, headers:{'Access-Control-Allow-Origin':'*'}}));
  // Simulate a returning reader with the original unversioned image rule cached.
  await page.route('**/blog/style.css', route =>
    route.fulfill({contentType:'text/css', body:'img { width: 100%; height: auto }'}));
  async function closing(file) {
    await page.goto(require('node:url').pathToFileURL(path.join(root,file)).href, {waitUntil:'domcontentloaded'});
    await page.locator('#footer').scrollIntoViewIfNeeded();
    return page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('#footer img')].map(img => img.decode()));
      const top = document.querySelector('#footer').getBoundingClientRect().top;
      return [...document.querySelectorAll('#footer, #footer *')].map(el => {
        const {x,y,width,height} = el.getBoundingClientRect();
        const {font,color,letterSpacing} = getComputedStyle(el);
        return [x,Math.round(y-top),width,height,font,color,letterSpacing];
      });
    });
  }
  for (const width of [320,390,600,760,768,1024,1440]) {
    await page.setViewportSize({width,height:800});
    const home = await closing('index.html');
    assert.deepEqual(await page.locator('#footer .columns h3').allTextContents(), ['Product','Alternatives','Resources']);
    assert.deepEqual(await page.locator('#footer a[href^="#"]').evaluateAll(nodes =>
      nodes.filter(a => !a.hash || !document.getElementById(a.hash.slice(1))).map(a => a.href)), []);
    // Saved previews serve explicit filenames and do not resolve directory indexes.
    const blogIndex = new URL('blog/index.html', page.url()).href;
    assert.deepEqual(await page.locator('#tl-header-links a, #footer a').filter({hasText:/^Blog$/})
      .evaluateAll(nodes => nodes.map(a => a.href)), [blogIndex, blogIndex]);
    // The homepage expands relative paths to preserve the current query string.
    const links = await page.locator('#footer a').evaluateAll(nodes =>
      nodes.map(a => new URL(a.getAttribute('href').replace(new URL('.', location.href).href, ''), 'https://tracelayer.com/').href));
    for (const file of ['index','brief','report','review','alternatives']) {
      assert.deepEqual(await closing('blog/'+file+'.html'), home, file+' at '+width);
      assert.equal(await page.locator('footer').count(), 1);
      assert.deepEqual(await page.locator('#footer a').evaluateAll(nodes =>
        nodes.map(a => new URL(a.getAttribute('href'), 'https://tracelayer.com/blog/').href)), links);
      assert(await page.evaluate(() => [...document.querySelectorAll('#footer a, .newsletter-trigger')].every(el => {
        const rect = el.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= innerWidth && rect.height > 0;
      })));
      if (width !== 390 && width !== 1440) continue;
      await page.click('.newsletter-trigger');
      await page.click('#dockJoin');
      await page.fill('#dockEmail','reader@example.com');
      await page.click('#dockSend');
      await page.waitForSelector('#tl2Dock[data-state="done"]');
      await page.keyboard.press('Escape');
      assert(await page.locator('#tl2Dock').isHidden());
      assert(await page.locator('.newsletter-trigger').evaluate(el => el === document.activeElement));
      await page.evaluate(() => localStorage.clear());
    }
  }
});

test('Landscape alternatives lead to the matching comparison on desktop and mobile', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  t.after(() => browser.close());
  const page = await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  await page.route(/^https?:/, route => route.abort());
  for (const width of [320,1440]) {
    await page.setViewportSize({width,height:800});
    for (const file of ['index.html','blog/index.html']) {
      for (const name of ['Hyperagent','OpenClaw','Hermes Agent']) {
        await page.goto(require('node:url').pathToFileURL(path.join(root,file)).href);
        const nav = page.getByRole('navigation', {name:'Alternatives'});
        await nav.getByRole('link', {name,exact:true}).click();
        const target = page.locator('h2:target');
        assert.equal(await target.innerText(), 'TraceLayer vs '+name);
        assert(await target.evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.top >= document.querySelector('header').getBoundingClientRect().bottom && box.bottom <= innerHeight;
        }), name+' heading is visible below the sticky header');
      }
    }
  }
});
