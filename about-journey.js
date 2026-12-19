import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

/**
 * ABOUT ME — ported from Dynamic-Portfolio-Website-'s "MY JOURNEY" section.
 *
 * Scroll-driven sequence:
 * 1. "ABOUT ME" cloud pop-up on cream
 * 2. Sky image expands to full viewport
 * 3. Winding road draws itself while milestone cards pop in
 * 4. Paper airplane launches at the end
 */
gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

function initAboutJourney() {
  const section = document.querySelector('#about.about-journey-sec');
  if (!section) return;

  const video = section.querySelector("[data-videogrow='video']");
  if (!video) return;

  const img = video.children[0];
  const titleEl = section.querySelector("[data-videogrow='title']");
  if (!titleEl || !img) return;

  const split = (text, type = 'chars') => {
    if (!text) return [];
    text.setAttribute('aria-label', text.textContent);
    const splits = new SplitText(text, { type });
    if (splits && splits[type]) {
      splits[type].forEach((char) => {
        if (char && typeof char.setAttribute === 'function') {
          char.setAttribute('aria-hidden', 'true');
        }
      });
      return splits[type];
    }
    return [];
  };

  const stageWrap = section.querySelector('.journey-stage-wrap');
  const titleBanner = section.querySelector('.journey-title-banner');
  const roadIndicator = section.querySelector('#road-indicator');
  const roadPaths = section.querySelectorAll('.road-path');
  const airplane = section.querySelector('#m9-airplane');

  // Initialize SVG road paths stroke length.
  const roadStripe = section.querySelector('#road-stripe');
  if (roadStripe) {
    const totalLen = roadStripe.getTotalLength();
    roadPaths.forEach((p) => {
      p.style.strokeDasharray = totalLen;
      p.style.strokeDashoffset = totalLen;
    });
  }

  // Milestone progress definitions.
  const milestones = [
    { el: '#m1-beginning', prog: 0.038 },
    { el: '#m2-school', prog: 0.103 },
    { el: '#m3-class12', prog: 0.17 },
    { el: '#m4-college', prog: 0.269 },
    { el: '#m6-creator', prog: 0.446 },
    { el: '#m5-projects', prog: 0.616 },
    { el: '#m7-startup', prog: 0.788 },
    { el: '#m8-future', prog: 0.938 },
  ];

  milestones.forEach((m) => {
    const node = section.querySelector(m.el);
    if (node) gsap.set(node, { autoAlpha: 0, scale: 0.75, y: 35 });
  });
  if (titleBanner) {
    gsap.set(titleBanner, {
      autoAlpha: 0,
      scale: 0.7,
      y: -40,
      rotate: -10,
    });
  }
  if (airplane) gsap.set(airplane, { autoAlpha: 0, scale: 0.6, x: -30, y: 30 });

  const title = split(titleEl, 'chars');

  // Master Timeline synchronized to scroll.
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      scrub: 0.8,
    },
  });

  // 1. Initial Cloud Pop-Up.
  if (title && title.length) {
    gsap.set(title, {
      scale: 0,
      rotation: () => Math.random() * 360 - 180,
    });

    tl.to(
      title,
      {
        scale: 1,
        duration: 0.2,
        rotation: 0,
        ease: 'expo.out',
        stagger: {
          each: 0.05,
          from: 'random',
        },
      },
      0
    );

    tl.to(
      title,
      {
        autoAlpha: 0,
        scale: 0.6,
        duration: 0.5,
        ease: 'power2.in',
      },
      1.0
    );
  }

  tl.fromTo(
    video,
    {
      clipPath: 'inset(10% 50% 10% 50%)',
      yPercent: 100,
      scale: 0.5,
    },
    {
      ease: 'power3.inOut',
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.8,
      yPercent: 0,
      scale: 1,
    },
    0
  );

  tl.fromTo(
    img,
    {
      scale: 2.8,
      yPercent: 40,
    },
    {
      scale: 1,
      duration: 1.8,
      yPercent: 0,
      ease: 'power3.inOut',
    },
    0
  );

  // 2. Journey Overlay Appears once cloud popup finishes.
  if (stageWrap) {
    tl.set(stageWrap, { autoAlpha: 1 }, 1.8);
  }

  if (titleBanner) {
    tl.to(
      titleBanner,
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        rotate: -3,
        duration: 0.6,
        ease: 'back.out(1.5)',
      },
      1.9
    );
  }

  if (roadIndicator) {
    tl.to(roadIndicator, { autoAlpha: 1, duration: 0.2 }, 2.1);
  }

  // 3. Draw Road + Travel Moving Indicator along SVG MotionPath.
  const roadDuration = 6.8;
  const roadStart = 2.2;

  if (roadPaths && roadPaths.length) {
    tl.to(
      roadPaths,
      {
        strokeDashoffset: 0,
        duration: roadDuration,
        ease: 'none',
      },
      roadStart
    );
  }

  if (roadIndicator && roadStripe) {
    tl.to(
      roadIndicator,
      {
        motionPath: {
          path: roadStripe,
          align: roadStripe,
          alignOrigin: [0.5, 0.5],
          autoRotate: false,
        },
        duration: roadDuration,
        ease: 'none',
      },
      roadStart
    );
  }

  // Staggered milestone reveals synchronized with moving indicator.
  milestones.forEach((m) => {
    const node = section.querySelector(m.el);
    if (node) {
      const mTime = roadStart + roadDuration * m.prog;
      tl.to(
        node,
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.45,
          ease: 'back.out(1.4)',
        },
        Math.max(roadStart, mTime - 0.08)
      );
    }
  });

  // 4. Yellow Origami Airplane launches and glides at end.
  if (airplane) {
    tl.to(
      airplane,
      {
        autoAlpha: 1,
        scale: 1,
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'back.out(1.2)',
      },
      8.8
    );

    tl.to(
      airplane,
      {
        x: 35,
        y: -30,
        duration: 0.8,
        ease: 'sine.out',
      },
      9.2
    );
  }

  // Final hold before unpinning to next section.
  tl.to({}, { duration: 1.0 }, 9.5);

  // Recalculate once webfonts/images settle.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAboutJourney);
} else {
  initAboutJourney();
}
