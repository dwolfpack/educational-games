(function () {
  "use strict";
  var p = window.WOLFPACK_PRODUCT || {};
  var price = p.priceDisplay || "$5";
  var provider = p.providerLabel || "Lemon Squeezy";
  document.querySelectorAll("[data-price]").forEach(function (el) { el.textContent = price; });
  document.querySelectorAll("[data-provider]").forEach(function (el) { el.textContent = provider; });
  var ready = window.WolfpackShop && window.WolfpackShop.ready(p);
  document.querySelectorAll("[data-checkout]").forEach(function (el) {
    if (ready) {
      el.href = p.checkoutUrl;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.removeAttribute("aria-disabled");
    } else {
      el.href = "#buy";
      el.setAttribute("aria-disabled", "true");
    }
  });
  var note = document.getElementById("shop-wait");
  if (note) note.hidden = !!ready;
  var mail = document.getElementById("support-email");
  if (mail && p.supportEmail && p.supportEmail.indexOf("@") !== -1) {
    mail.hidden = false;
    mail.href = "mailto:" + p.supportEmail;
    mail.textContent = p.supportEmail;
  }
})();
