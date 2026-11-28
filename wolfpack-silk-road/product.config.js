/* Wolfpack Silk Road
   This is the ONLY file to edit when you connect payment.
   Steps: SETUP.md

   edition
     "demo"  public website. Players get one trip, then a paywall.
     "full"  the zip from scripts/build-zip.mjs. Do not publish that zip
             on the free website.
*/
(function (root) {
  root.WOLFPACK_PRODUCT = {
    brand: "Wolfpack",
    tagline: "Run Together",
    productName: "Wolfpack Silk Road",
    priceDisplay: "$5",
    priceCents: 500,
    currency: "USD",
    provider: "lemonsqueezy",
    providerLabel: "Lemon Squeezy",

    /* Paste the full https checkout link from Lemon Squeezy.
       Leave REPLACE_ME in place until the product exists.
       The Buy button stays off while REPLACE_ME is in this URL. */
    checkoutUrl: "https://wolfpack.lemonsqueezy.com/checkout/buy/REPLACE_ME",

    edition: "demo",
    /* Free preview length: completed journeys. */
    demoTrips: 1,

    /* Optional. Shown in the footer when it contains an @. */
    supportEmail: ""
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
