'use client';

// Homepage: handles the fade-in of sections. The background is plain dark.
// Unused images kept in public/home for an easy switch back: Moe's photo
// (moe-hero*.webp) and the old man/woman figures (fig-*.webp).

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

  return null;
}
