const {test} = require('node:test');
const assert = require('node:assert/strict');
const {placeReminderBubble} = require('../src/reminder-placement');
const workArea = {x:0,y:25,width:1440,height:875};
const size = {width:320,height:180};

test('bubble prefers above and uses the clear side at each screen edge', () => {
  for (const [side,pet] of [
    ['top',{x:640,y:400,width:120,height:160}],
    ['bottom',{x:640,y:25,width:120,height:160}],
    ['top',{x:640,y:740,width:120,height:160}],
    ['right',{x:0,y:400,width:120,height:160}],
    ['left',{x:1320,y:400,width:120,height:160}]
  ]) {
    assert.equal(placeReminderBubble(pet,size,workArea).side,side);
  }
});

test('bubbles stay within the usable screen at corners and on monitors with negative coordinates', () => {
  for (const area of [workArea,{x:-1920,y:-200,width:1920,height:1080}]) {
    for (const x of [area.x,area.x+area.width-120]) {
      for (const y of [area.y,area.y+area.height-160]) {
        const pet = {x,y,width:120,height:160};
        const bubble = placeReminderBubble(pet,size,area);
        assert.ok(bubble.x >= area.x && bubble.y >= area.y);
        assert.ok(bubble.x+bubble.width <= area.x+area.width);
        assert.ok(bubble.y+bubble.height <= area.y+area.height);
        assert.ok(bubble.x+bubble.width <= pet.x || bubble.x >= pet.x+pet.width || bubble.y+bubble.height <= pet.y || bubble.y >= pet.y+pet.height,'bubble does not cover the pet when an adjacent side fits');
      }
    }
  }
});

test('bubble dimensions adapt to a smaller display', () => {
  const area = {x:100,y:40,width:300,height:220};
  const bubble = placeReminderBubble({x:180,y:100,width:80,height:100},{width:360,height:400},area);
  assert.ok(bubble.width <= area.width && bubble.height <= area.height);
  assert.ok(bubble.x >= area.x && bubble.x+bubble.width <= area.x+area.width);
  assert.ok(bubble.y >= area.y && bubble.y+bubble.height <= area.y+area.height);
});
