import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";
import Crosshair from "./reactbits/Crosshair";

const BASE_EASE = [0.22, 1, 0.36, 1];

const GEAR_TELEMETRY = {
  R: { rpm: 1450, pct: 22, speed: "14 KM/H" },
  1: { rpm: 4800, pct: 64, speed: "32 KM/H" },
  2: { rpm: 5450, pct: 73, speed: "64 KM/H" },
  3: { rpm: 6200, pct: 84, speed: "102 KM/H" },
  4: { rpm: 5900, pct: 79, speed: "138 KM/H" },
  5: { rpm: 5100, pct: 68, speed: "168 KM/H" }
};

/**
 * Interactive engineering & system schematic deck inside the Switchboard.
 * Crosshair locks only on fine pointer devices (skipped on coarse touchscreens).
 */
export default function BlueprintCanvas({
  moduleData,
  selectedIdx,
  onSelectEntry,
  onOpenTerminal
}) {
  const containerRef = useRef(null);
  const type = moduleData.schematicType;
  const accent = moduleData.accent;
  const [cadView, setCadView] = useState("orthographic");
  const [gear, setGear] = useState(3);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const gearStats = GEAR_TELEMETRY[gear] || GEAR_TELEMETRY[3];

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl border border-[#272727] bg-[#181818] p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden"
    >
      <Crosshair
        containerRef={containerRef}
        color={accent}
        opacity={0.48}
        thickness={1}
        lineStyle="dashed"
        gap={10}
        fade={0}
        showCoordinates={true}
        targetEffect="lock"
        targetSelector="button"
        clickPulse={true}
      />

      {type === "hyprland" && (
        <>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B] mb-4">
              <span>Hyprland tiling map</span>
              <div className="flex items-center gap-2">
                {onOpenTerminal && (
                  <button
                    type="button"
                    onClick={onOpenTerminal}
                    className="min-h-[34px] px-2.5 py-1 rounded-md border border-white/10 bg-black hover:border-white/30 text-white text-[11px] flex items-center gap-1.5 cursor-pointer transition-[color,border-color] duration-150"
                  >
                    <Terminal className="w-3 h-3 text-[#10B981]" />
                    <span>TTY</span>
                  </button>
                )}
                <span style={{ color: accent }}>BSP active</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-2.5 sm:h-56">
              {[
                {
                  id: 0,
                  title: "Fish TTY1",
                  sub: "neofetch • ryoku",
                  col: "col-span-2 sm:col-span-2 sm:row-span-2 min-h-[96px] sm:min-h-0"
                },
                {
                  id: 1,
                  title: "Hyprland BSP",
                  sub: "1920×1080 @ 144Hz",
                  col: "col-span-1 sm:col-span-1 sm:row-span-1 min-h-[84px] sm:min-h-0"
                },
                {
                  id: 2,
                  title: "Quickshell HUD",
                  sub: "IST telemetry",
                  col: "col-span-1 sm:col-span-1 sm:row-span-1 min-h-[84px] sm:min-h-0"
                }
              ].map((t, i) => {
                const targetIdx = Math.min(i, moduleData.entries.length - 1);
                const isSelected = selectedIdx === targetIdx;
                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectEntry(targetIdx)}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.16, ease: BASE_EASE }}
                    className={
                      `${t.col} rounded-xl border p-3 sm:p-3.5 text-left flex flex-col justify-between cursor-pointer transition-[background-color,border-color] duration-150 ` +
                      (isSelected
                        ? "bg-[#1F1F1F] border-white/40"
                        : "bg-black border-white/10 hover:border-white/25")
                    }
                  >
                    <div className="flex items-center justify-between gap-1.5 font-mono text-[11px]">
                      <span className="text-white font-semibold truncate">
                        {t.title}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isSelected ? accent : "#313131"
                        }}
                      />
                    </div>
                    <div className="font-mono text-[11px] text-[#9B9B9B] leading-snug tabular-nums">
                      {t.sub}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Quickshell Mini Bar */}
            <div className="mt-3 rounded-xl border border-white/10 bg-black px-3 py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9B9B9B]">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-[#181818] text-white border border-white/10 tabular-nums">
                  WS 01
                </span>
                <span>Btrfs • Wayland</span>
              </div>
              <span style={{ color: accent }}>Quickshell nominal</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B]">
            <span>Select a tile to focus card</span>
            <span className="shrink-0">Arch Linux</span>
          </div>
        </>
      )}

      {type === "layers" && (
        <>
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B] mb-4">
              <span className="truncate">Application stack</span>
              <span className="shrink-0 tabular-nums" style={{ color: accent }}>
                {moduleData.entries.length} builds
              </span>
            </div>

            <div className="space-y-2.5">
              {moduleData.entries.map((entry, idx) => {
                const isSelected = selectedIdx === idx;
                return (
                  <motion.button
                    key={entry.title}
                    type="button"
                    onClick={() => onSelectEntry(idx)}
                    whileTap={{ scale: 0.985 }}
                    transition={{ duration: 0.16, ease: BASE_EASE }}
                    className={
                      "w-full min-h-[56px] rounded-xl border p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-[background-color,border-color] duration-150 " +
                      (isSelected
                        ? "bg-[#1F1F1F] border-white/40"
                        : "bg-black border-white/10 hover:border-white/25")
                    }
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-white truncate">
                        {entry.title}
                      </div>
                      <div className="font-mono text-[11px] text-[#9B9B9B] truncate mt-0.5">
                        {entry.stack}
                      </div>
                    </div>
                    <span
                      className="font-mono text-[11px] px-2.5 py-1 rounded-md border border-white/10 bg-[#181818] shrink-0 tabular-nums"
                      style={{ color: isSelected ? accent : "#9B9B9B" }}
                    >
                      0{idx + 1}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Live Vibe-Music / Audio Signal Preview */}
            <div className="mt-3 rounded-xl border border-white/10 bg-black px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[11px] text-[#9B9B9B]">
                  Audio pipeline • yt-dlp
                </div>
                <div className="font-mono text-xs text-white truncate">
                  {moduleData.entries[selectedIdx]?.title || "vibe-music"}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-end gap-0.5 h-4" aria-hidden="true">
                  {[0.55, 0.95, 0.4, 0.85, 0.65].map((h, idx) => (
                    <motion.span
                      key={idx}
                      className="w-1 rounded-full"
                      style={{ backgroundColor: accent }}
                      animate={
                        audioPlaying
                          ? { height: [`${h * 14}px`, `${((idx % 2) + 0.35) * 8}px`, `${h * 16}px`] }
                          : { height: `${Math.round(h * 14)}px` }
                      }
                      transition={
                        audioPlaying
                          ? {
                              duration: 0.75 + idx * 0.12,
                              repeat: Infinity,
                              repeatType: "reverse",
                              ease: "easeInOut"
                            }
                          : { duration: 0.18, ease: BASE_EASE }
                      }
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAudioPlaying((p) => !p)}
                  className="min-h-[34px] px-2.5 rounded-md border border-white/10 bg-[#181818] hover:border-white/30 font-mono text-[11px] text-white cursor-pointer transition-[border-color] duration-150"
                >
                  {audioPlaying ? "Pause" : "Play"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B]">
            <span>Exploded build stack</span>
            <span className="truncate">Electron • Flutter • Java</span>
          </div>
        </>
      )}

      {type === "cad" && (
        <>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B] mb-4">
              <span>First angle projection</span>
              <div className="flex items-center gap-1.5">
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
                      "min-h-[34px] px-2.5 py-1 rounded-md border text-[11px] cursor-pointer transition-[color,background-color,border-color] duration-150 " +
                      (cadView === mode.id
                        ? "bg-white text-black border-white font-semibold"
                        : "bg-[#1F1F1F] text-[#9B9B9B] border-white/10 hover:text-white")
                    }
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black p-3 sm:p-4 h-52 sm:h-56 flex items-center justify-center relative overflow-hidden">
              {cadView === "iso" ? (
                <svg viewBox="0 0 320 180" className="w-full h-full">
                  <g stroke="#222222" strokeWidth="1" strokeDasharray="3 3">
                    <line x1="24" y1="145" x2="296" y2="145" />
                    <line x1="160" y1="16" x2="160" y2="168" />
                  </g>
                  <motion.g
                    initial={{ opacity: 0.7, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.24, ease: BASE_EASE }}
                  >
                    {/* Isometric stepped block */}
                    <polygon
                      points="160,34 242,74 160,114 78,74"
                      fill="#181818"
                      stroke={accent}
                      strokeWidth="1.5"
                    />
                    <polygon
                      points="78,74 160,114 160,152 78,112"
                      fill="#111111"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <polygon
                      points="160,114 242,74 242,112 160,152"
                      fill="#141414"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    {/* Through bore ellipse */}
                    <ellipse
                      cx="160"
                      cy="74"
                      rx="24"
                      ry="12"
                      fill="#000000"
                      stroke={accent}
                      strokeWidth="1.4"
                    />
                    <text x="18" y="24" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                      ISO 30° • Ø28.0 BORE
                    </text>
                    <text x="224" y="166" fill={accent} fontSize="8" fontFamily="Geist Mono">
                      104 × 52 MM
                    </text>
                  </motion.g>
                </svg>
              ) : (
                <svg viewBox="0 0 320 180" className="w-full h-full">
                  <line
                    x1="16"
                    y1="92"
                    x2="304"
                    y2="92"
                    stroke="#313131"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="176"
                    y1="12"
                    x2="176"
                    y2="168"
                    stroke="#313131"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text x="20" y="86" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                    X
                  </text>
                  <text x="292" y="86" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                    Y
                  </text>

                  <motion.g
                    animate={{ scale: cadView === "section" ? 1.03 : 1 }}
                    transition={{ duration: 0.22, ease: BASE_EASE }}
                    style={{ transformOrigin: "96px 52px" }}
                  >
                    <rect
                      x="44"
                      y="24"
                      width="104"
                      height="52"
                      fill="#181818"
                      stroke={accent}
                      strokeWidth="1.5"
                    />
                    <rect
                      x="76"
                      y="36"
                      width="40"
                      height="40"
                      fill="#000000"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    {cadView === "section" && (
                      <g stroke={accent} strokeWidth="0.9" opacity="0.85">
                        <line x1="48" y1="34" x2="62" y2="24" />
                        <line x1="48" y1="50" x2="74" y2="24" />
                        <line x1="48" y1="66" x2="76" y2="38" />
                        <line x1="116" y1="42" x2="134" y2="24" />
                        <line x1="116" y1="58" x2="148" y2="26" />
                        <line x1="116" y1="74" x2="148" y2="42" />
                      </g>
                    )}
                    <text x="44" y="18" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                      FRONT VIEW
                    </text>
                  </motion.g>

                  <rect
                    x="44"
                    y="112"
                    width="104"
                    height="44"
                    fill="#181818"
                    stroke="#FFFFFF"
                    strokeWidth="1.3"
                  />
                  <circle
                    cx="96"
                    cy="134"
                    r="14"
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.3"
                  />
                  <text x="44" y="168" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                    TOP VIEW
                  </text>

                  <rect
                    x="200"
                    y="24"
                    width="68"
                    height="52"
                    fill="#181818"
                    stroke="#FFFFFF"
                    strokeWidth="1.3"
                  />
                  <line
                    x1="220"
                    y1="24"
                    x2="220"
                    y2="76"
                    stroke={accent}
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="248"
                    y1="24"
                    x2="248"
                    y2="76"
                    stroke={accent}
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                  />
                  <text x="200" y="18" fill="#9B9B9B" fontSize="8" fontFamily="Geist Mono">
                    SIDE VIEW
                  </text>

                  {/* First Angle Projection Symbol (bottom right quadrant) */}
                  <g stroke="#9B9B9B" strokeWidth="1" fill="none">
                    <polygon points="212,126 232,120 232,148 212,142" />
                    <circle cx="252" cy="134" r="10" />
                    <circle cx="252" cy="134" r="5" stroke={accent} />
                  </g>
                  <text x="208" y="164" fill="#9B9B9B" fontSize="7" fontFamily="Geist Mono">
                    1ST ANGLE SYM
                  </text>

                  <line x1="44" y1="76" x2="44" y2="112" stroke="#272727" strokeWidth="1" />
                  <line x1="148" y1="76" x2="148" y2="112" stroke="#272727" strokeWidth="1" />
                  <line x1="148" y1="24" x2="200" y2="24" stroke="#272727" strokeWidth="1" />
                  <line x1="148" y1="76" x2="200" y2="76" stroke="#272727" strokeWidth="1" />
                </svg>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B]">
            <span className="truncate">Autodesk Fusion & CollabCAD</span>
            <span className="shrink-0">
              {cadView === "iso"
                ? "Isometric 3D"
                : cadView === "section"
                ? "Sectional A"
                : "Orthographic"}
            </span>
          </div>
        </>
      )}

      {type === "orbital" && (
        <>
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B] mb-4">
              <span>Archive matrix</span>
              <span className="tabular-nums" style={{ color: accent }}>
                {gear === "R" ? "Rev" : `Gear ${gear}`} / 5MT
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {moduleData.entries.map((entry, idx) => {
                const isSelected = selectedIdx === idx;
                return (
                  <motion.button
                    key={entry.title}
                    type="button"
                    onClick={() => onSelectEntry(idx)}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.16, ease: BASE_EASE }}
                    className={
                      "min-h-[64px] rounded-xl border p-3 text-left cursor-pointer transition-[background-color,border-color] duration-150 " +
                      (isSelected
                        ? "bg-[#1F1F1F] border-white/40"
                        : "bg-black border-white/10 hover:border-white/25")
                    }
                  >
                    <div className="font-mono text-[11px] truncate" style={{ color: accent }}>
                      {entry.status}
                    </div>
                    <div className="text-xs font-semibold text-white mt-1 line-clamp-1">
                      {entry.title}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-black p-3.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#9B9B9B] mb-2">
                <span>Manual shifter</span>
                <span className="text-white tabular-nums">
                  {gearStats.rpm} RPM • {gearStats.speed}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#181818] overflow-hidden mb-3">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: accent }}
                  animate={{ width: `${gearStats.pct}%` }}
                  transition={{ duration: 0.22, ease: BASE_EASE }}
                />
              </div>
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {["R", 1, 2, 3, 4, 5].map((g) => (
                  <motion.button
                    key={g}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.12, ease: BASE_EASE }}
                    onClick={() => setGear(g)}
                    className={
                      "min-h-[42px] py-2 rounded-lg border font-mono text-xs font-semibold cursor-pointer transition-[color,background-color,border-color] duration-150 tabular-nums " +
                      (gear === g
                        ? "bg-white text-black border-white"
                        : "bg-[#181818] text-[#9B9B9B] border-white/10 hover:text-white")
                    }
                  >
                    {g === "R" ? "R" : `G${g}`}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-xs text-[#9B9B9B]">
            <span className="truncate">Anime • Light Novels • Simulators</span>
            <span className="shrink-0">Cemu ESDF</span>
          </div>
        </>
      )}
    </div>
  );
}
