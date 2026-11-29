/**
 * Add-to-cart animation – "photo flies into the cart".
 *
 *  1. The button squishes and a ring pulses.
 *  2. The product photo lifts off (from the gallery image if it is on screen,
 *     otherwise from the button), arcs across the page, shrinks and morphs from
 *     a rounded square into a circle.
 *  3. It sheds a glowing purple → orange trail on the way.
 *  4. It lands on the header cart: ring pulses, a burst of confetti, a "+1" pill
 *     floats up, and the cart wiggles with a glow.
 *
 * Usage:  flyToCart(buttonEl, onHit, { image: "/img.jpg", qty: 1 })
 *   - buttonEl : the clicked button (squish + ring + fallback start point)
 *   - onHit    : runs the moment the photo touches the cart (add the item here)
 *   - image    : product image URL (optional – a gradient cart badge is used if missing)
 *   - qty      : number shown in the "+N" pill
 * Needs: an element with `data-cart-icon` (header cart link) and, optionally,
 * `data-fly-source` on the gallery image so the photo starts from where it is.
 * Plain DOM + Web Animations + requestAnimationFrame – no dependency.
 */
const CART_SELECTOR = "[data-cart-icon]";
const SOURCE_SELECTOR = "[data-fly-source]";

// ── Tweak the look here ──────────────────────────────────────
const DURATION = 1100; // ms – flight time
const TRAIL_EVERY = 13; // px of travel between trail dots
const END_SIZE = 22; // px – size of the photo when it reaches the cart
const PURPLE = "#7b2fc4";
const ORANGE = "#ff7f2a";
const TEAL = "#41c9b4";
const CONFETTI = [PURPLE, ORANGE, TEAL, "#facc15", "#ffffff"];
// ─────────────────────────────────────────────────────────────

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

function center(el) {
  const r = el.getBoundingClientRect();
  return {
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    w: r.width,
    h: r.height,
  };
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, t) {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  return `rgb(${Math.round(lerp(r1, r2, t))}, ${Math.round(lerp(g1, g2, t))}, ${Math.round(lerp(b1, b2, t))})`;
}

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const f = (a, b, c, d) =>
    u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
}

function make(parent, css) {
  const el = document.createElement("div");
  Object.assign(el.style, {
    position: "absolute",
    pointerEvents: "none",
    ...css,
  });
  parent.appendChild(el);
  return el;
}

function ring(root, x, y, size, color, duration, delay = 0) {
  const el = make(root, {
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    border: `2px solid ${color}`,
    borderRadius: "50%",
    boxShadow: `0 0 12px ${color}`,
    opacity: "0",
  });
  el.animate(
    [
      { transform: "scale(0.3)", opacity: 0.9 },
      { transform: "scale(2.4)", opacity: 0 },
    ],
    { duration, delay, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
  ).onfinish = () => el.remove();
}

function burst(root, x, y) {
  const n = 16;
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 28 + Math.random() * 26;
    const size = 4 + Math.random() * 5;
    const dot = make(root, {
      left: `${x - size / 2}px`,
      top: `${y - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: i % 3 === 0 ? "2px" : "50%",
      background: CONFETTI[i % CONFETTI.length],
      boxShadow: "0 0 6px rgba(0,0,0,.15)",
    });
    dot.animate(
      [
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0) rotate(${Math.random() * 300}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 650 + Math.random() * 200,
        easing: "cubic-bezier(.15,.8,.3,1)",
        fill: "forwards",
      },
    ).onfinish = () => dot.remove();
  }
}

function plusLabel(root, x, y, text) {
  const el = make(root, {
    left: `${x}px`,
    top: `${y}px`,
    padding: "2px 9px",
    borderRadius: "999px",
    background: ORANGE,
    color: "#fff",
    font: "700 12px/1.4 system-ui, sans-serif",
    boxShadow: "0 4px 12px rgba(255,127,42,.45)",
    whiteSpace: "nowrap",
    opacity: "0",
  });
  el.animate(
    [
      { transform: "translate(-50%, -10%) scale(.6)", opacity: 0 },
      {
        transform: "translate(-50%, -90%) scale(1.1)",
        opacity: 1,
        offset: 0.25,
      },
      { transform: "translate(-50%, -190%) scale(1)", opacity: 0 },
    ],
    { duration: 900, easing: "ease-out", fill: "forwards" },
  ).onfinish = () => el.remove();
}

const CART_BADGE_SVG =
  '<svg viewBox="0 0 24 24" width="46%" height="46%" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>';

export function flyToCart(sourceEl, onHit, options = {}) {
  const { image, qty = 1 } = options;
  const target =
    typeof document !== "undefined"
      ? document.querySelector(CART_SELECTOR)
      : null;
  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // No target / no source / reduced motion → just do the action, no animation.
  if (
    !sourceEl ||
    !target ||
    reduceMotion ||
    !target.animate ||
    center(target).w === 0
  ) {
    onHit?.();
    return;
  }

  const btn = center(sourceEl);

  // Start from the gallery photo if it is on screen, otherwise from the button.
  let origin = btn;
  let size0 = 84;
  const gallery = document.querySelector(SOURCE_SELECTOR);
  if (gallery) {
    const g = center(gallery);
    const visible = g.w > 0 && g.y > 60 && g.y < window.innerHeight - 60;
    if (visible) {
      origin = g;
      size0 = Math.min(150, Math.max(90, Math.min(g.w, g.h) * 0.4));
    }
  }

  // Overlay root (everything we draw lives in here and is removed at the end)
  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  Object.assign(root.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999",
    pointerEvents: "none",
    overflow: "visible",
  });
  document.body.appendChild(root);

  // 1 ── tactile feedback on the button
  sourceEl.animate?.(
    [
      { transform: "scale(1)" },
      { transform: "scale(.95)" },
      { transform: "scale(1)" },
    ],
    { duration: 240, easing: "ease-out" },
  );
  ring(root, btn.x, btn.y, 36, ORANGE, 520);

  // 2 ── the flying photo
  const ghost = make(root, {
    left: "0",
    top: "0",
    width: `${size0}px`,
    height: `${size0}px`,
    border: "3px solid #fff",
    boxSizing: "border-box",
    background: image
      ? "#fff"
      : `linear-gradient(135deg, ${PURPLE}, ${ORANGE})`,
    boxShadow: `0 12px 32px rgba(123,47,196,.4), 0 0 0 1px rgba(0,0,0,.06)`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    willChange: "transform",
    opacity: "0",
  });
  if (image) {
    Object.assign(ghost.style, {
      backgroundImage: `url("${String(image).replace(/"/g, "%22")}")`,
      backgroundSize: "contain",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    });
  } else {
    ghost.innerHTML = CART_BADGE_SVG;
  }

  const begin = performance.now();
  const endScale = END_SIZE / size0;
  let landed = false;
  let last = origin;
  let carry = 0;
  let trailCount = 0;

  function frame(now) {
    const elapsed = now - begin;
    const p = clamp01(elapsed / DURATION);
    const t = easeInOut(p);

    // Cart position is re-read every frame so we always land on it.
    const to = center(target);
    const dx = to.x - origin.x;
    const dy = to.y - origin.y;
    const dist = Math.hypot(dx, dy) || 1;
    const lift = Math.min(240, Math.max(90, dist * 0.3));
    const c1 = { x: origin.x + dx * 0.1, y: Math.max(14, origin.y - lift) };
    const c2 = { x: origin.x + dx * 0.72, y: Math.max(14, to.y - lift * 0.45) };
    const pt = cubic(origin, c1, c2, { x: to.x, y: to.y }, t);

    // pop up first, then shrink into the cart
    const scale =
      p < 0.15
        ? lerp(0.6, 1.1, easeOut(p / 0.15))
        : lerp(1.1, endScale, easeInOut((p - 0.15) / 0.85));
    const rotate = Math.sin(p * Math.PI * 1.5) * 12;
    const radius = lerp(22, 50, easeOut(clamp01(p * 1.4))); // square → circle
    const opacity = p < 0.05 ? p / 0.05 : p > 0.92 ? (1 - p) / 0.08 : 1;

    ghost.style.transform = `translate3d(${pt.x - size0 / 2}px, ${pt.y - size0 / 2}px, 0) scale(${scale}) rotate(${rotate}deg)`;
    ghost.style.borderRadius = `${radius}%`;
    ghost.style.opacity = String(opacity);

    // 3 ── glowing trail (purple → orange), dropped every TRAIL_EVERY px
    carry += Math.hypot(pt.x - last.x, pt.y - last.y);
    last = pt;
    while (carry >= TRAIL_EVERY && trailCount < 110 && p < 0.97) {
      carry -= TRAIL_EVERY;
      trailCount++;
      const color = mix(PURPLE, ORANGE, p);
      const s = 6 + 9 * (1 - p);
      const dot = make(root, {
        left: `${pt.x - s / 2}px`,
        top: `${pt.y - s / 2}px`,
        width: `${s}px`,
        height: `${s}px`,
        borderRadius: "50%",
        background: color,
        boxShadow: `0 0 10px 2px ${color}`,
      });
      dot.animate(
        [
          { transform: "scale(1)", opacity: 0.85 },
          { transform: "scale(0.15)", opacity: 0 },
        ],
        { duration: 560, easing: "ease-out", fill: "forwards" },
      ).onfinish = () => dot.remove();
    }

    // 4 ── impact
    if (!landed && p >= 1) {
      landed = true;
      ghost.remove();

      ring(root, to.x, to.y, 34, PURPLE, 520);
      ring(root, to.x, to.y, 34, ORANGE, 520, 110);
      burst(root, to.x, to.y);
      plusLabel(root, to.x, to.y - 10, `+${qty}`);

      target.animate(
        [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(1.38) rotate(-14deg)", offset: 0.25 },
          { transform: "scale(0.92) rotate(10deg)", offset: 0.5 },
          { transform: "scale(1.1) rotate(-5deg)", offset: 0.75 },
          { transform: "scale(1) rotate(0deg)" },
        ],
        { duration: 580, easing: "ease-out" },
      );
      target.animate(
        [
          { boxShadow: "0 0 0 0 rgba(123,47,196,.55)" },
          { boxShadow: "0 0 0 16px rgba(123,47,196,0)" },
        ],
        { duration: 650, easing: "ease-out" },
      );

      onHit?.();
      setTimeout(() => root.remove(), 1300);
      return;
    }

    if (!landed) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
