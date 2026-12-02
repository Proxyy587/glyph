# 06 · Business model & unit economics

> The numbers below are **proposals to validate**, not decisions. Per-generation costs must be measured from real `cost_usd` data before prices are published.

## 1. Principles
- Charge for **outcomes and capacity**, not raw tokens (users think in icons and sets).
- A free tier is acquisition and marketplace supply, but must be cost-capped and abuse-resistant.
- Subscription covers the **app**; **API** is prepaid credits (matches how Quiver separates them, and keeps margin predictable).

## 2. Credit model
One internal unit: **credit**. 1 credit ≈ $0.01 of list price.

| Action | Glyph 1 | Glyph 1 Pro |
| --- | --- | --- |
| Single icon (4 variants) | 4 | 10 |
| Pack item (1 icon) | 3 | 8 |
| Vectorize image | 3 | — |
| Edit by prompt | 2 | 5 |
| Animate (preset) | 1 | — |
| Animate (custom) | 4 | — |
| Re-roll cached prompt | 0–1 | — |

Costs must be set so Glyph 1 stays ≥ 70% gross margin at median model spend. Validate with `cost_usd`.

## 3. Plans (draft)

| | Free | Plus | Pro | Team |
| --- | --- | --- | --- | --- |
| Price / mo | $0 | $12 | $29 | $20 / seat |
| Credits / mo | 60 | 1,500 | 5,000 | 5,000 / seat pooled |
| Model tiers | Glyph 1 | + Pro (metered) | + Pro | + Pro |
| Burst limit | 2 / min | 6 / min | 12 / min | 12 / min |
| Brand Kits | 1 | 5 | 20 | unlimited, shared |
| Private packs | — | ✓ | ✓ | ✓ + roles |
| API access | sandbox | pay-as-you-go | pay-as-you-go + discount | + SSO, audit log |
| Marketplace | publish free packs | publish + sell | + analytics | + team storefront |

Overage: prepaid top-ups with volume discounts; auto-top-up option. Weekly reset (like Quiver) is an alternative to monthly; test both.

> **In code:** `lib/plans.ts` holds this table (rate limits per plan + credit costs). Only the `free` plan is assigned today because users have no plan field yet; enforcement of monthly credits requires the ledger (doc 01 §3.4).

## 4. Revenue streams
1. Subscriptions.
2. API credits.
3. Marketplace take rate (15–30%).
4. Enterprise: private deployments, SSO/SAML, SLA, custom kits, invoicing.
5. Later: sponsored/featured placement for creators.

## 5. Unit economics worksheet (fill with real data)

```
cost per accepted icon = (avg generation cost × avg variants shown) / acceptance rate
gross margin           = 1 − (model cost + infra + payment fees) / revenue
free-tier burn         = free users × avg free credits used × cost per credit
payback                = CAC / (ARPU × gross margin)
```
Levers: cache hit rate, cheaper planner models, QA retry cap, distilled model (doc 02 §2.7), CDN/storage costs.

## 6. Billing implementation notes
- Stripe Checkout + Customer Portal; webhooks update `subscription` and credit grants.
- Credit grants are ledger entries with `expires_at` (monthly grants expire; purchased credits expire in 12 months, disclosed).
- Dunning, proration, tax (Stripe Tax), invoices, VAT IDs for teams.
- Plan stored on the user/team; `lib/plans.ts` is the single source for limits and costs.

## 7. Abuse economics
Require verified email, limit free accounts per IP/device, delay credit grants for new accounts, disposable-email blocklist, automated review for sudden volume spikes.
