import { useEffect, useRef } from "react";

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

/**
 * Topographic Harmonics — seeded vector field & contour isolines rendered inside
 * the hero drafting plate. Adapts smoothly to mobile without address-bar flicker.
 */
export default function ContourFieldCanvas({ seed = 2210 }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const isCoarse =
      window.matchMedia?.("(pointer: coarse)").matches ?? false;

    const rand = mulberry32(seed);
    const freqA = 0.011 + rand() * 0.008;
    const freqB = 0.009 + rand() * 0.007;
    const phaseA = rand() * Math.PI * 2;
    const phaseB = rand() * Math.PI * 2;
    const driftSpeed = 0.006 + rand() * 0.004;

    const pointer = { x: 0.5, y: 0.5, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let tick = 0;
    let raf = 0;

    const measure = (force = false) => {
      const rect = wrap.getBoundingClientRect();
      const nextW = Math.max(240, Math.round(rect.width));
      const nextH = Math.max(200, Math.round(rect.height));

      if (!force && nextW === width && Math.abs(nextH - height) <= 120) {
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 2);
      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const fieldValue = (x, y, t) => {
      const px = pointer.active ? (pointer.x - 0.5) * 28 : 0;
      const py = pointer.active ? (pointer.y - 0.5) * 28 : 0;
      const nx = x + px;
      const ny = y + py;
      const v1 = Math.sin(nx * freqA + Math.cos(ny * freqB + t) * 1.4 + phaseA);
      const v2 = Math.cos(ny * freqA * 0.85 - Math.sin(nx * freqB * 0.9 - t * 0.8) * 1.3 + phaseB);
      return (v1 + v2) * 0.5;
    };

    const drawFrame = () => {
      ctx.fillStyle = "#ECE7DD";
      ctx.fillRect(0, 0, width, height);

      // Subtle drafting registration grid
      ctx.strokeStyle = "rgba(22, 22, 21, 0.05)";
      ctx.lineWidth = 1;
      const gridStep = 32;
      ctx.beginPath();
      for (let x = gridStep; x < width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Contour ribbon bands
      const rows = isCoarse ? 16 : 22;
      const stepX = isCoarse ? 10 : 8;
      for (let r = 0; r < rows; r++) {
        const baseY = ((r + 0.5) / rows) * height;
        const isAccentLine = r === Math.floor(rows * 0.36) || r === Math.floor(rows * 0.72);
        ctx.strokeStyle = isAccentLine
          ? "rgba(200, 75, 49, 0.78)"
          : `rgba(22, 22, 21, ${(0.14 + (r % 3) * 0.08).toFixed(2)})`;
        ctx.lineWidth = isAccentLine ? 1.6 : 1;

        ctx.beginPath();
        for (let x = 0; x <= width; x += stepX) {
          const v = fieldValue(x, baseY, tick);
          const yOffset = v * 22;
          if (x === 0) ctx.moveTo(x, baseY + yOffset);
          else ctx.lineTo(x, baseY + yOffset);
        }
        ctx.stroke();
      }

      // Highlighted harmonic node markers
      const nodes = 5;
      for (let i = 0; i < nodes; i++) {
        const nx = ((i + 0.6) / (nodes + 0.2)) * width;
        const ny = (0.28 + ((i * 37) % 5) * 0.11) * height + fieldValue(nx, height * 0.5, tick) * 18;
        ctx.fillStyle = i % 2 === 0 ? "#C84B31" : "#161615";
        ctx.beginPath();
        ctx.arc(nx, ny, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    measure(true);
    drawFrame();

    const loop = () => {
      if (document.hidden) {
        raf = 0;
        return;
      }
      tick += driftSpeed;
      drawFrame();
      raf = requestAnimationFrame(loop);
    };

    if (!reduceMotion) {
      raf = requestAnimationFrame(loop);
    }

    const onVisibility = () => {
      if (!reduceMotion && !document.hidden && !raf) {
        raf = requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      pointer.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const ro = new ResizeObserver(() => measure(false));
    ro.observe(wrap);
    wrap.addEventListener("pointermove", onPointerMove, { passive: true });
    wrap.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [seed]);

  return (
    <div ref={wrapRef} className="w-full h-full relative overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full" />
    </div>
  );
}
