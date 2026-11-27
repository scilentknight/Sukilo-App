/**
 * Arrow fly-to-cart animation.
 * A blue arrow with a green, tapering tail slithers along a wavy path from the
 * clicked button to the header cart icon (any element with `data-cart-icon`),
 * then onHit() runs when the arrow reaches the cart.
 * Plain SVG + requestAnimationFrame – no dependency.
 */
const CART_SELECTOR = "[data-cart-icon]";
const SVG_NS = "http://www.w3.org/2000/svg";

// ── Tweak the look here ──────────────────────────────────────
const DURATION = 2000; // ms – total animation time
const BODY_LENGTH = 240; // px – length of the tail
const BODY_WIDTH = 12; // px – tail thickness right behind the arrowhead
const TAIL_WIDTH = 2; // px – thickness at the very end of the tail
const ARROW_LENGTH = 30; // px – arrowhead length
const ARROW_HALF_WIDTH = 16; // px – arrowhead half width
const WAVES = 3; // how many S-curves on the way
const MAX_AMPLITUDE = 70; // px – how wide the S-curves swing
const BLUE = "#2563eb"; // arrowhead / front of the tail
const GREEN = "#22c55e"; // back of the tail
// ─────────────────────────────────────────────────────────────

const SAMPLES = 56;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const easeInOut = (p) => -(Math.cos(Math.PI * p) - 1) / 2;

function center(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
}

function ring(x, y, size, color, duration) {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "9999",
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    border: `3px solid ${color}`,
    borderRadius: "50%",
  });
  document.body.appendChild(el);
  el.animate(
    [
      { transform: "scale(0.3)", opacity: 0.95 },
      { transform: "scale(2.4)", opacity: 0 },
    ],
    { duration, easing: "ease-out", fill: "forwards" },
  ).onfinish = () => el.remove();
}

function svgEl(name, attrs = {}) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

export function flyToCart(sourceEl, onHit) {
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

  const from = center(sourceEl);
  ring(from.x, from.y, 30, BLUE, 320);

  // Full-screen SVG overlay: gradient tail + arrowhead
  const gradId = `ftc-${Math.random().toString(36).slice(2)}`;
  const svg = svgEl("svg", {
    width: window.innerWidth,
    height: window.innerHeight,
    "aria-hidden": "true",
  });
  Object.assign(svg.style, {
    position: "fixed",
    left: "0",
    top: "0",
    pointerEvents: "none",
    zIndex: "9999",
    overflow: "visible",
    filter: "drop-shadow(0 0 6px rgba(37,99,235,.6))",
  });
  const grad = svgEl("linearGradient", {
    id: gradId,
    gradientUnits: "userSpaceOnUse",
  });
  const stopTail = svgEl("stop", { offset: "0", "stop-color": GREEN });
  const stopHead = svgEl("stop", { offset: "1", "stop-color": BLUE });
  grad.append(stopTail, stopHead);
  svg.appendChild(svgEl("defs")).appendChild(grad);

  const tail = svgEl("polygon", {
    fill: `url(#${gradId})`,
    stroke: "#fff",
    "stroke-width": "1.5",
    "stroke-linejoin": "round",
  });
  const arrow = svgEl("polygon", {
    fill: BLUE,
    stroke: "#fff",
    "stroke-width": "2",
    "stroke-linejoin": "round",
  });
  svg.append(tail, arrow);
  document.body.appendChild(svg);

  const start = performance.now();
  let landed = false;

  function frame(now) {
    const p = Math.min(1, (now - start) / DURATION);

    // Re-read the cart position each frame so the arrow always lands on it.
    const to = center(target);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist; // unit vector perpendicular to the straight line
    const ny = dx / dist;
    const amp = Math.min(MAX_AMPLITUDE, dist * 0.2);
    const bodyPx = Math.min(BODY_LENGTH, dist * 0.55);
    const bodyU = bodyPx / dist;
    const arrowU = ARROW_LENGTH / dist;

    // Point on the wavy path at u (0 = button, 1 = cart). The sine fades out at
    // both ends so the arrow leaves and enters the cart in a straight line.
    const pointAt = (u) => {
      const off =
        amp * Math.sin(Math.PI * u) * Math.sin(u * WAVES * 2 * Math.PI);
      return { x: from.x + dx * u + nx * off, y: from.y + dy * u + ny * off };
    };
    const tangentAt = (u) => {
      const a = pointAt(clamp01(u - 0.004));
      const b = pointAt(clamp01(u + 0.004));
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
    };

    // Head runs 0 → 1, then the tail keeps going until it is swallowed too.
    const T = easeInOut(p) * (1 + bodyU);
    const headU = clamp01(T);
    const tailU = clamp01(T - bodyU);

    if (headU <= 0) {
      requestAnimationFrame(frame);
      return;
    }

    // ── Arrowhead (tip at headU) ──
    const tip = pointAt(headU);
    const tan = tangentAt(headU);
    const base = {
      x: tip.x - tan.x * ARROW_LENGTH,
      y: tip.y - tan.y * ARROW_LENGTH,
    };
    const hx = -tan.y * ARROW_HALF_WIDTH;
    const hy = tan.x * ARROW_HALF_WIDTH;
    arrow.setAttribute(
      "points",
      `${tip.x},${tip.y} ${base.x + hx},${base.y + hy} ${base.x - hx},${base.y - hy}`,
    );
    // Fade the arrowhead out while the tail is being pulled into the cart
    arrow.style.opacity =
      headU >= 1 ? String(1 - clamp01((T - 1) / bodyU)) : "1";

    // ── Tapering tail from tailU up to the arrow's base ──
    const endU = Math.max(tailU, headU - arrowU);
    if (endU - tailU > 0.002) {
      const left = [];
      const right = [];
      for (let k = 0; k <= SAMPLES; k++) {
        const t = k / SAMPLES;
        const u = lerp(tailU, endU, t);
        const pt = pointAt(u);
        const tg = tangentAt(u);
        const half = lerp(TAIL_WIDTH, BODY_WIDTH, t) / 2;
        left.push(`${pt.x - tg.y * half},${pt.y + tg.x * half}`);
        right.push(`${pt.x + tg.y * half},${pt.y - tg.x * half}`);
      }
      tail.setAttribute("points", [...left, ...right.reverse()].join(" "));

      const a = pointAt(tailU);
      const b = pointAt(endU);
      grad.setAttribute("x1", a.x);
      grad.setAttribute("y1", a.y);
      grad.setAttribute("x2", b.x);
      grad.setAttribute("y2", b.y);
    } else {
      tail.setAttribute("points", "");
    }

    // Arrow reached the cart → impact + add the item
    if (!landed && T >= 1) {
      landed = true;
      ring(to.x, to.y, 26, GREEN, 420);
      target.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.4)" },
          { transform: "scale(1)" },
        ],
        { duration: 400, easing: "ease-out" },
      );
      onHit?.();
    }

    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      svg.remove();
      if (!landed) onHit?.();
    }
  }

  requestAnimationFrame(frame);
}
