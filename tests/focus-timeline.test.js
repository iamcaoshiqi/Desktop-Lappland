const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getFocusTicks } = require('../src/renderer/focus-timeline.js');

test('the current moment stays centered and elapsed ticks are on its left', () => {
  const ticks = getFocusTicks(1500, 450);
  assert.equal(ticks.find(tick => tick.seconds === 450).position, 50);
  assert.ok(ticks.filter(tick => tick.past).every(tick => tick.position <= 50));
  assert.ok(ticks.filter(tick => !tick.past).every(tick => tick.position > 50));
  assert.equal(ticks.find(tick => tick.seconds === 300).label, '05');
  assert.equal(ticks.find(tick => tick.seconds === 600).label, '10');
});

test('time flows left smoothly between seconds without moving the playhead', () => {
  const before = getFocusTicks(1500, 456).find(tick => tick.seconds === 600);
  const after = getFocusTicks(1500, 456.5).find(tick => tick.seconds === 600);
  assert.ok(after.position < before.position);
  assert.ok(before.position - after.position < 1);
});

test('ready and finished windows do not invent time outside the session', () => {
  for (const duration of [60, 900, 1500, 3600, 10800]) {
    const ready = getFocusTicks(duration, 0);
    const finished = getFocusTicks(duration, duration);
    assert.equal(ready[0].seconds, 0);
    assert.equal(ready[0].position, 50);
    assert.equal(finished.at(-1).seconds, duration);
    assert.equal(finished.at(-1).position, 50);
    for (const elapsed of [0, duration / 2, duration]) {
      const ticks = getFocusTicks(duration, elapsed);
      assert.ok(ticks.length > 5 && ticks.length <= 61);
      assert.ok(ticks.every(tick => tick.seconds >= 0 && tick.seconds <= duration));
      assert.ok(ticks.every(tick => Number.isFinite(tick.position) && tick.position >= 0 && tick.position <= 100));
      assert.ok(ticks.every(tick => tick.opacity >= 0 && tick.opacity <= 1));
      assert.ok(ticks.every((tick, index) => !index || tick.position > ticks[index - 1].position));
    }
  }
});

test('the optical focus enlarges central ticks and fades the edges', () => {
  const ticks = getFocusTicks(1500, 450);
  const center = ticks.find(tick => tick.seconds === 450);
  const edge = ticks.find(tick => tick.seconds === 30);
  assert.ok(center.height > edge.height);
  assert.ok(center.opacity > edge.opacity);
});

test('short sessions retain meaningful second labels and long sessions retain minute labels', () => {
  assert.equal(getFocusTicks(60, 30).find(tick => tick.seconds === 20).label, '0:20');
  assert.equal(getFocusTicks(10800, 3600).find(tick => tick.seconds === 3600).label, '60');
});

test('elapsed values are clamped and invalid durations produce no ticks', () => {
  assert.deepEqual(getFocusTicks(1500, -5), getFocusTicks(1500, 0));
  assert.deepEqual(getFocusTicks(1500, 2000), getFocusTicks(1500, 1500));
  assert.deepEqual(getFocusTicks(1500, NaN), getFocusTicks(1500, 0));
  for (const duration of [0, -1, NaN, Infinity]) assert.deepEqual(getFocusTicks(duration, 0), []);
});
