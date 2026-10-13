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
  if (typeof module !== 'undefined' && module.exports) module.exports = { resolveHomeOperator };
  else root.resolveHomeOperator = resolveHomeOperator;
})(typeof window === 'undefined' ? globalThis : window);
