'use client';

// The Monthly / 3 months switch in the homepage "Start today" card.
// The 3-month plan is shown as its monthly cost ($23.33 / month) so the saving is easy to see,
// and the button sends people to checkout with that plan already picked.

import { useState } from 'react';
import { PRICES, type Plan } from '@/lib/plans';

export default function PlanPicker() {
  const [plan, setPlan] = useState<Plan>('monthly');
  const quarterly = plan === 'quarterly';

  return (
    <>
      <div className="hm-toggle" role="group" aria-label="Billing">
        <button type="button" aria-pressed={!quarterly} onClick={() => setPlan('monthly')}>
          Monthly
        </button>
        <button type="button" aria-pressed={quarterly} onClick={() => setPlan('quarterly')}>
          3 months <span className="save">SAVE {PRICES.quarterlySavePct}%</span>
        </button>
      </div>
      <div className="hm-price">
        {quarterly ? PRICES.quarterlyPerMonth : PRICES.monthly}
        <small>/ month</small>
      </div>
      <div className="hm-price-sub">
        {quarterly ? (
          <>
            Billed <b>{PRICES.quarterly}</b> every 3 months · save {PRICES.quarterlySavePct}%
          </>
        ) : (
          'Billed monthly · cancel anytime'
        )}
      </div>
      <div className="hm-perks">
        <span>Progressive strength program</span>
        <span>Levels that grow with you</span>
        <span>Daily pain tracking</span>
        <span>Cancel anytime</span>
      </div>
      <a className="hm-btn" href={`/checkout?plan=${plan}`}>
        Join our community →
      </a>
    </>
  );
}
