// The two plans people can buy. This file is the single source of truth:
// the site shows these prices, and checkout charges the Stripe Price with the
// matching lookup key (app/api/create-checkout-session/route.ts creates that
// Price in Stripe the first time it is needed, so no dashboard setup is required).
//
// To change a price later, change the amount AND give it a new lookup key, so
// people already subscribed stay on the price they signed up for.

export type Plan = 'monthly' | 'quarterly';

export type PlanDetails = {
  amountCents: number;
  intervalMonths: number;
  lookupKey: string;
  nickname: string;
};

export const PLANS: Record<Plan, PlanDetails> = {
  monthly: { amountCents: 2900, intervalMonths: 1, lookupKey: 'rebuilt_monthly_2900', nickname: 'Monthly ($29)' },
  quarterly: { amountCents: 7000, intervalMonths: 3, lookupKey: 'rebuilt_3month_7000', nickname: 'Every 3 months ($70)' },
};

const MONTHLY = PLANS.monthly.amountCents / 100; // 29
const QUARTERLY = PLANS.quarterly.amountCents / 100; // 70

const money = (n: number) => `$${(Math.round(n * 100) / 100).toFixed(2)}`;
const whole = (n: number) => (Number.isInteger(n) ? `$${n}` : money(n));

export const PRICES = {
  monthly: whole(MONTHLY), // "$29"
  quarterly: whole(QUARTERLY), // "$70"
  quarterlyPerMonth: money(QUARTERLY / 3), // "$23.33"
  quarterlySavePct: Math.round((1 - QUARTERLY / (MONTHLY * 3)) * 100), // 20
};

export function parsePlan(value: unknown): Plan {
  return value === 'quarterly' ? 'quarterly' : 'monthly';
}
