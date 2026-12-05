const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { createOperatorCatalog } = require('../src/operator-catalog');
const appRoot = path.resolve(__dirname, '..');

test('missing or empty assets never substitute another operator', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lappy-mapping-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const before = createOperatorCatalog(appRoot, root);
  for (const file of ['Shu/黍-默认-基建-Relax-x1.webm', 'UI/头像/shu.png', 'UI/立绘/shu.png']) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), 'fixture');
  }
  fs.writeFileSync(path.join(root, 'Shu/黍-默认-基建-Sit-x1.webm'), '');
  const after = createOperatorCatalog(appRoot, root);
  const shu = after.find(op => op.id === 'shu');
  assert.equal(fileURLToPath(shu.actions[0].src), path.join(root, 'Shu/黍-默认-基建-Relax-x1.webm'));
  assert.equal(shu.resourceId, 'shu');
  assert.ok(shu.actions.every(action => fileURLToPath(action.src).startsWith(path.join(root, 'Shu') + path.sep)));
  assert.ok(shu.actions.every(action => action.previewSrc.endsWith('/operator-placeholder.svg')));
  assert.equal(fileURLToPath(shu.portraitSrc), path.join(root, 'UI/头像/shu.png'));
  for (const field of ['largeSrc', 'bannerSrc', 'artworkSrc']) assert.equal(fileURLToPath(shu[field]), path.join(root, 'UI/立绘/shu.png'));
  assert.match(shu.resourceNotice, /部分动作/);
  const missing = after.find(op => op.id === 'amiya');
  assert.ok(missing.artworkMissing);
  assert.ok(missing.portraitSrc.endsWith('/operator-placeholder.svg'));
  assert.ok(missing.artworkSrc.endsWith('/operator-placeholder.svg'));
  assert.ok(missing.resourceNotice);
  assert.equal(missing.resourceOperatorId, 'amiya');
  assert.deepEqual(after.filter(op => op.id !== 'shu'), before.filter(op => op.id !== 'shu'));
});
