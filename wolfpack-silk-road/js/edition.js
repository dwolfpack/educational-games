/* Demo vs full game. Shared by the page and the node tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WolfpackEdition = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function isFull(product) {
    return !!(product && product.edition === "full");
  }
  function tripsLimit(product) {
    var n = product && product.demoTrips;
    return typeof n === "number" && n >= 0 ? n : 1;
  }
  function roundOver(state, product) {
    if (isFull(product)) return false;
    var trips = state && state.stats ? state.stats.trips : 0;
    return trips >= tripsLimit(product);
  }
  return { isFull: isFull, tripsLimit: tripsLimit, roundOver: roundOver };
});
