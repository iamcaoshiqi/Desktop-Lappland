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
  function getHomeQuickChoices(catalog, selectedId) {
    const preferred = ['lappland', 'splappland', 'wisadel', 'shu'];
    const choices = preferred.map(id => catalog.find(operator => operator.id === id)).filter(Boolean);
    for (const operator of catalog) {
      if (choices.length >= 4) break;
      if (!choices.includes(operator) && !operator.avatarSubtitle) choices.push(operator);
    }
    const selected = catalog.find(operator => operator.id === selectedId);
    if (selected && !choices.includes(selected)) {
      if (choices.length === 4) choices[3] = selected;
      else choices.push(selected);
    }
    return choices;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { resolveHomeOperator, getHomeQuickChoices };
  else { root.resolveHomeOperator = resolveHomeOperator; root.getHomeQuickChoices = getHomeQuickChoices; }
})(typeof window === 'undefined' ? globalThis : window);
