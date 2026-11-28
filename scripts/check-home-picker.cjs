const { _electron } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'lappy-home-picker-'));
const output = process.env.LAPPY_TEST_OUTPUT || path.join(root,'output/playwright/home-picker');
fs.mkdirSync(output,{recursive:true});
const bootstrap = path.join(profile,'bootstrap.cjs');
fs.writeFileSync(bootstrap,`const {app}=require('electron');require('os').homedir=()=>${JSON.stringify(profile)};app.setPath('userData',${JSON.stringify(path.join(profile,'profile'))});require(${JSON.stringify(root+'/src/main.js')});`);
(async()=>{
 const app=await _electron.launch({
  executablePath:process.env.LAPPY_EXECUTABLE || require('electron'),
  args:process.env.LAPPY_EXECUTABLE ? [`--user-data-dir=${path.join(profile,'profile')}`] : [bootstrap]
 });
 try {
  const page=await app.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.waitForSelector('.home-portrait');
  assert.equal(await page.locator('.home-portrait').count(),4,'the strip reserves room for four readable names');
  for(const theme of ['light','dark']) {
   await page.locator(`.theme-control [data-theme-choice="${theme}"]`).click();
   await page.locator('.home-portrait[data-operator-id="lappland"]').click();
   await page.locator('.home-portrait[data-operator-id="shu"]').click();
   assert.equal(await page.locator('#home-name').textContent(),'黍');
   assert.equal(await page.locator('.home-portrait[aria-checked="true"]').count(),1);
   await page.keyboard.press('ArrowLeft');
   assert.equal(await page.locator('#home-name').textContent(),'维什戴尔');
   await page.keyboard.press('Home');
   assert.equal(await page.locator('#home-name').textContent(),'拉普兰德');
   const controls=await page.locator('.home-portrait').evaluateAll(els=>els.map(el=>({border:getComputedStyle(el).borderTopWidth,background:getComputedStyle(el).backgroundColor,overflow:el.scrollWidth>el.clientWidth+1})));
   assert.ok(controls.every(c=>c.border==='0px'&&c.background==='rgba(0, 0, 0, 0)'&&!c.overflow),JSON.stringify(controls));
   await page.locator('#home-view h1').click();
   await page.screenshot({path:path.join(output,`home-${theme}.png`),animations:'disabled'});
   await page.locator('#home-portraits').evaluate(el=>el.closest('.wb-panel').setAttribute('data-capture','home-picker'));
   await page.locator('[data-capture="home-picker"]').screenshot({path:path.join(output,`module-${theme}.png`),animations:'disabled'});
   await page.locator('#home-browse').click();
   await page.waitForSelector('#home-picker[open]');
   assert.equal(await page.locator('.home-picker-choice').count(),21);
   await page.screenshot({path:path.join(output,`popup-${theme}.png`),animations:'disabled'});
   const bounds=await page.locator('#home-picker').boundingBox();
   assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=1020&&bounds.y+bounds.height<=708);
   await page.locator('#home-picker-search').fill('乌尔');
   assert.equal(await page.locator('.home-picker-choice').count(),1);
   await page.locator('.home-picker-choice').click();
   assert.equal(await page.locator('#home-name').textContent(),'乌尔比安');
   assert.equal(await page.locator('.home-portrait[aria-checked="true"]').getAttribute('data-operator-id'),'ulpianus');
   await page.locator('#home-browse').click();
   await page.locator('#home-picker-search').fill('不存在的名字');
   assert.ok(await page.locator('.home-picker-empty').isVisible());
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.querySelector('#home-picker').open && document.querySelector('#home-browse').getAttribute('aria-expanded')==='false');
   assert.equal(await page.locator('#home-picker').getAttribute('open'),null);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'home-browse');
  }
  await page.reload();await page.waitForSelector('.home-portrait');
  assert.equal(await page.locator('.home-portrait[aria-checked="true"]').getAttribute('data-operator-id'),'ulpianus');
  await page.locator('#home-browse').click();await page.locator('#home-picker-search').fill('典雅噩兆');
  assert.equal(await page.locator('.home-picker-choice').count(),1);
  await page.locator('.home-picker-choice').click();
  assert.equal(await page.locator('.home-portrait[aria-checked="true"]').getAttribute('data-operator-id'),'lappland_skin_ezdy');
  await page.locator('.home-portrait[data-operator-id="lappland"]').click();
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#home-browse').click();
  assert.equal(await page.locator('#home-picker').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.querySelector('#home-picker').open && document.querySelector('#home-browse').getAttribute('aria-expanded')==='false');
  assert.deepEqual(errors,[]);
  console.log('PASS: four borderless choices; pointer/keyboard selection; 21 searchable operators; skin search; current choice persists; popup bounds/focus; both themes; reduced motion; no page errors.');
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
