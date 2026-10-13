const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const snapshot = require('../src/data/operator-catalog.json');

test('Notion catalog preserves independent resource IDs and uses available Lappland assets', () => {
  const { buildOperatorCatalog } = require('../src/operator-catalog');
  const root = path.join(__dirname, '..', '资源');
  const operators = buildOperatorCatalog(root);
  assert.equal(operators.length, 21);
  assert.equal(new Set(operators.map(op => op.id)).size, 21);
  assert.equal(operators.filter(op => op.skin !== 'default').length, 3);
  for (const row of snapshot.entries) {
    const op = operators.find(item => item.id === row.id);
    assert.equal(op.avatarTitle, row.name);
    assert.equal(op.avatarSubtitle, row.skin === 'default' ? '' : row.skin);
    assert.equal(op.resourceId, 'lappland');
    for (const field of ['portraitFile', 'largeFile', 'bannerFile']) {
      assert.ok(fs.existsSync(path.join(root, op[field])), `${op.id}: ${field}`);
    }
    assert.equal(op.actions.length, 4);
    for (const action of op.actions) assert.ok(fs.existsSync(path.join(op.assetDir, action.file)));
  }
  const pair = operators.filter(op => op.avatarTitle === '拉普兰德');
  assert.deepEqual(pair.map(op => op.id), ['lappland', 'lappland_skin_ezdy']);
  assert.equal(pair[1].avatarSubtitle, '典雅噩兆');
  assert.equal(operators.find(op => op.id === 'zuole').category, '近卫');
  assert.equal(operators.find(op => op.id === 'clementia').category, '未分类');
});
