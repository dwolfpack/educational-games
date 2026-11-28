/* Checkout link helper. The URL lives in product.config.js. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WolfpackShop = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function ready(product) {
    var url = product && product.checkoutUrl;
    if (typeof url !== "string") return false;
    if (!/^https:\/\//i.test(url)) return false;
    if (url.indexOf("REPLACE_ME") !== -1) return false;
    return true;
  }
  function open(product) {
    if (!ready(product) || typeof window === "undefined") return false;
    window.open(product.checkoutUrl, "_blank", "noopener,noreferrer");
    return true;
  }
  return { ready: ready, open: open };
});
