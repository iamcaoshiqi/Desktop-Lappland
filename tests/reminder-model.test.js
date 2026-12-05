const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const modulePath = require('node:path').join(__dirname, '../src/renderer/reminder-model.js');
function model() { assert.ok(fs.existsSync(modulePath), 'reminder behavior implemented'); return require(modulePath); }
test('today summary counts every pending item, including overdue items beyond the first two', () => {
 const now = new Date(2026,11,3,20);
 const items = [
  {id:'later',date:'2026-12-03',time:'22:00',completedOn:'2026-12-03'},
  {id:'daily',daily:true,time:'21:00',completedOn:'2026-12-03'},
  {id:'overdue',date:'2026-12-03',time:'08:00'},
  {id:'tomorrow',date:'2026-12-04',time:'08:00'}
 ];
 assert.equal(typeof model().todaySummary, 'function', 'today summary is implemented');
 const summary = model().todaySummary(items,now);
 assert.deepEqual(summary.items.map(item=>item.id),['overdue','daily','later']);
 assert.equal(summary.pendingCount,1);
 assert.equal(summary.completedCount,2);
 assert.equal(summary.allCompleted,false);
 assert.equal(model().todaySummary(items.map(item=>({...item,completedOn:'2026-12-03'})),now).allCompleted,true);
});
test('empty days are not completed and daily reminders become pending after midnight', () => {
 assert.equal(typeof model().todaySummary, 'function', 'today summary is implemented');
 assert.equal(model().todaySummary([],new Date(2026,11,3)).allCompleted,false);
 const item={id:'daily',daily:true,time:'21:00',completedOn:'2026-12-03'};
 assert.equal(model().todaySummary([item],new Date(2026,11,3,23,59)).allCompleted,true);
 const next=model().todaySummary([item],new Date(2026,11,4,0,1));
 assert.equal(next.pendingCount,1);
 assert.equal(next.allCompleted,false);
});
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
test('reminders sort by full date and time without moving completed items out of order', () => {
 const { sortByDate } = model();
 const items = [
  {id:'next-year',date:'2027-01-01',time:'00:01'},
  {id:'tomorrow',date:'2026-12-03',time:'00:32'},
  {id:'tonight-late',date:'2026-12-02',time:'23:56'},
  {id:'completed',date:'2026-12-02',time:'09:00',completedOn:'2026-12-02'},
  {id:'tonight',date:'2026-12-02',time:'23:55'}
 ];
 const originalOrder = items.map(item => item.id);
 assert.deepEqual(sortByDate(items,new Date(2026,11,2,12)).map(item => item.id),['completed','tonight','tonight-late','tomorrow','next-year']);
 assert.deepEqual(items.map(item => item.id),originalOrder,'sorting does not mutate saved reminders');
});
test('daily reminders sort on the current local date and advance across midnight', () => {
 const { sortByDate, targetDate, dayKey } = model();
 const daily = {id:'daily',daily:true,date:'2020-01-01',time:'08:00',completedOn:'2026-12-02'};
 const items = [{id:'tomorrow',date:'2026-12-03',time:'00:32'},daily,{id:'tonight',date:'2026-12-02',time:'23:55'}];
 const today = new Date(2026,11,2,23,59);
 const tomorrow = new Date(2026,11,3,0,1);
 assert.deepEqual(sortByDate(items,today).map(item => item.id),['daily','tonight','tomorrow']);
 assert.equal(dayKey(targetDate(daily,today)),'2026-12-02');
 assert.deepEqual(sortByDate(items,tomorrow).map(item => item.id),['tonight','tomorrow','daily']);
 assert.equal(dayKey(targetDate(daily,tomorrow)),'2026-12-03');
});
test('reminders with equal schedules keep their order and invalid schedules sort last', () => {
 const { sortByDate } = model();
 const items = [
  {id:'invalid-date',date:'broken',time:'08:00'},
  {id:'first',date:'2026-12-02',time:'12:00'},
  {id:'invalid-time',date:'2026-12-02',time:'25:00'},
  {id:'second',date:'2026-12-02',time:'12:00'}
 ];
 assert.deepEqual(sortByDate(items,new Date(2026,11,2,10)).map(item => item.id),['first','second','invalid-date','invalid-time']);
});
