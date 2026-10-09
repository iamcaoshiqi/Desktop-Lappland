const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const modulePath = require('node:path').join(__dirname, '../src/renderer/reminder-model.js');
function model() { assert.ok(fs.existsSync(modulePath), 'reminder behavior implemented'); return require(modulePath); }
test('single reminders require a future valid date and non-empty title', () => {
 const { validateReminder } = model();
 const now = new Date(2026,9,4,12);
 assert.ok(validateReminder({content:' ',date:'2026-10-05',time:'13:00'},now).content);
 assert.ok(validateReminder({content:'test',date:'2026-10-04',time:'11:59'},now).date);
 assert.ok(validateReminder({content:'test',date:'2026-02-30',time:'13:00'},now).date);
 assert.deepEqual(validateReminder({content:'test',date:'2026-10-05',time:'13:00'},now),{});
});
test('daily completion resets the next day and suppresses only today notification', () => {
 const { isCompleted, isDue } = model();
 const item = {id:'1',daily:true,time:'12:00',content:'test',completedOn:'2026-10-04'};
 assert.equal(isCompleted(item,new Date(2026,9,4,12)),true);
 assert.equal(isDue(item,new Date(2026,9,4,12)),false);
 assert.equal(isCompleted(item,new Date(2026,9,5,12)),false);
 assert.equal(isDue(item,new Date(2026,9,5,12)),true);
});
test('notification rejects invalid dates and does not repeat once recorded', () => {
 const { isDue } = model();
 assert.equal(isDue({date:'broken',time:'12:00'},new Date(2026,9,4,12)),false);
 assert.equal(isDue({daily:true,time:'12:00',notifiedOn:'2026-10-04'},new Date(2026,9,4,12)),false);
 assert.equal(isDue({date:'2026-10-04',time:'12:00'},new Date(2026,9,4,12,0,30)),true);
 assert.equal(isDue({date:'2026-10-04',time:'12:00'},new Date(2026,9,4,12,2)),false);
});
