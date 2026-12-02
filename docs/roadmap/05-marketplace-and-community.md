# 05 · Marketplace & community

Goal: users create custom icon plates (packs) and publish, share, remix and sell them. This doubles as the main SEO and acquisition engine.

## 1. Cold-start reality
A marketplace without supply is empty and without demand is dead. Sequence it:
1. **Free Discover feed** (supply = our users' public creations + official packs).
2. **Remix + collections** (engagement, no money movement).
3. **Paid packs + payouts** (only after ≥200 public packs and steady traffic).

## 2. Entities

```
Creator (user) 1─* Pack 1─* Icon
Pack 1─* PackVersion        (immutable snapshots; downloads reference a version)
Pack *─* Tag / Category
User *─* Collection *─* Pack
Pack 1─* Purchase / Download / Like / Report
```
Pack fields: title, slug, description, license, price (0 = free), preview image, grid, stroke, kit snapshot, tags, status (`draft | in_review | published | unlisted | removed`), version.

## 3. Surfaces
- **Discover:** trending / new / top this week; filters by style, grid, category, price, license. Replaces the `/library` placeholder.
- **Pack page (SEO landing):** live preview on light/dark, icon grid with search, copy-as-React, license box, "Remix", "Install" (`npx glyph add`), related packs. Server-rendered with JSON-LD and OG image.
- **Creator profile:** bio, packs, followers, earnings (private).
- **Publish flow:** pick a set → name/tags/license/price → automated checks → preview → publish. Versioning for updates, with a changelog.
- **Collections:** save packs, organize per project, share lists.

## 4. Quality & trust (automated gate before publish)
- Valid and sanitized SVG, size/complexity limits, consistent grid and stroke across the pack (Auto-QA, doc 02).
- Minimum count (e.g., ≥12 icons), unique names, preview generated.
- Duplicate/plagiarism detection: perceptual hash of rendered icons against existing packs; flag >N matches.
- Trademark check against a brand list; NSFW/abuse classifier on prompts and renders.
- Reporting + takedown workflow with SLA; repeat-infringer policy.

## 5. Remix & attribution
- Remix creates a derived pack preserving `parentPackId`; license inheritance rules (e.g., a CC-BY-style free license requires attribution; paid licenses are not remixable).
- Show lineage ("Remixed from …"), count remixes for creator reputation.

## 6. Payments (Stripe Connect)
- Creators onboard to Connect Express; platform fee 15–30% (decide by cost + competitor rates); buyers pay once per pack/version or per license tier.
- Handle taxes (Stripe Tax), refunds (7-day no-questions for digital goods unless downloaded > N times), chargebacks, payout holds for new creators.
- Ledger entries for every sale/fee/payout; creator dashboard with earnings and downloads.
- Legal: marketplace terms, creator agreement, DMCA agent, privacy policy, age gating.

## 7. Growth loops
- Every generated set has a one-click "Publish" and a "Share" link with an OG image of the pack.
- Pack pages rank for long-tail queries ("fitness icon set outline SVG").
- Embed badge "Made with Glyph" on free-tier CDN embeds.
- Weekly featured creators; seasonal packs; creator referral credit.

## 8. Seeding plan
- 20–30 official free packs across verticals (SaaS, fintech, health, e-commerce, dev tools, social, education) generated with Brand Kit consistency and human-curated.
- Invite 20 designers/devs for early-access packs with 100% revenue for the first 6 months.

## 9. Metrics
Published packs, downloads/pack, remix rate, free→paid conversion, creator retention, report rate, time-to-publish.

## 10. Data model additions (draft)
`pack`, `pack_version`, `pack_icon`, `pack_tag`, `collection`, `collection_pack`, `like`, `purchase`, `payout`, `report`, `creator_profile`. Assets in object storage (doc 01 §3.2), only metadata in Postgres.
