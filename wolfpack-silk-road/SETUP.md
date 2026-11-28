# Wolfpack Silk Road: setup for Dror

The public site is the shop and a one-trip demo. The paid game is a zip. Buyers unzip it and open `index.html` in a browser. No server, no child account.

Checkout is not connected yet. The Buy button stays off until you paste a real link in `product.config.js`.

## 1. Payment (Lemon Squeezy)

Lemon Squeezy is the seller of record, so it handles sales tax and VAT. It also emails the buyer a download. That is why this does not use Stripe Payment Links: those do not hand out a private file without a server.

1. Create a Lemon Squeezy account and finish their seller setup (identity and payout). Do this in test mode first.
2. On your computer, from the repo root, run: `node wolfpack-silk-road/scripts/build-zip.mjs`
3. That writes `wolfpack-silk-road/dist/wolfpack-silk-road.zip`. Upload that zip as the product file.
4. Create a product named Wolfpack Silk Road. Price: $5, one time. Attach the zip. Turn on the receipt email so buyers get the download.
5. Copy the checkout link (it looks like `https://your-store.lemonsqueezy.com/checkout/buy/...`).
6. Open `wolfpack-silk-road/product.config.js`. Replace the `checkoutUrl` value with that link. Leave `edition: "demo"` as it is. That flag is what keeps the public site on one trip. The build script switches the copy inside the zip to `full`.
7. Commit and push. GitHub Pages will show a working Buy button.
8. Buy a test copy. Confirm the email has the zip. Unzip it, open `index.html`, then `play.html`, and travel a second time. The second trip should work. On the public site it should not.

Set the refund rules in the Lemon Squeezy dashboard. The shop page tells parents that the checkout page shows those rules.

Do not upload the zip into this git repo. `dist/` is ignored on purpose, so the full game is not sitting on the public site as a file.

## 2. Domain

Do not buy a domain until you want to. Suggestions to check (availability changes):

1. playwolfpack.com
2. wolfpack.games
3. runtogether.games
4. wolfpackplay.com
5. silktrader.games

`wolfpack-silk-road/CNAME` contains `play.example.com` as a placeholder. GitHub Pages only reads a CNAME file in the root of the published site. A CNAME inside this folder does nothing to the current educational-games site. Do not copy it to the repository root: that would attach a custom domain to every free game.

To give this product its own domain:

1. Publish this folder as its own GitHub Pages site (a separate repo, or a Pages site whose files are the contents of `wolfpack-silk-road/`).
2. Put one hostname in that site's root `CNAME` file, for example `play.example.com`. In the repo, also set Settings, Pages, Custom domain, to the same hostname.
3. DNS, at the registrar:
   - Subdomain such as `play.example.com`: a CNAME record from `play` to `dwolfpack.github.io`.
   - Apex domain such as `example.com`: A records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Also add AAAA records `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, and `2606:50c0:8003::153`.
4. Wait for the Pages DNS check, then turn on Enforce HTTPS.

Confirm the IP addresses in GitHub's doc "Configuring a custom domain for your GitHub Pages site" in case they have changed.

Until you do this, the product will be at `https://dwolfpack.github.io/educational-games/wolfpack-silk-road/` after this folder is included in the Pages workflow.

## 3. What you do not need to build

No backend, no license server, no database. The public demo is the same game with `edition: "demo"`. The zip is the same game with `edition: "full"`.

A license-key unlock in the browser was the other option (Lemon Squeezy has a public license API). The zip is more practical here: it works offline, including on a school device that blocks third-party APIs, and a parent does not have to keep a key.
