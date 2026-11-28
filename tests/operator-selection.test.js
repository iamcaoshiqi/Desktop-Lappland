const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { createOperatorCatalog } = require('../src/operator-catalog');
const { resolveHomeOperator } = require('../src/renderer/operator-selection');
const root = path.resolve(__dirname, '..');
const catalog = createOperatorCatalog(root);
test('retains catalog identities and shared playback while displaying matching artwork', () => {
  assert.equal(catalog.length, 21);
  assert.equal(new Set(catalog.map(op => op.id)).size, 21);
  for (const op of catalog) {
    assert.equal(op.resourceOperatorId, 'lappland');
    assert.equal(op.actions.length, 4);
    for (const src of [op.artworkSrc, op.portraitSrc, op.largeSrc, op.bannerSrc, ...op.actions.flatMap(a => [a.src,a.previewSrc])]) {
      assert.ok(fs.statSync(fileURLToPath(src)).size > 0, src);
    }
    for (const action of op.actions) {
      assert.equal(path.basename(path.dirname(fileURLToPath(action.src))), 'Lappland');
      assert.ok(path.basename(fileURLToPath(action.src)).startsWith('拉普兰德-默认-基建-'));
    }
    assert.equal(op.actions.find(a => a.id === 'interact').playback, '1.00S');
  }
});
test('home selection defaults safely and restores a saved catalog identity', () => {
  for (const id of [undefined,null,'','missing',{},'lappland']) assert.equal(resolveHomeOperator(catalog,id).id,'lappland');
  assert.equal(resolveHomeOperator(catalog,'shu').id,'shu');
  assert.equal(resolveHomeOperator([], 'shu'), undefined);
});
test('migrates previous lpld saved identities to their Notion IDs', () => {
  for (const [oldId,newId] of [['lappland-decadenza','splappland'],['lappland-humble','splappland_skin_wxdqb'],['lappland-elegant-omen','lappland_skin_ezdy'],['zuo-le','zuole']]) {
    assert.equal(resolveHomeOperator(catalog,oldId).id,newId);
  }
});

test('matching local portraits never impersonate a missing operator', () => {
  const shu = catalog.find(op => op.id === 'shu');
  assert.ok(decodeURI(shu.portraitSrc).endsWith('/头像-黍.png'));
  assert.ok(decodeURI(shu.artworkSrc).endsWith('/详情-黍.png'));
  assert.notEqual(shu.portraitSrc, catalog[0].portraitSrc);
  const missing = catalog.find(op => op.id === 'amiya');
  assert.ok(missing.artworkMissing);
  assert.ok(missing.portraitSrc.endsWith('/operator-placeholder.svg'));
  assert.ok(missing.artworkSrc.endsWith('/operator-placeholder.svg'));
  assert.equal(catalog[0].resourceNotice, '');
  assert.ok(shu.resourceNotice.includes('拉普兰德'));
  assert.ok(missing.resourceNotice.includes('拉普兰德'));
});

test('home quick choices keep four distinct operators and include the saved selection', () => {
  const { getHomeQuickChoices } = require('../src/renderer/operator-selection');
  assert.deepEqual(getHomeQuickChoices(catalog,'lappland').map(op=>op.id), ['lappland','splappland','wisadel','shu']);
  assert.deepEqual(getHomeQuickChoices(catalog,'ulpianus').map(op=>op.id), ['lappland','splappland','wisadel','ulpianus']);
  assert.deepEqual(getHomeQuickChoices([], 'shu'), []);
  const small = catalog.slice(0,2);
  assert.equal(new Set(getHomeQuickChoices(small,'lappland_skin_ezdy').map(op=>op.id)).size,2);
});
