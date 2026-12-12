import React, { useState } from "react";
import { ArrowUpRight, Grid } from "lucide-react";

/**
 * Full-width Parametric CAD & Engineering Graphics Drafting Table.
 * Features live bore diameter recalculations, Ortho/Section/Iso switching,
 * and toggleable blueprint grid lines.
 */
export default function CadDraftingTable({ cadModule, onInspectEntry }) {
  const [cadView, setCadView] = useState("orthographic");
  const [boreMm, setBoreMm] = useState(28);
  const [showGrid, setShowGrid] = useState(true);

  const boreRadiusTop = Math.round(boreMm / 2);
  const boreHalfFront = Math.round(boreMm * 0.72);
  const isoRx = Math.round(boreMm * 0.85);
  const isoRy = Math.round(boreMm * 0.42);
  const wallMargin = ((52 - boreMm) / 2).toFixed(1);

  return (
    <section
      id="cad-lab"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#ECE7DD] border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs text-[#C84B31] mb-2">
              03 · Parametric CAD &amp; EG
            </div>
            <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-[#161615]">
              First Angle drafting table
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              className={
                "min-h-[40px] px-3 rounded-lg border font-mono text-xs flex items-center gap-1.5 cursor-pointer transition-[color,background-color,border-color] duration-150 " +
                (showGrid
                  ? "bg-[#161615] text-[#FAF8F3] border-[#161615]"
                  : "bg-[#FAF8F3] text-[#4D4B46] border-black/15")
              }
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            {[
              { id: "orthographic", label: "Ortho" },
              { id: "section", label: "Section A" },
              { id: "iso", label: "Iso 3D" }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setCadView(mode.id)}
                className={
                  "min-h-[40px] px-3.5 rounded-lg border font-mono text-xs cursor-pointer transition-[color,background-color,border-color] duration-150 " +
                  (cadView === mode.id
                    ? "bg-[#C84B31] text-[#FAF8F3] border-[#C84B31] font-medium"
                    : "bg-[#FAF8F3] text-[#4D4B46] border-black/15 hover:text-[#161615]")
                }
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Blueprint Canvas */}
          <div className="lg:col-span-7 rounded-2xl border border-black/15 bg-[#131518] p-4 sm:p-6 flex flex-col justify-between">
            <div className="rounded-xl border border-white/10 bg-[#0D0F13] p-3 sm:p-4 h-64 sm:h-80 flex items-center justify-center relative overflow-hidden">
              {showGrid && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none opacity-25"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                    backgroundSize: "24px 24px"
                  }}
                />
              )}

              {cadView === "iso" ? (
                <svg viewBox="0 0 320 180" className="w-full h-full relative z-10">
                  <polygon
                    points="160,30 246,72 160,114 74,72"
                    fill="#1D2026"
                    stroke="#E06D53"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points="74,72 160,114 160,154 74,112"
                    fill="#15181E"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="160,114 246,72 246,112 160,154"
                    fill="#181B22"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  <ellipse
                    cx="160"
                    cy="72"
                    rx={isoRx}
                    ry={isoRy}
                    fill="#0D0F13"
                    stroke="#E06D53"
                    strokeWidth="1.5"
                  />
                  <text x="16" y="22" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    ISO 30° • BORE Ø{boreMm}.0 MM
                  </text>
                  <text x="218" y="168" fill="#E06D53" fontSize="8" fontFamily="JetBrains Mono">
                    104 × 52 × 40 MM
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 320 180" className="w-full h-full relative z-10">
                  <line x1="16" y1="92" x2="304" y2="92" stroke="#303540" strokeDasharray="4 4" />
                  <line x1="176" y1="12" x2="176" y2="168" stroke="#303540" strokeDasharray="4 4" />

                  <rect
                    x="44"
                    y="24"
                    width="104"
                    height="52"
                    fill="#1D2026"
                    stroke="#E06D53"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={96 - boreHalfFront}
                    y="36"
                    width={boreHalfFront * 2}
                    height="40"
                    fill="#0D0F13"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  {cadView === "section" && (
                    <g stroke="#E06D53" strokeWidth="0.9" opacity="0.85">
                      <line x1="48" y1="34" x2="62" y2="24" />
                      <line x1="48" y1="50" x2="74" y2="24" />
                      <line x1="48" y1="66" x2="76" y2="38" />
                      <line x1="120" y1="42" x2="138" y2="24" />
                      <line x1="120" y1="58" x2="148" y2="30" />
                    </g>
                  )}
                  <text x="44" y="17" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    FRONT VIEW
                  </text>

                  <rect
                    x="44"
                    y="112"
                    width="104"
                    height="44"
                    fill="#1D2026"
                    stroke="#EDEDED"
                    strokeWidth="1.3"
                  />
                  <circle
                    cx="96"
                    cy="134"
                    r={boreRadiusTop}
                    fill="none"
                    stroke="#E06D53"
                    strokeWidth="1.5"
                  />
                  <text x="44" y="169" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    TOP VIEW (Ø{boreMm})
                  </text>

                  <rect
                    x="200"
                    y="24"
                    width="68"
                    height="52"
                    fill="#1D2026"
                    stroke="#EDEDED"
                    strokeWidth="1.3"
                  />
                  <line
                    x1={234 - Math.round(boreRadiusTop * 0.85)}
                    y1="24"
                    x2={234 - Math.round(boreRadiusTop * 0.85)}
                    y2="76"
                    stroke="#E06D53"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={234 + Math.round(boreRadiusTop * 0.85)}
                    y1="24"
                    x2={234 + Math.round(boreRadiusTop * 0.85)}
                    y2="76"
                    stroke="#E06D53"
                    strokeDasharray="3 3"
                  />
                  <text x="200" y="17" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    SIDE VIEW
                  </text>

                  <g stroke="#A3A8B2" strokeWidth="1" fill="none">
                    <polygon points="212,126 232,120 232,148 212,142" />
                    <circle cx="252" cy="134" r="10" />
                    <circle cx="252" cy="134" r="5" stroke="#E06D53" />
                  </g>
                </svg>
              )}
            </div>

            {/* Bore Slider & Live Computed Readout */}
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1">
                <label
                  htmlFor="drafting-bore"
                  className="font-mono text-xs text-[#EDEDED] shrink-0 tabular-nums"
                >
                  Bore Ø{boreMm}.0 mm
                </label>
                <input
                  id="drafting-bore"
                  type="range"
                  min="20"
                  max="36"
                  step="2"
                  value={boreMm}
                  onChange={(e) => setBoreMm(Number(e.target.value))}
                  className="w-full accent-[#C84B31] cursor-pointer"
                />
              </div>
              <div className="font-mono text-xs text-[#A3A8B2] tabular-nums shrink-0">
                Wall margin: <span className="text-white">{wallMargin} mm</span>
              </div>
            </div>
          </div>

          {/* Right: CAD Studio Entries + Tolerance Ledger */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {cadModule?.entries?.map((entry) => (
                <button
                  key={entry.title}
                  type="button"
                  onClick={() =>
                    onInspectEntry({ ...entry, channel: cadModule.label })
                  }
                  className="w-full text-left rounded-2xl border border-black/12 bg-[#FAF8F3] p-5 hover:border-[#161615] transition-[border-color] duration-150 cursor-pointer group"
                >
                  <div className="flex items-center justify-between font-mono text-xs mb-2">
                    <span className="text-[#C84B31]">{entry.stack}</span>
                    <span className="text-[#76726A]">{entry.status}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-semibold text-[#161615]">
                      {entry.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#76726A] group-hover:text-[#161615] shrink-0" />
                  </div>
                  <p className="text-sm text-[#4D4B46] mt-1.5 leading-relaxed">
                    {entry.summary}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-black/12 bg-[#FAF8F3] p-4 font-mono text-xs">
              <div className="flex justify-between py-1.5 border-b border-black/8">
                <span className="text-[#76726A]">Projection standard</span>
                <span className="text-[#161615]">First Angle (ISO-E)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-black/8 tabular-nums">
                <span className="text-[#76726A]">Block envelope</span>
                <span className="text-[#161615]">104 × 52 × 40 mm</span>
              </div>
              <div className="flex justify-between pt-1.5 tabular-nums">
                <span className="text-[#76726A]">Active bore Ø</span>
                <span className="text-[#C84B31] font-medium">{boreMm}.0 mm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
