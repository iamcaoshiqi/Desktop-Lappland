const fs = require('node:fs');
const path = require('node:path');
const ReminderModel = require('./renderer/reminder-model');

function sameSchedule(a, b) {
  return a.id === b.id && a.date === b.date && a.time === b.time && Boolean(a.daily) === Boolean(b.daily);
}

function createReminderService({filePath, notify, onChange = () => {}, onError = () => {}, now = () => new Date()}) {
  let reminders = null;
  const pending = new Set();
  try {
    const saved = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!Array.isArray(saved)) throw new Error('Invalid reminder data');
    reminders = saved;
  } catch (error) {
    if (error.code !== 'ENOENT') onError(error);
  }

  function getAll() { return (reminders || []).map(item => ({...item})); }
  function commit(items) {
    fs.mkdirSync(path.dirname(filePath), {recursive:true});
    fs.writeFileSync(`${filePath}.tmp`, JSON.stringify(items), 'utf8');
    fs.renameSync(`${filePath}.tmp`, filePath);
    reminders = items;
    const saved = getAll();
    onChange(saved);
    return saved;
  }
  function initialize(legacy = []) {
    return reminders === null ? commit(legacy.map(item => ({...item}))) : getAll();
  }
  function update(items) {
    if (!Array.isArray(items)) throw new Error('Invalid reminder data');
    return commit(items.map(item => {
      const current = (reminders || []).find(previous => sameSchedule(previous, item));
      // A list edit racing with delivery must not erase the delivered marker.
      return current?.notifiedOn ? {...item,notifiedOn:current.notifiedOn} : {...item};
    }));
  }
  async function check() {
    const currentTime = now();
    for (const item of ReminderModel.sortByDate(getAll(), currentTime)) {
      const latest = (reminders || []).find(previous => sameSchedule(previous, item));
      if (!latest || pending.has(item.id) || !ReminderModel.isDue(latest, currentTime)) continue;
      pending.add(item.id);
      try {
        await notify({...item,date:ReminderModel.dayKey(ReminderModel.targetDate(item,currentTime))});
        const current = (reminders || []).find(previous => sameSchedule(previous, item));
        if (current) {
          const notifiedOn = item.daily ? ReminderModel.dayKey(currentTime) : 'once';
          commit(reminders.map(previous => previous === current ? {...previous,notifiedOn} : previous));
        }
      } catch (error) {
        onError(error);
      } finally {
        pending.delete(item.id);
      }
    }
  }
  return {getAll, initialize, update, check};
}

module.exports = {createReminderService};
