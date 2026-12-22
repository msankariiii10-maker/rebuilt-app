import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { PLANS, parsePlan, type Plan } from '@/lib/plans';

// This route mirrors Stripe's own "create-checkout-session" quickstart
// pattern, adapted to a Next.js Route Handler. It finds the Stripe Price for
// the chosen plan by its lookup_key, then creates a subscription Checkout
// Session and redirects the browser straight to Stripe's hosted checkout page.
//
// The form sends only "monthly" or "quarterly", never a Stripe price or lookup
// key, so nobody can swap in some other Price.
//
// The Prices themselves come from lib/plans.ts. If the Stripe account (sandbox
// or live) doesn't have a Price for a plan yet, it is created here on first use,
// so changing a price never needs a trip to the Stripe Dashboard.

const PRODUCT_NAME = 'Rebuilt Program';
// Lookup keys of earlier prices, used only to find the existing product.
const OLD_LOOKUP_KEYS = ['rebuilt_monthly', 'rebuilt_yearly'];

async function productId(): Promise<string> {
  const { data: old } = await stripe.prices.list({ lookup_keys: OLD_LOOKUP_KEYS, limit: 10 });
  const fromOld = old.find((p) => p.product)?.product;
  if (fromOld) return typeof fromOld === 'string' ? fromOld : fromOld.id;

  const { data: products } = await stripe.products.list({ active: true, limit: 100 });
  const named = products.find((p) => p.name === PRODUCT_NAME);
  if (named) return named.id;

  const created = await stripe.products.create({ name: PRODUCT_NAME });
  return created.id;
}

async function priceId(plan: Plan): Promise<string> {
  const want = PLANS[plan];
  const { data } = await stripe.prices.list({ lookup_keys: [want.lookupKey], active: true, limit: 1 });
  const found = data[0];
  if (
    found &&
    found.currency === 'usd' &&
    found.unit_amount === want.amountCents &&
    found.recurring?.interval === 'month' &&
    found.recurring.interval_count === want.intervalMonths
  ) {
    return found.id;
  }

  const created = await stripe.prices.create({
    product: await productId(),
    currency: 'usd',
    unit_amount: want.amountCents,
    recurring: { interval: 'month', interval_count: want.intervalMonths },
    lookup_key: want.lookupKey,
    transfer_lookup_key: true,
    nickname: want.nickname,
    metadata: { rebuilt: 'plan', plan },
  });
  return created.id;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const plan = parsePlan(formData.get('plan'));

  const origin = req.headers.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL!;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [
        {
          price: await priceId(plan),
          quantity: 1,
        },
      ],
      // After paying, Stripe sends the customer to "create your password"
      // ({CHECKOUT_SESSION_ID} is filled in by Stripe).
      success_url: `${origin}/create-password?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
    });

    // Redirect the browser directly to Stripe's hosted checkout page.
    return NextResponse.redirect(session.url!, 303);
  } catch (err: any) {
    console.error('Stripe checkout session error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
