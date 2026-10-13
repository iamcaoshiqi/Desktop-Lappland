const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { createOperatorCatalog } = require('../src/operator-catalog');
const { resolveHomeOperator } = require('../src/renderer/operator-selection');
const root = path.resolve(__dirname, '..');
const catalog = createOperatorCatalog(root);
test('retains catalog identities while all media uses Lappland default assets', () => {
  assert.equal(catalog.length, 21);
  assert.equal(new Set(catalog.map(op => op.id)).size, 21);
  for (const op of catalog) {
    assert.equal(op.resourceOperatorId, 'lappland');
    assert.equal(op.artworkSrc, catalog[0].artworkSrc);
    assert.equal(op.portraitSrc, catalog[0].portraitSrc);
    assert.equal(op.largeSrc, catalog[0].largeSrc);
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
