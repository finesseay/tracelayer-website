// Renders the homepage at phone (390px) and desktop (1440px) width.
// Usage: WEBSITE_URL=http://127.0.0.1:8000 PREFIX=pro node docs/design/render/phone-homepage/capture.cjs
// PREFIX "cur" for the current main, "pro" for this change. Writes PNGs and <prefix>-check.json here.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.WEBSITE_URL||'http://127.0.0.1:8000';
const prefix=process.env.PREFIX||'pro';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  const evidence=[];
  try {
    for(const viewport of [{width:390,height:844},{width:1440,height:1000}]) {
      const phone=viewport.width<=600;
      const page=await browser.newPage({viewport,reducedMotion:'reduce',isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
      await page.goto(base,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
      await page.addStyleTag({content:'html{scroll-behavior:auto!important}.ds-header-wrapper{visibility:hidden!important}'});
      const shot=async(name,selector)=>{
        await page.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'start'}));
        await page.waitForTimeout(500);
        await page.locator(selector).first().screenshot({path:path.join(__dirname,`${prefix}${viewport.width}-${name}.png`)});
      };
      await shot('hero','#hero-demo');
      await shot('roles','#roles');
      await shot('stories','#stories');
      const record={viewport,errors,horizontalOverflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
      record.teamMembersVisible=await page.evaluate(()=>[...document.querySelectorAll('#roles .pv-grid li')].filter(li=>li.offsetParent).map(li=>li.querySelector('b').textContent));
      record.useCases=await page.evaluate(()=>[...document.querySelectorAll('#stories .story h3')].map(h=>h.textContent));
      if(prefix==='pro'){
        const next=page.getByRole('button',{name:'Next example'});
        record.teams=await page.locator('.story .cast').evaluateAll(casts=>casts.map(cast=>[...cast.querySelectorAll('div > span')].map(el=>el.firstChild.textContent)));
        if(phone){
          await page.locator('.story.current .cover').click();
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await page.evaluate(()=>Promise.all([...document.querySelectorAll('dialog img')].map(img=>img.decode())));
          await page.screenshot({path:path.join(__dirname,'pro390-example.png')});
          await page.keyboard.press('Escape');
          await page.waitForSelector('#modal .viewport',{state:'detached'});
        }
        for(const label of ['shop','estate']){
          await next.click();
          await shot(label,'#stories');
        }
      }
      if(phone) {
        await page.locator('#hero-demo .view').first().click();
        await page.waitForTimeout(600);
        await page.screenshot({path:path.join(__dirname,`${prefix}${viewport.width}-popup.png`)});
        record.popup=await page.evaluate(()=>{const d=document.querySelector('dialog[open]');if(!d)return null;const r=d.getBoundingClientRect();return {width:Math.round(r.width),height:Math.round(r.height)}});
      }
      evidence.push(record);
      await page.close();
    }
    fs.writeFileSync(path.join(__dirname,`${prefix}-check.json`),JSON.stringify(evidence,null,2)+'\n');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
