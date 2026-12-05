const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createReminderService} = require('../src/reminder-service');

function fixture(t, notify) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lappy-reminder-test-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  let now = new Date(2026,11,2,12,0,55);
  const sent = [];
  const options = {filePath:path.join(dir,'reminders.json'),now:() => now,notify:notify || (async item => sent.push(item.content))};
  return {service:createReminderService(options),options,sent,setTime:date => {now=date;}};
}

test('background reminders deliver once and remain delivered after reopening the service', async t => {
  const {service,options,sent,setTime} = fixture(t);
  service.initialize([{id:'1',content:'收衣服',date:'2026-12-02',time:'12:01'}]);
  await service.check();
  assert.deepEqual(sent,[]);
  setTime(new Date(2026,11,2,12,1));
  await service.check();
  await service.check();
  await createReminderService(options).check();
  assert.deepEqual(sent,['收衣服']);
  assert.equal(service.getAll()[0].notifiedOn,'once');
});

test('daily reminders reset the next day while completed reminders stay silent', async t => {
  const {service,sent,setTime} = fixture(t);
  service.initialize([
    {id:'daily',content:'每日任务',time:'12:01',daily:true},
    {id:'done',content:'已完成的事项',date:'2026-12-02',time:'12:01',completedOn:'2026-12-02'}
  ]);
  setTime(new Date(2026,11,2,12,1));
  await service.check();
  setTime(new Date(2026,11,3,12,1));
  await service.check();
  assert.deepEqual(sent,['每日任务','每日任务']);
});

test('rescheduling resets delivery, stale list saves cannot repeat a delivered reminder, and deletion persists', async t => {
  const {service,options,sent,setTime} = fixture(t);
  const item = {id:'1',content:'收衣服',date:'2026-12-02',time:'12:01'};
  service.initialize([item]);
  setTime(new Date(2026,11,2,12,1));
  await service.check();
  service.update([{...item,note:'补充说明'}]);
  await service.check();
  assert.deepEqual(sent,['收衣服']);
  service.update([{...item,time:'12:02'}]);
  setTime(new Date(2026,11,2,12,2));
  await service.check();
  assert.deepEqual(sent,['收衣服','收衣服']);
  service.update([]);
  assert.deepEqual(createReminderService(options).initialize([item]),[],'legacy data must not restore deleted items');
});

test('failed delivery stays pending and overlapping checks do not send duplicates', async t => {
  let release;
  let attempts = 0;
  const {service,setTime} = fixture(t, async () => {
    attempts++;
    if (attempts === 1) throw new Error('pet not ready');
    await new Promise(resolve => {release=resolve;});
  });
  service.initialize([{id:'1',content:'收衣服',date:'2026-12-02',time:'12:01'}]);
  setTime(new Date(2026,11,2,12,1));
  await service.check();
  assert.equal(service.getAll()[0].notifiedOn,undefined);
  const check = service.check();
  await service.check();
  assert.equal(attempts,2);
  release();
  await check;
  assert.equal(service.getAll()[0].notifiedOn,'once');
});
