const ReminderModel = (() => {
  function dayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  function targetDate(item, now = new Date()) {
    const day = item.daily ? dayKey(now) : item.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time || '')) return null;
    const date = new Date(`${day}T${item.time}:00`);
    return Number.isFinite(date.getTime()) && dayKey(date) === day ? date : null;
  }
  function sortByDate(items, now = new Date()) {
    return [...items].sort((a, b) => {
      const first = targetDate(a, now)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const second = targetDate(b, now)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return first - second;
    });
  }
  function validateReminder(item, now = new Date()) {
    const errors = {};
    if (!item.content?.trim()) errors.content = '请填写提醒事项标题。';
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time || '')) errors.time = '请选择有效时间。';
    const target = targetDate(item, now);
    if (!item.daily && (!target || target <= now)) errors.date = '请选择未来的日期与时间。';
    return errors;
  }
  function isCompleted(item, now = new Date()) {
    return item.daily ? item.completedOn === dayKey(now) : Boolean(item.completedOn);
  }
  function todaySummary(items, now = new Date()) {
    const today = sortByDate(items.filter(item => item.daily || item.date === dayKey(now)), now);
    const completedCount = today.filter(item => isCompleted(item, now)).length;
    const pendingCount = today.length - completedCount;
    return {items:today, completedCount, pendingCount, allCompleted:today.length > 0 && pendingCount === 0};
  }
  function isDue(item, now = new Date()) {
    if (isCompleted(item, now) || item.notifiedOn === (item.daily ? dayKey(now) : 'once')) return false;
    const target = targetDate(item, now);
    return Boolean(target && now - target >= 0 && now - target < 60000);
  }
  return { dayKey, targetDate, sortByDate, validateReminder, isCompleted, isDue, todaySummary };
})();
if (typeof module !== 'undefined') module.exports = ReminderModel;
