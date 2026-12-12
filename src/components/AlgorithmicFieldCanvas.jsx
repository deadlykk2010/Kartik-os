import { useEffect, useRef } from "react";

// Deterministic Mulberry32 PRNG (Seeded Reproducibility)
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth 2D seeded gradient noise
function createNoise2D(seed) {
  const rand = mulberry32(seed);
  const perm = new Uint8Array(512);
  const grads = new Float32Array(512 * 2);
  const base = Array.from({ length: 256 }, (_, i) => i);

  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) {
    perm[i] = base[i & 255];
    const angle = (perm[i] / 256) * Math.PI * 2;
    grads[i * 2] = Math.cos(angle);
    grads[i * 2 + 1] = Math.sin(angle);
  }

  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);

  return function noise(x, y) {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);

    const aa = perm[perm[xi] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const ba = perm[perm[xi + 1] + yi];
    const bb = perm[perm[xi + 1] + yi + 1];

    const dot = (idx, dx, dy) => grads[idx * 2] * dx + grads[idx * 2 + 1] * dy;

    const x1 = lerp(dot(aa, xf, yf), dot(ba, xf - 1, yf), u);
    const x2 = lerp(dot(ab, xf, yf - 1), dot(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v);
  };
}

function hexToRgb(hex) {
  const clean = (hex || "#10B981").replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  if (Number.isNaN(num)) return { r: 16, g: 185, b: 129 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export default function AlgorithmicFieldCanvas({
  seed = 2210,
  accent = "#10B981",
  avoidRef = null
}) {
  const canvasRef = useRef(null);
  const accentRef = useRef(hexToRgb(accent));

  useEffect(() => {
    accentRef.current = hexToRgb(accent);
  }, [accent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const isCoarsePointer =
      window.matchMedia?.("(pointer: coarse)").matches ?? false;

    const rand = mulberry32(seed);
    const noise = createNoise2D(seed);
    const pointer = { x: -9999, y: -9999, active: false };
    const avoidZone = { active: false, left: 0, top: 0, right: 0, bottom: 0, cx: 0, cy: 0 };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let tick = 0;

    const isNarrow = window.innerWidth < 768 || isCoarsePointer;
    const PARTICLE_COUNT = isNarrow ? 130 : 340;
    const particles = [];

    const spawnParticle = (initial = false) => {
      const x = rand() * Math.max(1, width);
      const y = rand() * Math.max(1, height);
      return {
        x,
        y,
        px: x,
        py: y,
        vx: 0,
        vy: 0,
        speed: 0.75 + rand() * 1.15,
        life: initial ? Math.floor(rand() * 180) : 0,
        maxLife: 140 + Math.floor(rand() * 180),
        isAccent: rand() < 0.38,
        weight: rand() < 0.22 ? 1.35 : 0.85
      };
    };

    const measureZones = (forceReset = false) => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = nextWidth !== width;
      const significantHeightChange = Math.abs(nextHeight - height) > 120;

      // Mobile browsers fire resize when the address bar hides/shows; skip wiping the canvas for minor height deltas
      if (forceReset || widthChanged || significantHeightChange) {
        const mobileCap = nextWidth < 768 || isCoarsePointer ? 1.5 : 2;
        dpr = Math.min(window.devicePixelRatio || 1, mobileCap);
        width = nextWidth;
        height = nextHeight;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, width, height);
      }

      const node = avoidRef?.current;
      if (node) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const pad = 28;
          avoidZone.active = true;
          avoidZone.left = rect.left - pad;
          avoidZone.top = rect.top - pad;
          avoidZone.right = rect.right + pad;
          avoidZone.bottom = rect.bottom + pad;
          avoidZone.cx = rect.left + rect.width / 2;
          avoidZone.cy = rect.top + rect.height / 2;
        } else {
          avoidZone.active = false;
        }
      } else {
        avoidZone.active = false;
      }
    };

    measureZones(true);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(spawnParticle(true));
    }

    const stepAndDraw = () => {
      tick += 0.0022;

      // Subtle dark trail decay keeping #000000 ground pure
      ctx.fillStyle = "rgba(0, 0, 0, 0.075)";
      ctx.fillRect(0, 0, width, height);

      const rgb = accentRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;

        // Multi-octave curl-inspired vector field
        const scale = 0.0022;
        const n1 = noise(p.x * scale + tick, p.y * scale - tick * 0.6);
        const n2 = noise(p.x * scale * 2.1 - tick * 0.5, p.y * scale * 2.1 + tick);
        const angle = (n1 * 1.45 + n2 * 0.55) * Math.PI * 2.4;

        let fx = Math.cos(angle);
        let fy = Math.sin(angle);

        // Deflect flow smoothly around the Japanese Kanji corridor
        let kanjiAlphaFactor = 1;
        if (avoidZone.active) {
          const clampedX = Math.max(avoidZone.left, Math.min(p.x, avoidZone.right));
          const clampedY = Math.max(avoidZone.top, Math.min(p.y, avoidZone.bottom));
          const dx = p.x - clampedX;
          const dy = p.y - clampedY;
          const dist = Math.hypot(dx, dy);
          const influence = 95;

          if (dist < influence) {
            const strength = Math.pow(1 - dist / influence, 1.6);
            const dirX = dist > 0.01 ? dx / dist : p.x < avoidZone.cx ? -1 : 1;
            const dirY = dist > 0.01 ? dy / dist : p.y < avoidZone.cy ? -1 : 1;
            // Radial push + tangential vortex curl around the Kanji rail
            const tangX = -dirY;
            const tangY = dirX;
            fx += (dirX * 2.6 + tangX * 1.8) * strength;
            fy += (dirY * 2.6 + tangY * 1.8) * strength;
          }

          if (dist < 14) {
            kanjiAlphaFactor = 0;
          } else if (dist < 42) {
            kanjiAlphaFactor = (dist - 14) / 28;
          }
        }

        // Gentle cursor vortex swirl
        if (pointer.active) {
          const cdx = p.x - pointer.x;
          const cdy = p.y - pointer.y;
          const cdist = Math.hypot(cdx, cdy);
          if (cdist > 1 && cdist < 160) {
            const cStrength = (1 - cdist / 160) * 1.35;
            fx += (-cdy / cdist) * cStrength + (cdx / cdist) * cStrength * 0.45;
            fy += (cdx / cdist) * cStrength + (cdy / cdist) * cStrength * 0.45;
          }
        }

        const mag = Math.hypot(fx, fy) || 1;
        p.vx = (fx / mag) * p.speed;
        p.vy = (fy / mag) * p.speed;
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;

        const lifeRatio = p.life / p.maxLife;
        const envelope = Math.sin(lifeRatio * Math.PI);
        const baseAlpha = (p.isAccent ? 0.24 : 0.14) * envelope * kanjiAlphaFactor;

        if (baseAlpha > 0.008) {
          ctx.strokeStyle = p.isAccent
            ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${baseAlpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${baseAlpha.toFixed(3)})`;
          ctx.lineWidth = p.weight;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }

        if (
          p.life >= p.maxLife ||
          p.x < -20 ||
          p.x > width + 20 ||
          p.y < -20 ||
          p.y > height + 20 ||
          kanjiAlphaFactor === 0
        ) {
          particles[i] = spawnParticle(false);
        }
      }
    };

    const loop = () => {
      if (document.hidden) {
        raf = 0;
        return;
      }
      stepAndDraw();
      raf = requestAnimationFrame(loop);
    };

    if (reduceMotion) {
      for (let step = 0; step < 36; step++) stepAndDraw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    const onVisibilityChange = () => {
      if (!reduceMotion && !document.hidden && !raf) {
        raf = requestAnimationFrame(loop);
      }
    };

    const onResize = () => measureZones(false);

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [seed, avoidRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
