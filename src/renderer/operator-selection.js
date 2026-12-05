(function (root) {
  function resolveHomeOperator(catalog, savedId) {
    const legacyIds = new Map([
      ['lappland-decadenza', 'splappland'],
      ['lappland-humble', 'splappland_skin_wxdqb'],
      ['lappland-elegant-omen', 'lappland_skin_ezdy'],
      ['zuo-le', 'zuole']
    ]);
    const id = legacyIds.get(savedId) || savedId;
    return catalog.find(operator => operator.id === id)
      || catalog.find(operator => operator.id === 'lappland') || catalog[0];
  }
  function getHomeQuickChoices(catalog) {
    return catalog.slice(0, 4);
  }
  function updateHomeQuickChoices(catalog, selectedId, saved) {
    const validIds = new Set(catalog.map(operator => operator.id));
    const savedSlots = Array.isArray(saved?.slots) ? saved.slots : [];
    const slots = getHomeQuickChoices(catalog).map((_, index) => validIds.has(savedSlots[index]) ? savedSlots[index] : null);
    for (let index = 0; index < slots.length; index++) {
      if (slots[index] === null) slots[index] = catalog.find(operator => !slots.includes(operator.id)).id;
    }
    // Older saves tracked recency; infer their active slot without moving any entries.
    const activeSlot = Number.isInteger(saved?.activeSlot) && saved.activeSlot >= 0 && saved.activeSlot < slots.length
      ? saved.activeSlot : Math.max(0, slots.indexOf(selectedId));
    if (validIds.has(selectedId)) slots[activeSlot] = selectedId;
    return { slots, activeSlot };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { resolveHomeOperator, getHomeQuickChoices, updateHomeQuickChoices };
  else { root.resolveHomeOperator = resolveHomeOperator; root.getHomeQuickChoices = getHomeQuickChoices; root.updateHomeQuickChoices = updateHomeQuickChoices; }
})(typeof window === 'undefined' ? globalThis : window);
