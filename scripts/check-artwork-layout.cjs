const { _electron } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output/playwright/artwork-composition');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lappy-artwork-'));
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(profile, 'boot.cjs'), `const {app}=require('electron');require('os').homedir=()=>${JSON.stringify(profile)};app.setPath('userData',${JSON.stringify(profile + '/profile')});require(${JSON.stringify(root + '/src/main.js')});`);
(async () => {
  const app = await _electron.launch({ executablePath: require('electron'), args: [profile + '/boot.cjs'] });
  try {
    const page = await app.firstWindow();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.waitForSelector('.home-portrait');
    const { operators } = await page.evaluate(() => window.desktopPet.getOperators());
    async function verifyComposition(selector, label) {
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const result = await page.locator(selector).evaluate(el => {
        const image = el.querySelector('img').getBoundingClientRect();
        const canvas = el.getBoundingClientRect();
        const view = el.closest('.view');
        const home = view.id === 'home-view';
        const heading = view.querySelector(home ? '.home-heading' : '.detail-heading').getBoundingClientRect();
        const lower = view.querySelector(home ? '.home-bottom' : '.action-panel').getBoundingClientRect();
        const right = home ? view.querySelector('.today-panel').getBoundingClientRect().left : view.getBoundingClientRect().right;
        const [l, t, r, b] = el.artworkComposition.focus;
        return {
          subject: { x: image.x + l * image.width, y: image.y + t * image.height, right: image.x + r * image.width, bottom: image.y + b * image.height },
          gap: { x: heading.right, y: view.getBoundingClientRect().top, right, bottom: lower.top },
          canvasWidth: canvas.width, canvasHeight: canvas.height, viewWidth: view.clientWidth, imageWidth: image.width,
          fade: getComputedStyle(el, '::after').backgroundImage
        };
      });
      const { subject: s, gap: g } = result;
      assert.ok(s.x >= g.x && s.y >= g.y && s.right <= g.right && s.bottom <= g.bottom, `${label}: focal subject overlaps UI`);
      assert.ok(result.canvasWidth >= result.viewWidth, `${label}: background must span the page`);
      assert.ok(result.imageWidth >= Math.min(result.viewWidth * 0.75, result.canvasHeight * 0.9), `${label}: artwork became too small`);
      assert.match(result.fade, /linear-gradient/, `${label}: readability fade missing`);
    }
    const quick = process.argv.includes('--quick');
    const entries = quick ? operators.filter(op => ['wisadel', 'lappland', 'angelina', 'amiya'].includes(op.id)) : operators;
    const sizes = quick ? [[1020, 708]] : [[1020, 708], [1487, 1018], [1200, 800]];
    for (const [width, height] of sizes) {
      await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows().find(w => w.getTitle() === 'Lappy').setContentSize(...size), [width, height]);
      assert.deepEqual(await page.evaluate(() => [innerWidth, innerHeight]), [width, height], 'actual viewport matches requested size');
      for (const op of entries) {
        await page.locator('.nav-item[data-view="home"]').click();
        await page.evaluate(id => { homeOperatorId = id; renderWorkbench(); }, op.id);
        for (const view of ['home', 'detail']) {
          if (view === 'detail') await page.locator('#home-detail').click();
          const selector = view === 'home' ? '.home-art' : '.detail-art';
          await page.locator(selector + ' img').evaluate(img => img.decode());
          await page.waitForFunction(selector => document.querySelector(selector + ' img').width > 0, selector);
          await verifyComposition(selector, `${op.id}/${view}/${width}`);
          for (const theme of ['light', 'dark']) {
            await page.evaluate(async theme => {
              await window.desktopPet.setPreferences({ appearance: theme });
              appearance = theme; applyAppearance();
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            }, theme);
            await page.waitForFunction(theme => document.documentElement.dataset.appearance === theme, theme);
            await page.screenshot({ path: path.join(output, `${op.id}-${view}-${theme}-${width}.png`), animations: 'disabled' });
          }
        }
      }
    }
    // A wider, shorter content area must retain an appropriately large portrait
    // without forcing the focal subject beneath the action panel.
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find(w => w.getTitle() === 'Lappy').setContentSize(1200, 800));
    for (const id of ['wisadel', 'deepcolor']) {
      await page.locator('.nav-item[data-view="home"]').click();
      await page.evaluate(id => { homeOperatorId = id; renderWorkbench(); }, id);
      for (const view of ['home', 'detail']) {
        if (view === 'detail') await page.locator('#home-detail').click();
        const selector = view === 'home' ? '.home-art' : '.detail-art';
        await page.locator('#sidebar-toggle').click();
        await verifyComposition(selector, `${id}/${view}/sidebar-collapsed`);
        await page.screenshot({ path: path.join(output, `${id}-${view}-sidebar-collapsed.png`), animations: 'disabled' });
        await page.locator('#sidebar-toggle').click();
        await verifyComposition(selector, `${id}/${view}/sidebar-restored`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(`PASS: ${entries.length} operators × home/detail × ${sizes.length} verified sizes × light/dark; large full-page backgrounds, focal subjects clear of UI, sidebar resize, no renderer errors.`);
  } finally { await app.close(); fs.rmSync(profile, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exitCode = 1; });
