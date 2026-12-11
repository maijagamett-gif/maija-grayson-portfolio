/*
 * Shared wall background settings.
 * Adjust shadowOpacity, windowBlur, leafBlur, swaySpeed, parallaxAmount,
 * wallColor, shadowTint, or animationEnabled here.
 */
const WALL_CONFIG = Object.freeze({
  shadowOpacity: 0.09,
  windowBlur: 10,
  leafBlur: 5,
  swaySpeed: 1,
  parallaxAmount: 16,
  wallColor: '#FBF8EE',
  shadowTint: '#6A1F3A',
  animationEnabled: true,
});

(() => {
  if (!document.body || document.querySelector('.wall-background')) return;

  const root = document.documentElement;
  const isSmallScreen = window.matchMedia('(max-width: 760px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const background = document.createElement('div');
  background.className = 'wall-background';
  background.setAttribute('aria-hidden', 'true');
  background.style.setProperty('--wall-color', WALL_CONFIG.wallColor);
  background.style.setProperty('--shadow-tint', WALL_CONFIG.shadowTint);
  background.style.setProperty('--shadow-opacity', WALL_CONFIG.shadowOpacity);
  background.style.setProperty('--window-blur', `${WALL_CONFIG.windowBlur}px`);
  background.style.setProperty('--leaf-blur', `${WALL_CONFIG.leafBlur}px`);

  const durations = [12, 15, 10].map((seconds) => seconds * WALL_CONFIG.swaySpeed);
  const setMotionPhase = (element, duration) => {
    const phase = (Date.now() / 1000) % duration;
    element.style.setProperty('--sway-duration', `${duration}s`);
    element.style.setProperty('--sway-delay', `${-phase}s`);
  };

  background.innerHTML = `
    <div class="wall-light"></div>
    <svg class="wall-texture" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="none">
      <filter id="plaster-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer><feFuncA type="table" tableValues="0 1" /></feComponentTransfer>
      </filter>
      <rect width="100%" height="100%" filter="url(#plaster-grain)" />
    </svg>
    <div class="wall-parallax wall-window-shadow">
      <svg class="wall-window-art" viewBox="0 0 1000 800" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="wall-window-panes">
          <path d="M100 70h385v205H100zM515 70h385v205H515zM100 300h385v205H100zM515 300h385v205H515zM100 530h385v200H100zM515 530h385v200H515z" />
        </g>
        <path class="wall-window-frame" d="M82 52h836v696H82zM500 52v696M82 287h836M82 518h836" />
      </svg>
    </div>
    <div class="wall-parallax wall-leaf-cluster wall-leaf-one">
      <div class="wall-sway wall-sway-one">
        <svg class="wall-leaf-art" viewBox="0 0 520 480" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path class="stem" d="M8 452C116 350 195 231 312 23" />
          <ellipse cx="92" cy="355" rx="27" ry="78" transform="rotate(48 92 355)" />
          <ellipse cx="137" cy="305" rx="25" ry="76" transform="rotate(-42 137 305)" />
          <ellipse cx="180" cy="249" rx="25" ry="80" transform="rotate(48 180 249)" />
          <ellipse cx="222" cy="192" rx="24" ry="76" transform="rotate(-42 222 192)" />
          <ellipse cx="263" cy="132" rx="24" ry="72" transform="rotate(44 263 132)" />
          <ellipse cx="296" cy="78" rx="20" ry="65" transform="rotate(-35 296 78)" />
        </svg>
      </div>
    </div>
    <div class="wall-parallax wall-leaf-cluster wall-leaf-two">
      <div class="wall-sway wall-sway-two">
        <svg class="wall-leaf-art" viewBox="0 0 560 520" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path class="stem" d="M538 508C433 391 354 252 228 28" />
          <ellipse cx="455" cy="409" rx="27" ry="78" transform="rotate(-48 455 409)" />
          <ellipse cx="414" cy="353" rx="25" ry="76" transform="rotate(42 414 353)" />
          <ellipse cx="371" cy="292" rx="25" ry="80" transform="rotate(-48 371 292)" />
          <ellipse cx="331" cy="230" rx="24" ry="76" transform="rotate(42 331 230)" />
          <ellipse cx="286" cy="163" rx="24" ry="72" transform="rotate(-44 286 163)" />
          <ellipse cx="245" cy="91" rx="20" ry="65" transform="rotate(35 245 91)" />
        </svg>
      </div>
    </div>
    <div class="wall-parallax wall-leaf-cluster wall-leaf-three">
      <div class="wall-sway wall-sway-three">
        <svg class="wall-leaf-art" viewBox="0 0 420 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path class="stem" d="M34 380C139 303 212 188 385 42" />
          <ellipse cx="105" cy="327" rx="22" ry="69" transform="rotate(47 105 327)" />
          <ellipse cx="157" cy="275" rx="20" ry="65" transform="rotate(-41 157 275)" />
          <ellipse cx="213" cy="225" rx="22" ry="67" transform="rotate(47 213 225)" />
          <ellipse cx="267" cy="169" rx="21" ry="63" transform="rotate(-41 267 169)" />
          <ellipse cx="324" cy="112" rx="20" ry="60" transform="rotate(47 324 112)" />
        </svg>
      </div>
    </div>`;

  const swayLayers = background.querySelectorAll('.wall-sway');
  swayLayers.forEach((layer, index) => {
    const duration = durations[index];
    setMotionPhase(layer, duration);
  });
  if (!WALL_CONFIG.animationEnabled || prefersReducedMotion) {
    background.classList.add('is-paused');
    swayLayers.forEach((layer) => { layer.style.animation = 'none'; });
  }
  if (document.visibilityState === 'hidden') background.classList.add('is-paused');
  document.body.prepend(background);

  document.addEventListener('visibilitychange', () => {
    background.classList.toggle('is-paused', document.visibilityState === 'hidden');
  });

  if (!isSmallScreen && WALL_CONFIG.parallaxAmount > 0 && !prefersReducedMotion) {
    let frame = 0;
    const updateParallax = () => {
      frame = 0;
      const shift = Math.max(-WALL_CONFIG.parallaxAmount, Math.min(0, -window.scrollY * 0.3));
      background.style.setProperty('--parallax-y', `${shift}px`);
    };
    window.addEventListener('scroll', () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
  }
})();
