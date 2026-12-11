# MyKidsNest commercial alignment review

December 11, 2026 · LOCAL_PREVIEW_READY — OWNER_REVIEW_REQUIRED

The review build runs at http://127.0.0.1:8797/. The isolated checkout is `/Users/roal/Documents/ChatGPT/Oil-dpe/worktrees/mykidsnest-commerce-001` on `codex/mkn-commerce-001`. This was a local implementation cycle. The public site, Etsy and Cloudflare settings were left as found.

## Production baseline

- Source checkout `/Volumes/macos/mykidsnest/staging-repo` was on `release/mkn-room-together-001-replacement` at `ded40d934404c706bdd63dc60afc1630345d1ea0`. It had one untracked folder, `sites/mykidsnest/01-hero/`, preserved in place and excluded from the isolated checkout.
- The production release receipt identifies that commit with Worker `mykidsnest-site`, the apex and www custom domains and a Worker-first static asset binding. The Worker handles canonical routes, security headers, the inquiry API, D1 and inquiry retention. The current deployment ID and Worker environment were not re-read from the account. Source `wrangler.jsonc`, worker bindings, database code, migrations and collection controls are unchanged.
- The old homepage opened with an Ocean/Space/Forest carousel and links to enter worlds or start the planner. The parent area directed users to the planner, the workflow guide or an adult inquiry. The worlds and `/parents/` offered themed planner and inquiry links. `/contact/` pointed at the same inquiry form. The FAQ said no verified Etsy listing was linked. No commerce checkout was exposed.
- The Room Together planner took five adult choices and generated a browser-only printable plan. Generate a plan from any of the three worlds on the baseline to reproduce the missing post-plan route to a product. The new result retains the themed experience link, adds the Vintage Circus preview and points to personalized package availability.
- Production `/request/` loaded in real Chrome at 1440×900 and 390×844. The JavaScript availability request returned HTTP 200, the adult-inquiry availability message appeared and the disabled fieldset became enabled. The document widths matched each viewport. No production inquiry was submitted. Backend persistence and duplicate handling were exercised using synthetic data on local fixtures only. The current receiving and reply process for dedicated trade inquiries remains unverified.
- The inquiry service requires its enable flag, policy, retention setting, D1 binding and challenge secret. The form starts disabled. It collects adult contact and bounded preferences, with optional paired room measurements and explicit consent. The privacy notice documents keyed short-lived abuse controls, 30-day active inquiry retention and no public read API. The planner keeps answers in the browser. No new fields, cookies, third-party scripts or network analytics were added.
- No issue or commit matching `MKN-ENG-001` was found in the scoped MyKidsNest records, local Git history or this repository’s GitHub issue search. The specific ticket is UNKNOWN. The currently observable request-page availability bug could not be reproduced at either tested width. With inquiry collection unavailable in local preview, the form stays disabled, explains the state and offers retry. With JavaScript off, it stays disabled.

## Etsy and product configuration

[Listing 4623671163](https://www.etsy.com/listing/4623671163/custom-vintage-circus-kids-bedroom) was read from Etsy using a fresh US fetch. The listing showed Add to cart, USD 12.47 sale and USD 22.68 original price, and a description specifying five pre-designed PNG files and instant digital access after confirmed payment. This verifies the visible listing and its stated base delivery. Checkout, the attached file identities, UK checkout and Etsy seller settings were not verified.

The listing title includes “Custom” and “Personalized Digital Room Design.” The interface also exposes a paid D1 construction-drawing option. That conflicts with the Standard scope and the D1 hold. The November 23 source package contains original concept files and an earlier made-to-order listing draft. It does not identify the exact five files attached to the current instant download. Correct scope and attached delivery remain unverified. No other listing URL was inferred.

The new source of truth is `sites/mykidsnest/public/assets/commerce/products.js`.

| ID | Public name | Proposed USD | Status | Purchase behavior |
| --- | --- | ---: | --- | --- |
| L1 | Room Inspiration Kit | 12.50 | LISTING_REVIEW, live visibility verified and alignment UNKNOWN | Shows purchase paused. The known listing is recorded for review. |
| L2 | Personalized Room Concept | 49.00 | PENDING | Availability and delivery terms shown as pending. No listing URL. |
| L3 | Room Design & Handover Pack | 149.00 | HOLD | Hold shown. No listing URL. |

The purchase renderer requires verified availability, explicit Etsy CTA mode, a verification date and an Etsy listing URL. Proposed prices are visibly marked. The product page, homepage, FAQ and planner take shared status, format or checkout behavior from the configuration. The product page uses resized versions of the Vintage Circus panorama and reading-nook originals from the November 23 source bundle. These are illustrative artwork previews from the existing collection. They are not presented as proof of exact attachments or completed installations. The December 6 D0 archive describes a conceptual example, including 4.0 × 3.0 × 2.7 m dimensions. These are unsurveyed and were omitted from public copy to avoid implying as-built dimensions or dimensions included in L1.

## Conversion measurement

Local DOM signals exist for `theme_view`, `package_view`, `planner_started`, `planner_completed` and `sample_viewed`. The verified Etsy button would signal `etsy_outbound_click`; it is inactive with the current configuration. The trade route is visibly unavailable, so `trade_inquiry_started` and `trade_inquiry_submitted` have no legitimate trigger. No event-level analytics receiver was found in the repo, deployment config or browser test traffic. The signals carry no payload and are neither sent nor stored. Cloudflare traffic analytics, if available, would not itself provide these event counts. An Etsy click would not count as a sale.

## Verification and acceptance

| Status | Evidence |
| --- | --- |
| PASS | The new homepage explains the offer and links to the catalogue section, planner, process and professional page. The three original theme experiences and the carousel still load. All 36 protected original runtime/style/media files remain byte-identical. |
| PASS | Chrome functional QA at 1440×900 and 390×844 covered samples, package locks, FAQ, planner start/result/reset, themed next steps and print stylesheet. The 320px checks and both canonical redirects passed. No browser errors or external requests occurred on preview. |
| PASS | The production inquiry form was enabled in a read-only check. Local browser QA verified the unavailable and no-JavaScript states. The local HTTP test confirmed synthetic consented storage, deduplication and cleanup. |
| PASS | The trade page explains professional boundaries, offers the public sample and clearly states that trade inquiries and bespoke sample requests are currently unavailable. |
| FAIL | Acceptance requires at least one aligned, verified Etsy purchase path. L1 is paused because the title, paid add-on and downloadable-file evidence do not match the proposed contract. |
| UNKNOWN | Etsy seller attachment mapping, dedicated trade receiving process, event collector and exact MKN-ENG-001 ticket. |
| OWNER REVIEW | Reconcile L1 title, scope, paid option and five download files against the product contract. Validate operating terms and a separate listing before offering L2. L3 stays on hold until separately approved. |

Test results: 21/21 MyKidsNest Node tests, 30/30 repository Node tests, static QA across 64 public files (16 HTML pages) with zero failures and `git diff --check` clean. Browser QA code and desktop/mobile screenshots are in `/Users/roal/Documents/ChatGPT/Oil-dpe/artifacts/mykidsnest/commerce-001`.

## Review branch

Run `git show --name-status HEAD` in the isolated checkout for the full changed-file list. The scope covers the commerce configuration, homepage, Vintage Circus and professional pages, FAQ, planner continuation, theme-view hooks, new route handling, sitemap, existing artwork previews and the new checkout gate test. GitHub `main` was observed at `6020cb44978b9ffd5bcc347243880d29b12a1689`, so a review branch from the verified production source also includes the earlier Room Together release history. This publish command pushes only the review branch.

```sh
git -C /Users/roal/Documents/ChatGPT/Oil-dpe/worktrees/mykidsnest-commerce-001 push -u origin codex/mkn-commerce-001
```
