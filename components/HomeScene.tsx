'use client';

// Homepage background: Moe's photo, faded, fixed behind the whole page
// (see .hm-photo-bg in app/home.css). Also handles the fade-in of sections.
// The old man/woman figures (public/home/fig-*.webp) are kept in the repo, unused.

import { useEffect } from 'react';

export default function HomeScene() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.hm-reveal'));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return <div className="hm-photo-bg" aria-hidden="true" />;
}
