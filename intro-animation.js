import { gsap } from 'gsap';

// All scene durations live here — tweak any value to re-pace the intro.
const TIMING = {
  initialHold: 0.25,     // black screen before anything appears
  iAppear: 0.55,         // lowercase 'i' fade-in at centre
  settleBeforeSwing: 0.25,
  swingOut: 0.6,         // pendulum hand swings left (+38deg)
  swingPause: 0.1,
  swingAcross: 1.05,     // pendulum hand swings right (-38deg)
  swingBack: 0.55,       // pendulum returns to vertical
  lettersReveal: 0.9,    // gradual opacity reveal as pendulum crosses each letter
  beatBeforeGrow: 0.2,
  growToUpperI: 1.05,    // small 'i' morphs continuously into uppercase 'I'
  virSettleTilt: 0.28,   // subtle coordinated settling animation
  virSettleSwing: 0.34,
  virSettleBack: 0.38,
  holdFormula: 0.75,     // hold V=IR in centre
  flipOut: 0.85,         // V=IR letters flip slowly to 90deg in 3D
  flipStagger: 0.14,     // per-letter 3D flip stagger
  veerFlipIn: 0.95,      // VEER letters flip in at the same height
  holdVeer: 0.2,
  portfolioEnter: 0.75,  // VEER'S PORTFOLIO smooth reveal
  holdPortfolio: 0.9,
  scatterPhase: 0.75,    // VEER + VEER'S PORTFOLIO scatter outward into particles
  recombinePhase: 1.25,  // particles recombine to form homepage hero typography
  dissolveToHome: 2.05,  // total particle transition duration before overlay fade
};

const FONT_STACK = `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`;

const SCENE_CSS = `
  #echo-intro {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    background: #000;
    z-index: 999999;
    overflow: hidden;
    --ei-vir-size: clamp(2.6rem, 9vw, 6.5rem);
    user-select: none;
    -webkit-user-select: none;
  }
  #echo-intro .ei-stage {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 900px;
    pointer-events: none;
  }
  #echo-intro .ei-vir-wrap {
    display: inline-flex;
    align-items: baseline;
    font-family: ${FONT_STACK};
    font-weight: 700;
    font-size: var(--ei-vir-size);
    line-height: 1;
    color: #fff;
    transform-style: preserve-3d;
    will-change: transform, opacity;
  }
  #echo-intro .ei-vir-char {
    display: inline-block;
    opacity: 0;
    margin-right: 0.06em;
    backface-visibility: hidden;
    will-change: transform, opacity;
  }
  #echo-intro .ei-vir-r {
    margin-right: 0;
  }
  #echo-intro .ei-vir-i-slot {
    position: relative;
    display: inline-block;
    margin-right: 0.06em;
    white-space: nowrap;
    backface-visibility: hidden;
    will-change: transform;
  }
  #echo-intro .ei-vir-i-ghost {
    visibility: hidden;
    display: inline-block;
  }
  #echo-intro .ei-vir-baseline {
    display: inline-block;
    width: 0;
    height: 0;
    vertical-align: baseline;
  }
  #echo-intro .ei-i {
    position: absolute;
    top: 0;
    width: 0;
    height: 0;
    opacity: 0;
    will-change: opacity;
  }
  #echo-intro .ei-dot {
    position: absolute;
    left: 0;
    top: 0;
    background: #fff;
    border-radius: 50%;
    will-change: transform, width, height, border-radius;
  }
  #echo-intro .ei-pivot {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 50% 0%;
    will-change: transform;
  }
  #echo-intro .ei-stem {
    display: block;
    background: #fff;
    will-change: width, height, border-radius;
  }
  #echo-intro .ei-veer-wrap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    transform-style: preserve-3d;
  }
  #echo-intro .ei-veer {
    display: inline-flex;
    align-items: baseline;
    font-family: ${FONT_STACK};
    font-weight: 700;
    font-size: var(--ei-vir-size);
    letter-spacing: 0.06em;
    margin-right: -0.06em;
    line-height: 1;
    color: #fff;
    transform-style: preserve-3d;
  }
  #echo-intro .ei-veer-char {
    display: inline-block;
    opacity: 0;
    backface-visibility: hidden;
    will-change: transform, opacity;
  }
  #echo-intro .ei-veer-sub {
    position: absolute;
    top: calc(100% + clamp(14px, 2.4vh, 24px));
    left: 50%;
    white-space: nowrap;
    font-family: ${FONT_STACK};
    font-weight: 600;
    font-size: clamp(0.72rem, 1.45vw, 1.05rem);
    letter-spacing: 0.36em;
    padding-left: 0.36em;
    line-height: 1.2;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.78);
    opacity: 0;
    will-change: transform, opacity;
  }
  #echo-intro .ei-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    pointer-events: none;
  }
  #echo-intro.ei-fading {
    opacity: 0 !important;
    transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1);
    pointer-events: none;
  }
  #echo-intro-replay {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 999998;
    appearance: none;
    background: transparent;
    color: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(0, 0, 0, 0.22);
    border-radius: 999px;
    padding: 10px 20px;
    font-family: ${FONT_STACK};
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.4s ease, color 0.2s ease, border-color 0.2s ease;
  }
  #echo-intro-replay.ei-replay-visible {
    opacity: 1;
    pointer-events: auto;
  }
  #echo-intro-replay:hover {
    color: #000;
    border-color: rgba(0, 0, 0, 0.6);
  }
  @media (prefers-reduced-motion: reduce) {
    #echo-intro.ei-fading { transition: opacity 0.3s linear; }
  }
`;

const STYLE_ID = 'echo-intro-scene-styles';

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = SCENE_CSS;
  document.head.appendChild(style);
}

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Measure the exact rendered bounding box of uppercase 'I' inside its DOM slot
// so the grown lowercase 'i' matches the font's weight, height, and baseline.
function measureUpperIGeometry(ghostEl, slotEl, baselineEl) {
  const cs = getComputedStyle(ghostEl);
  const fontSize = parseFloat(cs.fontSize) || 64;
  const slotRect = slotEl.getBoundingClientRect();
  const baselineY = baselineEl.getBoundingClientRect().bottom - slotRect.top;

  const pad = Math.ceil(fontSize * 1.6);
  const off = document.createElement('canvas');
  off.width = pad;
  off.height = pad;
  const ctx = off.getContext('2d');

  if (ctx) {
    const originX = Math.floor(pad * 0.25);
    const originY = Math.floor(pad * 0.78);
    ctx.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    ctx.fillText('I', originX, originY);

    const { data } = ctx.getImageData(0, 0, pad, pad);
    let minX = pad;
    let maxX = -1;
    let minY = pad;
    let maxY = -1;
    for (let y = 0; y < pad; y++) {
      const row = y * pad * 4;
      for (let x = 0; x < pad; x++) {
        if (data[row + x * 4 + 3] >= 128) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX >= minX && maxY >= minY) {
      const targetW = maxX - minX + 1;
      const targetH = maxY - minY + 1;
      const ascent = originY - minY;
      const adv = ctx.measureText('I').width || slotRect.width;
      const scale = adv > 0 ? slotRect.width / adv : 1;
      const inkCenterX = ((minX - originX) + targetW / 2) * scale;
      return {
        targetW,
        targetH,
        targetTop: baselineY - ascent,
        inkCenterX,
        slotRect,
      };
    }
  }

  const fallbackW = Math.max(6, fontSize * 0.165);
  const fallbackH = fontSize * 0.72;
  return {
    targetW: fallbackW,
    targetH: fallbackH,
    targetTop: baselineY - fallbackH,
    inkCenterX: slotRect.width / 2,
    slotRect,
  };
}

export function createEchoIntro({ autoplay = true } = {}) {
  injectStyles();

  let overlay = null;
  let timeline = null;
  let particleRaf = null;
  let running = false;
  let keyHandler = null;

  // Replay control lives outside the overlay so it survives dismissal.
  const replayBtn = document.createElement('button');
  replayBtn.id = 'echo-intro-replay';
  replayBtn.type = 'button';
  replayBtn.textContent = 'Replay Intro';
  replayBtn.addEventListener('click', () => { play(); });
  document.body.appendChild(replayBtn);

  function build() {
    overlay = document.getElementById('echo-intro');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'echo-intro';
      document.body.appendChild(overlay);
    }
    overlay.classList.remove('ei-fading');
    overlay.style.backgroundColor = '';
    overlay.innerHTML = `
      <div class="ei-stage">
        <div class="ei-vir-wrap">
          <span class="ei-vir-char ei-vir-v">V</span>
          <span class="ei-vir-char ei-vir-eq">=</span>
          <span class="ei-vir-i-slot" aria-label="I"><span class="ei-vir-i-ghost" aria-hidden="true">I</span><span class="ei-vir-baseline" aria-hidden="true"></span><span class="ei-i"><span class="ei-dot"></span><span class="ei-pivot"><span class="ei-stem"></span></span></span></span>
          <span class="ei-vir-char ei-vir-r">R</span>
        </div>
      </div>
      <div class="ei-stage">
        <div class="ei-veer-wrap">
          <div class="ei-veer"><span class="ei-veer-char">V</span><span class="ei-veer-char">E</span><span class="ei-veer-char">E</span><span class="ei-veer-char">R</span></div>
          <div class="ei-veer-sub">VEER'S PORTFOLIO</div>
        </div>
      </div>
      <canvas class="ei-canvas"></canvas>
    `;
  }

  function cancelParticles() {
    if (particleRaf) {
      cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
  }

  function sampleTextItems(items, step = 3, maxCount = 1500) {
    const w = overlay.clientWidth || window.innerWidth;
    const h = overlay.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const off = document.createElement('canvas');
    off.width = Math.ceil(w * dpr);
    off.height = Math.ceil(h * dpr);
    const c = off.getContext('2d');
    c.scale(dpr, dpr);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';

    for (const item of items) {
      c.font = `${item.fontWeight} ${item.fontSize}px ${item.fontFamily || FONT_STACK}`;
      try { c.letterSpacing = `${item.letterSpacingPx || 0}px`; } catch (_) { /* older engines */ }
      c.fillText(item.text, item.cx, item.cy + item.fontSize * 0.04);
    }

    const data = c.getImageData(0, 0, off.width, off.height).data;
    const points = [];
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alpha = data[(Math.floor(y * dpr) * off.width + Math.floor(x * dpr)) * 4 + 3];
        if (alpha > 120) points.push({ x, y });
      }
    }
    if (points.length > maxCount) {
      const keep = maxCount / points.length;
      return points.filter(() => Math.random() < keep);
    }
    return points;
  }

  function sampleHomepageTargets(oRect) {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) return null;
    const spans = heroTitle.querySelectorAll(':scope > span > span');
    const items = [];
    for (const span of spans) {
      const r = span.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(span);
      items.push({
        text: span.textContent.trim().toUpperCase(),
        fontSize: parseFloat(cs.fontSize),
        fontWeight: cs.fontWeight,
        fontFamily: cs.fontFamily,
        letterSpacingPx: parseFloat(cs.letterSpacing) || 0,
        cx: r.left - oRect.left + r.width / 2,
        cy: r.top - oRect.top + r.height / 2,
      });
    }
    if (!items.length) return null;
    const pts = sampleTextItems(items, 4, 1500);
    return pts.length ? pts : null;
  }

  function startDissolve(veerEl, subEl) {
    const oRect = overlay.getBoundingClientRect();
    const vCs = getComputedStyle(veerEl);
    const vRect = veerEl.getBoundingClientRect();
    const sCs = getComputedStyle(subEl);
    const sRect = subEl.getBoundingClientRect();
    const cxm = vRect.left - oRect.left + vRect.width / 2;
    const cym = vRect.top - oRect.top + vRect.height / 2;

    const srcPoints = sampleTextItems([
      {
        text: 'VEER',
        fontSize: parseFloat(vCs.fontSize),
        fontWeight: vCs.fontWeight,
        fontFamily: vCs.fontFamily,
        letterSpacingPx: parseFloat(vCs.letterSpacing) || 0,
        cx: cxm,
        cy: cym,
      },
      {
        text: "VEER'S PORTFOLIO",
        fontSize: parseFloat(sCs.fontSize),
        fontWeight: sCs.fontWeight,
        fontFamily: sCs.fontFamily,
        letterSpacingPx: parseFloat(sCs.letterSpacing) || 0,
        cx: sRect.left - oRect.left + sRect.width / 2,
        cy: sRect.top - oRect.top + sRect.height / 2,
      },
    ], 3, 1500);
    if (!srcPoints.length) srcPoints.push({ x: cxm, y: cym });

    const dstPoints = sampleHomepageTargets(oRect);
    const canvas = overlay.querySelector('.ei-canvas');
    const w = overlay.clientWidth || window.innerWidth;
    const h = overlay.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    gsap.set(canvas, { opacity: 1 });
    gsap.to(veerEl, { opacity: 0, duration: 0.18, ease: 'power1.out' });
    gsap.to(subEl, { opacity: 0, duration: 0.18, ease: 'power1.out' });

    const scatterDur = TIMING.scatterPhase;
    const recombineDur = TIMING.recombinePhase;
    const count = dstPoints
      ? Math.min(1500, Math.max(srcPoints.length, dstPoints.length))
      : srcPoints.length;

    // Sort both point sets top-to-bottom with light jitter so particles flow cleanly into the hero lines.
    const sortedSrc = srcPoints.slice().sort((a, b) => a.y - b.y);
    const sortedDst = dstPoints ? dstPoints.slice().sort((a, b) => a.y - b.y) : null;

    const particles = Array.from({ length: count }, (_, idx) => {
      const sp = sortedSrc[idx % sortedSrc.length];
      const tp = sortedDst ? sortedDst[(idx + Math.floor(Math.random() * 19)) % sortedDst.length] : null;
      const dx = sp.x - cxm;
      const dy = sp.y - cym;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 90 + Math.random() * 210;
      const vx = (dx / dist) * speed + (Math.random() - 0.5) * 90;
      const vy = (dy / dist) * speed + (Math.random() - 0.5) * 90;
      const mx = sp.x + vx * scatterDur * 0.65;
      const my = sp.y + vy * scatterDur * 0.65;
      return {
        sx: sp.x,
        sy: sp.y,
        mx,
        my,
        tx: tp ? tp.x : mx,
        ty: tp ? tp.y : my,
        swirlX: -vy * 0.18,
        swirlY: vx * 0.18,
        arcX: (Math.random() - 0.5) * 64,
        arcY: (Math.random() - 0.5) * 48,
        delay: Math.random() * 0.16,
        size: 1.3 + Math.random() * 1.7,
      };
    });

    const start = performance.now();
    function frame(now) {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      if (elapsed < scatterDur) {
        const u = Math.min(elapsed / scatterDur, 1);
        const e = 1 - Math.pow(1 - u, 3);
        const swirl = Math.sin(u * Math.PI);
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 1;
        for (const pt of particles) {
          const x = pt.sx + (pt.mx - pt.sx) * e + pt.swirlX * swirl;
          const y = pt.sy + (pt.my - pt.sy) * e + pt.swirlY * swirl;
          ctx.fillRect(x, y, pt.size, pt.size);
        }
        particleRaf = requestAnimationFrame(frame);
        return;
      }

      const v = Math.min((elapsed - scatterDur) / recombineDur, 1);
      // Smoothly transition backdrop (#000 -> #FAFAFA) and particles (#fff -> #121212) as they recombine.
      const colorEase = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
      const bgVal = Math.round(250 * colorEase);
      overlay.style.backgroundColor = `rgb(${bgVal}, ${bgVal}, ${bgVal})`;
      const fgVal = Math.round(255 - (255 - 18) * colorEase);
      ctx.fillStyle = `rgb(${fgVal}, ${fgVal}, ${fgVal})`;
      ctx.globalAlpha = dstPoints ? 1 : Math.max(1 - v, 0);

      for (const pt of particles) {
        const pv = Math.max(0, Math.min(1, (v - pt.delay) / (1 - pt.delay)));
        const e = pv < 0.5 ? 4 * pv * pv * pv : 1 - Math.pow(-2 * pv + 2, 3) / 2;
        const arc = Math.sin(e * Math.PI);
        const x = pt.mx + (pt.tx - pt.mx) * e + pt.arcX * arc;
        const y = pt.my + (pt.ty - pt.my) * e + pt.arcY * arc;
        const sz = pt.size + (2.3 - pt.size) * e;
        ctx.fillRect(x, y, sz, sz);
      }

      if (v < 1) {
        particleRaf = requestAnimationFrame(frame);
      } else {
        particleRaf = null;
      }
    }
    particleRaf = requestAnimationFrame(frame);
  }

  function finalize() {
    if (!running) return;
    running = false;
    if (timeline) { timeline.kill(); timeline = null; }
    cancelParticles();
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    overlay.classList.add('ei-fading');
    document.body.style.overflow = '';
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) heroTitle.classList.add('hero-title-active');
    window.dispatchEvent(new CustomEvent('echo:intro:complete'));
    const finished = overlay;
    setTimeout(() => {
      if (document.getElementById('echo-intro') === finished) {
        finished.innerHTML = '';
        replayBtn.classList.add('ei-replay-visible');
      }
    }, 750);
  }

  function skip() {
    if (!running) return;
    if (timeline) { timeline.kill(); timeline = null; }
    finalize();
  }

  function runTimeline() {
    const virWrap = overlay.querySelector('.ei-vir-wrap');
    const vEl = overlay.querySelector('.ei-vir-v');
    const eqEl = overlay.querySelector('.ei-vir-eq');
    const rEl = overlay.querySelector('.ei-vir-r');
    const slotEl = overlay.querySelector('.ei-vir-i-slot');
    const ghostEl = overlay.querySelector('.ei-vir-i-ghost');
    const baselineEl = overlay.querySelector('.ei-vir-baseline');
    const iEl = overlay.querySelector('.ei-i');
    const dot = overlay.querySelector('.ei-dot');
    const pivot = overlay.querySelector('.ei-pivot');
    const stem = overlay.querySelector('.ei-stem');
    const veer = overlay.querySelector('.ei-veer');
    const veerChars = overlay.querySelectorAll('.ei-veer-char');
    const veerSub = overlay.querySelector('.ei-veer-sub');

    const oRect = overlay.getBoundingClientRect();
    const geom = measureUpperIGeometry(ghostEl, slotEl, baselineEl);

    // Center the initial lowercase 'i' in the viewport; V, =, R sit in their final positions around it.
    const iScreenX = geom.slotRect.left + geom.inkCenterX;
    const initVirX = (oRect.left + oRect.width / 2) - iScreenX;
    const initMidY = (oRect.top + oRect.height / 2) - geom.slotRect.top;

    // Lowercase 'i' proportions: tall enough to swing as a visible pendulum, yet clearly smaller than 'I'.
    const initStemW = Math.max(4, Math.round(geom.targetW * 0.62));
    const initStemH = Math.max(20, Math.round(geom.targetH * 1));
    const initDotSize = Math.max(6, Math.round(initStemW * 1.45));
    const initGap = Math.max(4, Math.round(initStemW * 0.65));
    const initTotalH = initDotSize + initGap + initStemH;
    const initDotY = initMidY - initTotalH / 2;
    const initStemY = initDotY + initDotSize + initGap;
    const initRadius = Math.max(1, Math.round(initStemW * 0.16));

    gsap.set(virWrap, { x: initVirX });
    gsap.set(iEl, { left: geom.inkCenterX, opacity: 0 });
    gsap.set(dot, {
      xPercent: -50,
      y: initDotY,
      width: initDotSize,
      height: initDotSize,
      borderRadius: '50%',
    });
    gsap.set(pivot, { xPercent: -50, y: initStemY, rotation: 0 });
    gsap.set(stem, { width: initStemW, height: initStemH, borderRadius: initRadius });

    const sideChars = [vEl, eqEl, rEl];
    const allLetters = [vEl, eqEl, slotEl, rEl];
    const dotFinalH = Math.min(initDotSize, geom.targetH * 0.28);

    timeline = gsap.timeline({ onComplete: finalize });

    // Scene 1 — black screen, then small lowercase 'i' appears in the centre.
    timeline.to({}, { duration: TIMING.initialHold });
    timeline.to(iEl, { opacity: 1, duration: TIMING.iAppear, ease: 'power2.out' });
    timeline.to({}, { duration: TIMING.settleBeforeSwing });

    // Scene 2 — stem swings as a pendulum (dot stays stationary).
    // Positive rotation swings the bottom hand LEFT across '=' and 'V'; negative swings RIGHT across 'R'.
    timeline.addLabel('rotate');
    timeline.to(pivot, { rotation: 38, duration: TIMING.swingOut, ease: 'sine.inOut' }, 'rotate');
    timeline.to({}, { duration: TIMING.swingPause });
    timeline.addLabel('swingRight');
    timeline.to(pivot, { rotation: -38, duration: TIMING.swingAcross, ease: 'sine.inOut' }, 'swingRight');
    timeline.to({}, { duration: TIMING.swingPause });
    timeline.to(pivot, { rotation: 0, duration: TIMING.swingBack, ease: 'sine.inOut' });

    timeline.to(
      eqEl,
      { opacity: 0.72, duration: TIMING.lettersReveal, ease: 'power1.out' },
      `rotate+=${TIMING.swingOut * 0.35}`
    );
    timeline.to(
      vEl,
      { opacity: 0.72, duration: TIMING.lettersReveal, ease: 'power1.out' },
      `rotate+=${TIMING.swingOut * 0.7}`
    );
    timeline.to(
      rEl,
      { opacity: 0.72, duration: TIMING.lettersReveal, ease: 'power1.out' },
      `swingRight+=${TIMING.swingAcross * 0.55}`
    );

    // Scene 3 — the exact same 'i' continuously grows into the uppercase 'I' of V=IR.
    timeline.to({}, { duration: TIMING.beatBeforeGrow });
    timeline.addLabel('grow');
    timeline.to(pivot, { y: geom.targetTop, duration: TIMING.growToUpperI, ease: 'power2.inOut' }, 'grow');
    timeline.to(
      stem,
      {
        width: geom.targetW,
        height: geom.targetH,
        borderRadius: 0,
        duration: TIMING.growToUpperI,
        ease: 'power2.inOut',
      },
      'grow'
    );
    timeline.to(
      dot,
      {
        y: geom.targetTop,
        width: geom.targetW,
        height: dotFinalH,
        borderRadius: '0%',
        duration: TIMING.growToUpperI,
        ease: 'power2.inOut',
      },
      'grow'
    );
    timeline.to(sideChars, { opacity: 1, duration: TIMING.growToUpperI * 0.75, ease: 'power1.out' }, 'grow');
    timeline.to(virWrap, { x: 0, duration: TIMING.growToUpperI, ease: 'power2.inOut' }, 'grow');

    // Scene 4 — subtle, coordinated settling animation of the full V=IR composition.
    timeline.set(allLetters, { transformOrigin: '50% 50%' });
    timeline.to(allLetters, {
      rotation: -3.5,
      scale: 1.02,
      duration: TIMING.virSettleTilt,
      stagger: 0.04,
      ease: 'power2.out',
    });
    timeline.to(allLetters, {
      rotation: 1.5,
      duration: TIMING.virSettleSwing,
      stagger: 0.04,
      ease: 'sine.inOut',
    });
    timeline.to(allLetters, {
      rotation: 0,
      scale: 1,
      duration: TIMING.virSettleBack,
      stagger: 0.04,
      ease: 'power3.out',
    });
    timeline.to({}, { duration: TIMING.holdFormula });

    // Scene 5 — V=IR letters flip slowly in 3D, VEER flips in at the exact same height, then VEER'S PORTFOLIO reveals smoothly.
    timeline.addLabel('toVeer');
    timeline.to(
      allLetters,
      {
        rotationY: 90,
        opacity: 0,
        transformPerspective: 900,
        transformOrigin: '50% 50%',
        duration: TIMING.flipOut,
        stagger: TIMING.flipStagger,
        ease: 'power2.in',
      },
      'toVeer'
    );
    timeline.fromTo(
      veerChars,
      {
        rotationY: -90,
        opacity: 0,
        transformPerspective: 900,
        transformOrigin: '50% 50%',
      },
      {
        rotationY: 0,
        opacity: 1,
        duration: TIMING.veerFlipIn,
        stagger: TIMING.flipStagger,
        ease: 'power2.out',
      },
      `toVeer+=${TIMING.flipOut * 0.92}`
    );
    timeline.to({}, { duration: TIMING.holdVeer });
    timeline.fromTo(
      veerSub,
      { xPercent: -50, opacity: 0, y: 10 },
      { xPercent: -50, opacity: 1, y: 0, duration: TIMING.portfolioEnter, ease: 'power3.out' }
    );
    timeline.to({}, { duration: TIMING.holdPortfolio });

    timeline.add(() => startDissolve(veer, veerSub));
    timeline.to({}, { duration: TIMING.dissolveToHome });
  }

  function play() {
    if (running) return Promise.resolve();
    running = true;
    cancelParticles();
    window.scrollTo({ top: 0, behavior: 'instant' });
    build();
    document.body.style.overflow = 'hidden';
    replayBtn.classList.remove('ei-replay-visible');
    overlay.addEventListener('click', skip);
    keyHandler = (e) => {
      if (e.key === 'Escape') skip();
    };
    document.addEventListener('keydown', keyHandler);

    if (reducedMotion()) {
      overlay.querySelectorAll('.ei-veer-char').forEach((el) => { el.style.opacity = '1'; });
      const sub = overlay.querySelector('.ei-veer-sub');
      gsap.set(sub, { xPercent: -50, opacity: 1 });
      return new Promise((resolve) => {
        setTimeout(() => { finalize(); resolve(); }, 1600);
      });
    }

    return document.fonts.ready.then(() => {
      if (!running) return;
      runTimeline();
    });
  }

  if (autoplay) play();

  return {
    play,
    skip,
    isRunning: () => running,
  };
}

createEchoIntro();
