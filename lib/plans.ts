/**
 * Single source of truth for plans, rate limits and credit costs.
 * See docs/roadmap/06-business-model.md. Numbers are proposals to validate
 * against real `cost_usd` data; only the `free` plan is assigned today.
 */

export type PlanId = "free" | "plus" | "pro" | "team";
export type ModelTier = "glyph-1" | "glyph-1-pro";
export type CreditAction =
  | "single"
  | "logo"
  | "pack-item"
  | "vectorize"
  | "edit"
  | "animate-preset"
  | "animate-custom";

export type Plan = {
  id: PlanId;
  label: string;
  monthlyCredits: number;
  /** Icons per minute / hour / day (a pack item counts as 1). */
  limits: { perMinute: number; perHour: number; perDay: number };
  tiers: readonly ModelTier[];
};

/** Free limits stay env-tunable so existing deployments behave identically. */
const FREE_LIMITS = {
  perMinute: Number(process.env.GLYPH_RATE_LIMIT_BURST ?? 4),
  perHour: Number(process.env.GLYPH_RATE_LIMIT_HOURLY ?? 20),
  perDay: Number(process.env.GLYPH_RATE_LIMIT_DAILY ?? 50),
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    label: "Free",
    monthlyCredits: 60,
    limits: FREE_LIMITS,
    tiers: ["glyph-1"],
  },
  plus: {
    id: "plus",
    label: "Plus",
    monthlyCredits: 1500,
    limits: { perMinute: 6, perHour: 120, perDay: 400 },
    tiers: ["glyph-1", "glyph-1-pro"],
  },
  pro: {
    id: "pro",
    label: "Pro",
    monthlyCredits: 5000,
    limits: { perMinute: 12, perHour: 300, perDay: 1000 },
    tiers: ["glyph-1", "glyph-1-pro"],
  },
  team: {
    id: "team",
    label: "Team",
    monthlyCredits: 5000,
    limits: { perMinute: 12, perHour: 300, perDay: 1000 },
    tiers: ["glyph-1", "glyph-1-pro"],
  },
};

/** Credits charged per action and tier (1 credit ≈ $0.01 list price). */
export const CREDIT_COSTS: Record<CreditAction, Record<ModelTier, number>> = {
  single: { "glyph-1": 4, "glyph-1-pro": 10 },
  logo: { "glyph-1": 8, "glyph-1-pro": 20 },
  "pack-item": { "glyph-1": 3, "glyph-1-pro": 8 },
  vectorize: { "glyph-1": 3, "glyph-1-pro": 3 },
  edit: { "glyph-1": 2, "glyph-1-pro": 5 },
  "animate-preset": { "glyph-1": 1, "glyph-1-pro": 1 },
  "animate-custom": { "glyph-1": 4, "glyph-1-pro": 4 },
};

/** Until users carry a plan field, everyone is on Free. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function planForUser(_userId: string): Plan {
  return PLANS.free;
}

export function creditCost(
  action: CreditAction,
  tier: ModelTier = "glyph-1",
  units = 1,
): number {
  return CREDIT_COSTS[action][tier] * Math.max(1, units);
}
