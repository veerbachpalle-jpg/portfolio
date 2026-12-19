import { gsap } from 'gsap';

/**
 * Hero kinetic toggle — ported from Dynamic-Portfolio-Website-.
 *
 * OFF: monochrome portfolio hero with the cream/blue switch.
 * ON : navigation + hero content leave, dark backdrop fades in and seven
 *      diagonal tech-stack strips fly in, then marquee + drift forever.
 */
function initHeroKineticToggle() {
  const hero = document.getElementById('home');
  const title = document.getElementById('hero-title');
  const toggleInput = document.querySelector('.toggle-html-input');
  const stage = document.querySelector('.kinetic-hero-stage');
  const backdrop = document.querySelector('.kinetic-hero-backdrop');
  const header = document.querySelector('[data-purpose="site-navigation"]');
  const rows = gsap.utils.toArray('.kinetic-row');
  const tracks = gsap.utils.toArray('.kinetic-track');
  const alphaItems = gsap.utils.toArray('#home [data-hero="alpha"]');

  if (!hero || !title || !toggleInput || !stage || !backdrop || !rows.length) return;

  const isReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = title.querySelectorAll(':scope > span > span');
  const toggleLabel = document.querySelector('[data-hero="toggle"]');
  const scribbleSvg = document.querySelector('.toggle-scribble');
  const scribblePaths = scribbleSvg
    ? [...scribbleSvg.querySelector('g').children]
    : [];

  // Split the title lines into per-character wrappers so each character can
  // slide out of / back into its line clipping mask, exactly like the reference.
  const titleChars = [];
  lines.forEach((line) => {
    const text = line.textContent;
    line.setAttribute('aria-label', text);
    line.textContent = '';
    Array.from(text).forEach((char) => {
      const clip = document.createElement('span');
      clip.className = 'hero-char-wrap';
      clip.setAttribute('aria-hidden', 'true');

      const inner = document.createElement('span');
      inner.className = 'hero-char';
      inner.textContent = char;

      clip.appendChild(inner);
      line.appendChild(clip);
      titleChars.push(inner);
    });
  });

  let marqueeTweens = [];
  let driftTweens = [];
  let activeTimeline = null;
  let isKineticActive = false;

  /* ---- Reference scribble (lightning) hover animation ------------------ */
  let isScribbling = false;
  const SCRIBBLE_CONFIG = {
    ROTATION_RANGE: 20,
    TIME_BETWEEN_SCRIBBLES: 0.015,
    VISIBILITY_DURATION: 0.01,
    REVERSE_ORDER: true,
  };

  const animateScribble = () => {
    if (isScribbling) return;
    isScribbling = true;

    gsap.set(scribblePaths, { autoAlpha: 0, rotation: 0 });

    const tl = gsap.timeline();
    const ordered = SCRIBBLE_CONFIG.REVERSE_ORDER
      ? [...scribblePaths].reverse()
      : [...scribblePaths];

    ordered.forEach((item, index) => {
      const randomRotation =
        Math.random() * SCRIBBLE_CONFIG.ROTATION_RANGE -
        SCRIBBLE_CONFIG.ROTATION_RANGE / 2;
      const baseDelay = index * SCRIBBLE_CONFIG.TIME_BETWEEN_SCRIBBLES;

      tl.add(
        gsap.set(item, {
          autoAlpha: 1,
          rotation: randomRotation,
          delay: baseDelay,
        })
      );

      tl.add(
        gsap.set(item, {
          autoAlpha: 0,
          delay: baseDelay + SCRIBBLE_CONFIG.VISIBILITY_DURATION,
        })
      );
    });

    tl.call(() => {
      isScribbling = false;
    });
  };

  const setTrackRestingPosition = (track) => {
    const dir = track.getAttribute('data-direction');
    gsap.set(track, { xPercent: dir === 'left' ? 0 : -50 });
  };

  const resetKineticRows = () => {
    tracks.forEach(setTrackRestingPosition);
    gsap.set(rows, { y: 0, rotation: 0 });
  };

  // Pre-position right-moving tracks so the loop has no jump when it starts.
  tracks.forEach(setTrackRestingPosition);

  const stopKineticMarquee = () => {
    marqueeTweens.forEach((tween) => tween.kill());
    driftTweens.forEach((tween) => tween.kill());
    marqueeTweens = [];
    driftTweens = [];
  };

  const startKineticMarquee = () => {
    stopKineticMarquee();
    if (isReducedMotion()) return;

    // 1. Continuous infinite seamless marquee on each row track.
    tracks.forEach((track) => {
      const dir = track.getAttribute('data-direction');
      const speed = parseFloat(track.getAttribute('data-speed')) || 22;

      const tween =
        dir === 'left'
          ? gsap.fromTo(
              track,
              { xPercent: 0 },
              { xPercent: -50, duration: speed, ease: 'none', repeat: -1 }
            )
          : gsap.fromTo(
              track,
              { xPercent: -50 },
              { xPercent: 0, duration: speed, ease: 'none', repeat: -1 }
            );

      marqueeTweens.push(tween);
    });

    // 2. Subtle organic vertical & rotational drift per row.
    rows.forEach((row, i) => {
      const yOffset = i % 2 === 0 ? 10 : -10;
      const rotOffset = i % 2 === 0 ? 0.8 : -0.8;
      const tween = gsap.to(row, {
        y: yOffset,
        rotation: rotOffset,
        duration: 3.5 + i * 0.35,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
      driftTweens.push(tween);
    });
  };

  const killActiveTimeline = () => {
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }
  };

  const applyKineticOnInstant = () => {
    stopKineticMarquee();
    resetKineticRows();
    document.body.classList.add('kinetic-active');
    if (header) gsap.set(header, { autoAlpha: 0, y: -40 });
    gsap.set(titleChars, { yPercent: 120 });
    gsap.set(alphaItems, { autoAlpha: 0, y: 30 });
    gsap.set(stage, { visibility: 'visible', autoAlpha: 1 });
    gsap.set(backdrop, { autoAlpha: 1 });
    gsap.set(rows, { x: 0, autoAlpha: 1, scale: 1, y: 0, rotation: 0 });
  };

  const applyKineticOffInstant = () => {
    stopKineticMarquee();
    document.body.classList.remove('kinetic-active');
    gsap.set(rows, { x: (i) => (i % 2 === 0 ? -360 : 360), autoAlpha: 0 });
    gsap.set(backdrop, { autoAlpha: 0 });
    gsap.set(stage, { visibility: 'hidden', autoAlpha: 0 });
    if (header) gsap.set(header, { autoAlpha: 1, y: 0 });
    gsap.set(titleChars, { yPercent: 0 });
    gsap.set(alphaItems, { autoAlpha: 1, y: 0 });
    resetKineticRows();
  };

  /** Transition: OFF -> ON */
  const animateKineticIn = () => {
    isKineticActive = true;
    killActiveTimeline();
    stopKineticMarquee();
    resetKineticRows();
    document.body.classList.add('kinetic-active');

    if (isReducedMotion()) {
      applyKineticOnInstant();
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        activeTimeline = null;
        if (isKineticActive) startKineticMarquee();
      },
    });
    activeTimeline = tl;

    // Smoothly animate out the navigation header.
    if (header) {
      tl.to(
        header,
        {
          autoAlpha: 0,
          y: -40,
          duration: 0.35,
          ease: 'power2.inOut',
        },
        0
      );
    }

    // Step 1: slide the title characters out and fade the hero details.
    tl.to(
      titleChars,
      {
        yPercent: 120,
        duration: 0.45,
        stagger: 0.008,
        ease: 'power3.in',
      },
      0
    );

    tl.to(
      alphaItems,
      {
        autoAlpha: 0,
        y: 30,
        duration: 0.35,
        ease: 'power2.in',
      },
      0
    );

    // Step 2: fade in the black backdrop and stage.
    tl.set(stage, { visibility: 'visible', autoAlpha: 1 }, 0.08);
    tl.to(backdrop, { autoAlpha: 1, duration: 0.38 }, 0.08);

    // Step 3: snappy, lightweight row entrance (360px travel distance).
    tl.fromTo(
      rows,
      {
        x: (i) => (i % 2 === 0 ? -360 : 360),
        autoAlpha: 0,
        scale: 0.96,
      },
      {
        x: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.65,
        stagger: 0.045,
        ease: 'power3.out',
      },
      0.12
    );
  };

  /** Transition: ON -> OFF */
  const animateKineticOut = () => {
    isKineticActive = false;
    killActiveTimeline();
    stopKineticMarquee();
    document.body.classList.remove('kinetic-active');

    if (isReducedMotion()) {
      applyKineticOffInstant();
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => {
        activeTimeline = null;
      },
    });
    activeTimeline = tl;

    // Fly rows out.
    tl.to(
      rows,
      {
        x: (i) => (i % 2 === 0 ? -360 : 360),
        autoAlpha: 0,
        duration: 0.4,
        stagger: 0.025,
        ease: 'power2.in',
      },
      0
    );

    tl.to(backdrop, { autoAlpha: 0, duration: 0.32 }, 0.1);
    tl.set(stage, { visibility: 'hidden', autoAlpha: 0 });

    // Smoothly restore the navigation header.
    if (header) {
      tl.to(
        header,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
        },
        0.18
      );
    }

    // Restore the title text.
    tl.to(
      titleChars,
      {
        yPercent: 0,
        duration: 0.6,
        ease: 'expo.out',
        stagger: {
          each: 0.008,
          from: 'end',
        },
      },
      0.18
    );

    tl.to(
      alphaItems,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.45,
        ease: 'expo.out',
        stagger: 0.04,
      },
      0.22
    );
  };

  toggleInput.checked = false;
  toggleInput.addEventListener('change', (event) => {
    if (event.target.checked) {
      animateKineticIn();
    } else {
      animateKineticOut();
    }
  });

  // Hovering the switch fires the reference's rapid scribble flash.
  if (toggleLabel && scribblePaths.length) {
    toggleLabel.addEventListener('mouseenter', () => {
      if (isKineticActive || isReducedMotion()) return;
      animateScribble();
    });
  }

  // Guarantee the initial (OFF) state matches the markup.
  gsap.set(stage, { visibility: 'hidden', autoAlpha: 0 });
  gsap.set(backdrop, { autoAlpha: 0 });
  gsap.set(rows, { autoAlpha: 0 });
  if (scribblePaths.length) gsap.set(scribblePaths, { autoAlpha: 0 });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroKineticToggle);
} else {
  initHeroKineticToggle();
}
