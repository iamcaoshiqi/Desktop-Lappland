const test = require('node:test');
const assert = require('node:assert/strict');
const { composeArtwork } = require('../src/renderer/artwork-layout');

const focalBounds = [0.37, 0.35, 0.59, 0.70];
const layout = { scale: 1.12, x: 0.52, y: 0.48 };

test('large artwork bleeds beyond the UI gap while the focal subject stays unobstructed', () => {
  const gap = { x: 290, y: 60, width: 300, height: 360 };
  const result = composeArtwork(840, 700, gap, focalBounds, layout);
  assert.ok(result.size >= 840, 'illustration stays large rather than becoming a narrow inset');
  assert.ok(result.left < gap.x && result.left + result.size > gap.x + gap.width, 'scenery extends outside the UI gap');
  assert.ok(result.left + focalBounds[0] * result.size >= gap.x);
  assert.ok(result.left + focalBounds[2] * result.size <= gap.x + gap.width);
  assert.ok(result.top + focalBounds[1] * result.size >= gap.y);
  assert.ok(result.top + focalBounds[3] * result.size <= gap.y + gap.height);
});

test('individual placement adjusts both coordinates without letting the face drift behind UI', () => {
  const gap = { x: 280, y: 50, width: 400, height: 400 };
  const a = composeArtwork(900, 700, gap, focalBounds, { scale: 1, x: 0.3, y: 0.3 });
  const b = composeArtwork(900, 700, gap, focalBounds, { scale: 1, x: 0.7, y: 0.7 });
  assert.equal(a.size, b.size);
  assert.ok(b.left > a.left && b.top > a.top);
  const narrow = composeArtwork(840, 700, { ...gap, width: 160 }, focalBounds, layout);
  assert.ok(narrow.size < a.size);
  assert.ok(narrow.left + focalBounds[0] * narrow.size >= gap.x - 0.01);
  assert.ok(narrow.left + focalBounds[2] * narrow.size <= gap.x + 160.01);
});
