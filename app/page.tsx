// The marketing homepage — dark "clinic" look to match the program pages, on a
// plain dark background (section fade-ins in components/HomeScene.tsx).

import './home.css';
import HomeScene from '@/components/HomeScene';
import PlanPicker from '@/components/PlanPicker';
import { createAdminClient } from '@/lib/supabaseAdmin';
import { PRICES } from '@/lib/plans';

// Real member stories only: notes that members wrote AND ticked "happy for Rebuilt to share anonymously".
// Nothing shows here until a real member has agreed to share one.
export const revalidate = 600;
async function getQuotes(): Promise<{ i: string; name: string; text: string }[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from('checkins')
      .select('user_id, note, day')
      .eq('share_ok', true)
      .not('note', 'is', null)
      .order('day', { ascending: false })
      .limit(60);
    const seen = new Set<string>();
    const out: { i: string; name: string; text: string }[] = [];
    for (const r of data ?? []) {
      const t = (r.note ?? '').trim();
      if (t.length < 20 || seen.has(r.user_id)) continue;
      seen.add(r.user_id);
      out.push({ i: 'R', name: 'Rebuilt member', text: t });
      if (out.length >= 3) break;
    }
    return out;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const QUOTES = await getQuotes();
  return (
    <div className="hm-root">
      <HomeScene />

      <main className="hm-main">
        {/* HERO */}
        <div className="hm-wrap hm-hero">
          <div className="txt">
            <h1 className="hm-h1 hm-welcome">
              <span className="pre">Welcome to the</span>
              MSK <em>Rebuilt</em> program.
            </h1>
            <p className="hm-lead hm-lead-solo">
              Nobody gets rebuilt overnight. You do it <b>brick by brick</b>: one session, one small win, one stronger day at a time.
              That&apos;s how I rebuilt myself, and I made this program so you can too. Come build with us.
            </p>
            <div className="hm-cta-row">
              <a className="hm-btn" href="/checkout">
                Join our community →
              </a>
              <a className="hm-btn ghost" href="#story">
                Read my story
              </a>
            </div>
            <div className="hm-price-note">
              <b>{PRICES.monthly}</b> / month, or just <b>{PRICES.quarterlyPerMonth}</b> / month billed every 3 months · cancel anytime
            </div>
            <div className="hm-badge">
              <i />
              Built by a PT student who lived it.
            </div>
          </div>
          <div className="hm-scroll">
            <span />
            Scroll
          </div>
        </div>

        {/* STORY */}
        <section className="hm-section" id="story">
          <div className="hm-wrap">
            <div className="hm-reveal">
              <div className="hm-sec-eyebrow">My story</div>
              <h2 className="hm-h2">
                Why I built <em>MSK Rebuilt</em>
              </h2>
            </div>
            <div className="hm-story hm-reveal">
              <p>
                My back pain started long before my diagnosis. For about three years I lived with it, and then two herniated discs made
                everything harder for three more. I tried every solution I could find: heat packs, massages, stretching, chiropractors,
                even physical therapy. I spent a lot of money and kept getting the same results.
              </p>
              <p>
                So I stopped looking for a quick fix and started building my own. As a physical therapy student, I rebuilt my body the way
                I was learning to help others: patiently, with purpose, <b>one small step at a time</b>. Two months in, most of my pain was
                gone, and I finally felt like myself again.
              </p>
              <p>
                That routine became MSK Rebuilt. I made it for anyone who&apos;s tried everything and is ready for something that actually
                helps them build their way back. <b>I&apos;d love for you to be part of it.</b>
              </p>
            </div>
          </div>
        </section>

        {/* JOIN */}
        <section className="hm-join" id="join">
          <div className="hm-wrap">
            <div className="hm-join-card hm-reveal">
              <div className="hm-sec-eyebrow">Start today</div>
              <h2 className="hm-h2">
                Build yourself from
                <br />
                the <em>ground up.</em>
              </h2>
              <PlanPicker />
            </div>
          </div>
        </section>

        {/* TESTIMONIALS: only real, consented member notes; hidden until there are some */}
        {QUOTES.length > 0 && (
        <section className="hm-section">
          <div className="hm-wrap">
            <div className="hm-reveal">
              <div className="hm-sec-eyebrow">Community</div>
              <h2 className="hm-h2">
                Real results within
                <br />
                the <em>community.</em>
              </h2>
            </div>
            <div className="hm-grid">
              {QUOTES.map((q) => (
                <div className="hm-quote hm-reveal" key={q.name}>
                  <div className="mark">“</div>
                  <p>{q.text}</p>
                  <div className="hm-who">
                    <div className="hm-av">{q.i}</div>
                    {q.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}
      </main>

      <footer className="hm-footer">
        <div className="hm-wrap">
          <div className="row">
            <a href="/" className="logo logo-img" aria-label="MSK Rebuilt home">
              <img src="/brand/msk-rebuilt.png" alt="MSK Rebuilt" width="417" height="136" />
            </a>
            <div className="links">
              <a href="/legal/privacy">Privacy Policy</a>
              <a href="/legal/terms">Terms</a>
              <a href="/legal/medical">Medical Disclaimer</a>
            </div>
            <a className="mail" href="mailto:mskrebuilt@gmail.com">
              mskrebuilt@gmail.com
            </a>
          </div>
          <p style={{ marginTop: 22 }}>
            <small>Not a substitute for medical diagnosis. Built by a PT student.</small>
          </p>
        </div>
      </footer>
    </div>
  );
}
