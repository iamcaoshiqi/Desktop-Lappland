const { _electron } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'lappy-gallery-'));
const output = process.env.LAPPY_TEST_OUTPUT || path.join(root,'output/playwright/immersive-gallery');
fs.mkdirSync(output,{recursive:true});
const bootstrap = path.join(profile,'bootstrap.cjs');
fs.writeFileSync(bootstrap,`const {app}=require('electron');require('os').homedir=()=>${JSON.stringify(profile)};app.setPath('userData',${JSON.stringify(path.join(profile,'profile'))});require(${JSON.stringify(root+'/src/main.js')});`);
(async()=>{
 const app=await _electron.launch({executablePath:process.env.LAPPY_EXECUTABLE||require('electron'),args:process.env.LAPPY_EXECUTABLE?[`--user-data-dir=${path.join(profile,'profile')}`]:[bootstrap]});
 try {
  const page=await app.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.waitForSelector('.home-portrait');
  await page.locator('.nav-item[data-view="operator"]').click();
  assert.equal(await page.locator('.operator-card').count(),21);
  for(const [width,height] of [[1020,708],[1487,1058]]) {
   await app.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows().find(win=>win.getTitle()==='Lappy').setContentSize(...size),[width,height]);
   for(const theme of ['light','dark']) {
    await page.locator(`.theme-control [data-theme-choice="${theme}"]`).click();
    await page.locator('#operator-view').evaluate(el=>el.scrollTop=0);
    const cards=await page.locator('.operator-card').evaluateAll(cards=>cards.map(card=>{const r=card.getBoundingClientRect(),copy=card.querySelector('.operator-copy').getBoundingClientRect();return {ratio:r.width/r.height,labelInside:copy.left>=r.left&&copy.right<=r.right&&copy.bottom<=r.bottom,color:getComputedStyle(card.querySelector('strong')).color,overflow:card.scrollWidth>card.clientWidth+1};}));
    assert.ok(cards.every(c=>Math.abs(c.ratio-.75)<.005&&c.labelInside&&!c.overflow&&c.color==='rgb(255, 255, 255)'),JSON.stringify(cards));
    await page.waitForFunction(()=>[...document.querySelectorAll('.operator-card img')].slice(0,4).every(img=>img.complete&&img.naturalWidth>0));
    await page.screenshot({path:path.join(output,`gallery-${theme}-${width}.png`),animations:'disabled'});
   }
  }
  assert.equal(await page.locator('.operator-card[aria-current="true"]').count(),0,'no current desktop pet before applying');
  await page.locator('.operator-card[data-operator-id="shu"]').click();
  assert.equal((await page.evaluate(()=>window.desktopPet.getOperators())).petActive,false,'preview does not start a pet');
  await page.locator('#select-action').click();
  await page.locator('#back-to-list').click();
  await page.waitForSelector('.operator-card[data-operator-id="shu"][aria-current="true"]');
  await page.locator('.operator-card[data-operator-id="wisadel"]').click();
  await page.locator('#back-to-list').click();
  assert.equal(await page.locator('.operator-card[aria-current="true"]').getAttribute('data-operator-id'),'shu','browsing another card must not change current pet');
  await page.reload();await page.waitForSelector('.home-portrait');
  await page.locator('.nav-item[data-view="operator"]').click();
  await page.waitForSelector('.operator-card[data-operator-id="shu"][aria-current="true"]');
  await page.locator('#avatar-list-mode').click();
  assert.equal(await page.locator('.operator-card[data-operator-id="lappland"] img').evaluate(el=>getComputedStyle(el).transform),'none');
  await page.locator('#large-list-mode').click();
  const card=page.locator('.operator-card[data-operator-id="lappland"]');
  await card.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.notEqual(await card.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await page.emulateMedia({reducedMotion:'reduce'});await card.hover();
  assert.equal(await card.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  assert.equal(await card.evaluate(el=>getComputedStyle(el).transform),'none');
  const pet=(await app.windows()).find(window=>window!==page);
  await pet.close();
  await page.waitForFunction(()=>!document.querySelector('.operator-card[aria-current="true"]'));
  assert.deepEqual(errors,[]);
  console.log('PASS: 21 cards, 3:4 at both sizes/themes, readable inset text, preview/apply distinction, current-pet refresh/close sync, avatar mode, keyboard focus, reduced motion; no page errors.');
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
