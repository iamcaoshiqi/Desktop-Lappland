(function (root) {
  function resolveHomeOperator(catalog, savedId) {
    return catalog.find(operator => operator.id === savedId)
      || catalog.find(operator => operator.id === 'lappland') || catalog[0];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { resolveHomeOperator };
  else root.resolveHomeOperator = resolveHomeOperator;
})(typeof window === 'undefined' ? globalThis : window);
