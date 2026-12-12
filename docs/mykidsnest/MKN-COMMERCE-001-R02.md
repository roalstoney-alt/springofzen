# MyKidsNest Vintage Circus release

December 12, 2026

## Etsy verification

Fresh public reads of all three exact listing URLs returned HTTP 200. Each page named the Mykidsnest shop, displayed its own Add to cart button and stated the delivery format and scope below.

| Website ID | SKU | Etsy listing | Delivery | USD sale / original, observed December 12 |
| --- | --- | --- | --- | --- |
| L1 | MKN-VC-L1 | [4623671163, Inspiration Kit](https://www.etsy.com/listing/4623671163/custom-vintage-circus-kids-bedroom) | Instant PDF and JPG ZIP download | 12.46 / 22.66 |
| L2 / D0 | MKN-VC-D0 | [4638266373, Personalized Room Concept](https://www.etsy.com/listing/4638266373/personalized-vintage-circus-kids-bedroom) | Made-to-order PDF | 31.21 / 56.74 |
| L3 / D1 | MKN-VC-D1 | [4638277273, Handover Pack](https://www.etsy.com/listing/4638277273/personalized-vintage-circus-kids-room) | Made-to-order PDF, XLSX and PDF | 93.68 / 170.34 |

The site displays “View current price on Etsy.” The observed USD amounts live in product metadata for traceability. Etsy governs checkout prices, order processing and delivery. Public verification covered advertised file formats and content, without a purchase or access to seller attachments.

## Release scope

The reference review branch was at `87ec14aad0aef573e48e648b0ce7e5e6a81cc692`. GitHub main was at `6020cb44978b9ffd5bcc347243880d29b12a1689`. The release starts on that main and brings across only the MyKidsNest site tree, including the already-live Room Together browser experience. No Metricool commits, package script changes or other projects are included.

The checkout links use the centrally verified listing map. Home, How It Works, the Vintage Circus page, the parent page and the planner give each product a direct route to Etsy. In the planner, the selected world remains the primary next step. A clearly labelled disclosure reveals the unrelated Vintage Circus options only when the visitor chooses it. Existing illustrative sample images remain public.

The local `mkn:etsy_outbound_click` event contains the product ID, theme, listing ID and fixed source surface. It has no visitor data and no network collector. Its dispatch was tested by clicking each CTA. No sales were inferred.

## Production safeguards

Cloudflare account `f2e22e5cefa40fa25e8a461a149ae12c`, Worker `mykidsnest-site`, domains `mykidsnest.com` and `www.mykidsnest.com`. Pre-release deployment `5ef0ea78-7727-4238-a22e-4fe80fa922cf` served prior Worker version `2f5bdcf5-d905-4df8-97e5-320283214d4c` at 100%. The prior version is still listed and is the rollback target.

The version workflow uploads code and assets from a clean Git checkout, attaches the release SHA as a version annotation, and then sets that version to 100%. Existing bindings, routes, retention configuration, secrets, and inquiry behavior are kept. The public verification uses fresh Chrome sessions, real navigation to each MyKidsNest page, and a read-only inquiry availability check. The browser follows the Etsy CTA destination on a test route while Etsy listing availability is verified independently.
