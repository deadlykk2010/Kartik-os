import React, { useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Play, Pause, BookOpen, Disc3 } from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

const GEAR_TELEMETRY = {
  R: { rpm: 1450, pct: 22, speed: "14 km/h" },
  1: { rpm: 4800, pct: 64, speed: "32 km/h" },
  2: { rpm: 5450, pct: 73, speed: "64 km/h" },
  3: { rpm: 6200, pct: 84, speed: "102 km/h" },
  4: { rpm: 5900, pct: 79, speed: "138 km/h" },
  5: { rpm: 5100, pct: 68, speed: "168 km/h" }
};

const EPUB_PAGES = [
  {
    chapter: "Vol. 15 · Ch. 04",
    cfi: "epubcfi(/6/34!/4/12/1:0)",
    excerpt: "The teleportation circle beneath the ruins hummed at a frequency only mana-sensitive eyes could trace."
  },
  {
    chapter: "Shadow Slave · Ch. 812",
    cfi: "epubcfi(/6/88!/4/22/1:14)",
    excerpt: "Shadows stretched across the obsidian ridge, obeying Sunny's silent intent before steel met carapace."
  }
];

/**
 * Dark-bench interactive schematic & product simulator inside the Workbench section.
 * Adapts to Linux, Desktop Apps, Parametric CAD, and Archive/Sims.
 */
export default function WorkbenchDeck({
  moduleData,
  selectedIdx,
  onSelectEntry,
  onOpenTerminal
}) {
  const type = moduleData.schematicType;
  const accent = "#E06D53";

  const [workspace, setWorkspace] = useState(1);
  const [appTab, setAppTab] = useState("music");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(44);
  const [epubIdx, setEpubIdx] = useState(0);

  const [cadView, setCadView] = useState("orthographic");
  const [boreMm, setBoreMm] = useState(28);
  const [gear, setGear] = useState(3);

  const gearStats = GEAR_TELEMETRY[gear] || GEAR_TELEMETRY[3];
  const boreRadiusTop = Math.round((boreMm / 2) * 1.0);
  const boreHalfFront = Math.round(boreMm * 0.72);
  const isoRx = Math.round(boreMm * 0.85);
  const isoRy = Math.round(boreMm * 0.42);

  return (
    <div className="rounded-2xl border border-white/12 bg-[#1A1D22] p-4 sm:p-6 h-full flex flex-col justify-between">
      {type === "hyprland" && (
        <>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A3A8B2] mb-4">
              <span>Hyprland workspace pager</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((ws) => (
                  <button
                    key={ws}
                    type="button"
                    onClick={() => {
                      setWorkspace(ws);
                      onSelectEntry(Math.min(ws - 1, moduleData.entries.length - 1));
                    }}
                    className={
                      "min-h-[32px] px-2.5 rounded-md border text-[11px] tabular-nums cursor-pointer transition-[color,background-color,border-color] duration-150 " +
                      (workspace === ws
                        ? "bg-[#C84B31] text-[#FAF8F3] border-[#C84B31]"
                        : "bg-[#131518] text-[#A3A8B2] border-white/10 hover:text-white")
                    }
                  >
                    WS 0{ws}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onOpenTerminal}
                  className="min-h-[32px] px-2.5 rounded-md border border-white/15 bg-[#131518] text-white text-[11px] flex items-center gap-1.5 cursor-pointer hover:border-white/35 transition-[border-color] duration-150"
                >
                  <Terminal className="w-3 h-3 text-[#E06D53]" />
                  <span>TTY</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-2.5 sm:h-56">
              {[
                {
                  id: 0,
                  title: `Fish TTY · WS 0${workspace}`,
                  sub: "btrfs • zram • ryoku",
                  col: "col-span-2 sm:col-span-2 sm:row-span-2 min-h-[96px] sm:min-h-0"
                },
                {
                  id: 1,
                  title: "Hyprland BSP",
                  sub: "1920×1080 @ 144Hz",
                  col: "col-span-1 min-h-[84px] sm:min-h-0"
                },
                {
                  id: 2,
                  title: "Quickshell HUD",
                  sub: "Monochrome overlay",
                  col: "col-span-1 min-h-[84px] sm:min-h-0"
                }
              ].map((tile, idx) => {
                const targetIdx = Math.min(idx, moduleData.entries.length - 1);
                const isSelected = selectedIdx === targetIdx;
                return (
                  <motion.button
                    key={tile.id}
                    type="button"
                    onClick={() => onSelectEntry(targetIdx)}
                    whileTap={{ scale: 0.985 }}
                    transition={{ duration: 0.14, ease: BASE_EASE }}
                    className={
                      `${tile.col} rounded-xl border p-3.5 text-left flex flex-col justify-between cursor-pointer transition-[background-color,border-color] duration-150 ` +
                      (isSelected
                        ? "bg-[#242830] border-white/40"
                        : "bg-[#131518] border-white/10 hover:border-white/25")
                    }
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-white font-medium truncate">{tile.title}</span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: isSelected ? accent : "#3A3F4B" }}
                      />
                    </div>
                    <div className="font-mono text-[11px] text-[#A3A8B2] tabular-nums">
                      {tile.sub}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-3 rounded-lg border border-white/10 bg-[#131518] px-3 py-2 flex items-center justify-between font-mono text-[11px] text-[#A3A8B2]">
              <span>fish ~&gt; hyprctl dispatch workspace {workspace}</span>
              <span className="text-[#E06D53]">active</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
            <span>CachyOS / Ryoku Arch</span>
            <span>Wayland</span>
          </div>
        </>
      )}

      {type === "layers" && (
        <>
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#A3A8B2] mb-4">
              <span>Live app mockups</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAppTab("music");
                    onSelectEntry(0);
                  }}
                  className={
                    "min-h-[32px] px-2.5 rounded-md border text-[11px] flex items-center gap-1.5 cursor-pointer transition-[color,background-color] duration-150 " +
                    (appTab === "music"
                      ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3] font-medium"
                      : "bg-[#131518] text-[#A3A8B2] border-white/10")
                  }
                >
                  <Disc3 className="w-3 h-3" />
                  <span>vibe-music</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppTab("epub");
                    onSelectEntry(2);
                  }}
                  className={
                    "min-h-[32px] px-2.5 rounded-md border text-[11px] flex items-center gap-1.5 cursor-pointer transition-[color,background-color] duration-150 " +
                    (appTab === "epub"
                      ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3] font-medium"
                      : "bg-[#131518] text-[#A3A8B2] border-white/10")
                  }
                >
                  <BookOpen className="w-3 h-3" />
                  <span>epub_reader</span>
                </button>
              </div>
            </div>

            {appTab === "music" ? (
              <div className="rounded-xl border border-white/10 bg-[#131518] p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[11px] text-[#E06D53]">
                      yt-dlp stream • Electron
                    </div>
                    <div className="text-base font-medium text-white mt-0.5">
                      vibe-music player
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause preview" : "Play preview"}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-[#C84B31] text-[#FAF8F3] flex items-center justify-center cursor-pointer active:scale-[0.97]"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                </div>

                <div>
                  <label className="sr-only" htmlFor="music-scrub">
                    Scrub playback position
                  </label>
                  <input
                    id="music-scrub"
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-[#C84B31] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-[#A3A8B2] tabular-nums mt-1">
                    <span>
                      0{Math.floor((progress * 2.34) / 60)}:
                      {String(Math.floor((progress * 2.34) % 60)).padStart(2, "0")}
                    </span>
                    <span>03:54</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3 space-y-1 font-mono text-xs">
                  <div className="text-[#76726A]">01:38 Synced lyric buffer ready</div>
                  <div className="text-white">01:42 Time-aligned dark audio interface</div>
                  <div className="text-[#76726A]">01:47 Keyboard playback navigation</div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#131518] p-4 space-y-3">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#A3A8B2]">
                  <span className="text-[#E06D53]">Flutter • Discord RPC</span>
                  <span>{EPUB_PAGES[epubIdx].chapter}</span>
                </div>
                <p className="text-sm text-[#EDEDED] leading-relaxed min-h-[66px]">
                  {EPUB_PAGES[epubIdx].excerpt}
                </p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="font-mono text-[11px] text-[#76726A] truncate">
                    {EPUB_PAGES[epubIdx].cfi}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEpubIdx((i) => (i + 1) % EPUB_PAGES.length)}
                    className="min-h-[36px] px-3 rounded-md border border-white/15 bg-[#1A1D22] text-xs font-mono text-white cursor-pointer shrink-0 hover:border-white/35"
                  >
                    Next page
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
            <span>{moduleData.entries.length} desktop builds</span>
            <span>Electron • Flutter • Java</span>
          </div>
        </>
      )}

      {type === "cad" && (
        <>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A3A8B2] mb-4">
              <span>Parametric projection</span>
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
                      "min-h-[34px] px-2.5 rounded-md border text-[11px] cursor-pointer transition-[color,background-color] duration-150 " +
                      (cadView === mode.id
                        ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3] font-medium"
                        : "bg-[#131518] text-[#A3A8B2] border-white/10 hover:text-white")
                    }
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#131518] p-3 sm:p-4 h-48 sm:h-52 flex items-center justify-center overflow-hidden">
              {cadView === "iso" ? (
                <svg viewBox="0 0 320 180" className="w-full h-full">
                  <g stroke="#262A33" strokeWidth="1" strokeDasharray="3 3">
                    <line x1="24" y1="145" x2="296" y2="145" />
                    <line x1="160" y1="16" x2="160" y2="168" />
                  </g>
                  <polygon
                    points="160,34 242,74 160,114 78,74"
                    fill="#1D2026"
                    stroke={accent}
                    strokeWidth="1.5"
                  />
                  <polygon
                    points="78,74 160,114 160,152 78,112"
                    fill="#16181D"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="160,114 242,74 242,112 160,152"
                    fill="#191C22"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  <ellipse
                    cx="160"
                    cy="74"
                    rx={isoRx}
                    ry={isoRy}
                    fill="#131518"
                    stroke={accent}
                    strokeWidth="1.4"
                  />
                  <text x="18" y="24" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    ISO 30° • Ø{boreMm}.0 MM
                  </text>
                  <text x="220" y="166" fill={accent} fontSize="8" fontFamily="JetBrains Mono">
                    104 × 52 MM
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 320 180" className="w-full h-full">
                  <line x1="16" y1="92" x2="304" y2="92" stroke="#2D323B" strokeDasharray="4 4" />
                  <line x1="176" y1="12" x2="176" y2="168" stroke="#2D323B" strokeDasharray="4 4" />

                  <rect
                    x="44"
                    y="24"
                    width="104"
                    height="52"
                    fill="#1D2026"
                    stroke={accent}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={96 - boreHalfFront}
                    y="36"
                    width={boreHalfFront * 2}
                    height="40"
                    fill="#131518"
                    stroke="#EDEDED"
                    strokeWidth="1.2"
                  />
                  {cadView === "section" && (
                    <g stroke={accent} strokeWidth="0.9" opacity="0.85">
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
                    stroke={accent}
                    strokeWidth="1.4"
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
                    stroke={accent}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={234 + Math.round(boreRadiusTop * 0.85)}
                    y1="24"
                    x2={234 + Math.round(boreRadiusTop * 0.85)}
                    y2="76"
                    stroke={accent}
                    strokeDasharray="3 3"
                  />
                  <text x="200" y="17" fill="#A3A8B2" fontSize="8" fontFamily="JetBrains Mono">
                    SIDE VIEW
                  </text>

                  <g stroke="#A3A8B2" strokeWidth="1" fill="none">
                    <polygon points="212,126 232,120 232,148 212,142" />
                    <circle cx="252" cy="134" r="10" />
                    <circle cx="252" cy="134" r="5" stroke={accent} />
                  </g>
                </svg>
              )}
            </div>

            {/* Live Parametric Bore Slider */}
            <div className="mt-3 rounded-lg border border-white/10 bg-[#131518] px-3.5 py-2.5 flex items-center justify-between gap-4">
              <label
                htmlFor="cad-bore-slider"
                className="font-mono text-xs text-[#A3A8B2] shrink-0 tabular-nums"
              >
                Bore Ø{boreMm}.0 mm
              </label>
              <input
                id="cad-bore-slider"
                type="range"
                min="20"
                max="36"
                step="2"
                value={boreMm}
                onChange={(e) => setBoreMm(Number(e.target.value))}
                className="w-full accent-[#C84B31] cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
            <span>Autodesk Fusion & CollabCAD</span>
            <span>First angle</span>
          </div>
        </>
      )}

      {type === "orbital" && (
        <>
          <div>
            <div className="flex items-center justify-between font-mono text-xs text-[#A3A8B2] mb-4">
              <span>Worlds & manual sims</span>
              <span className="tabular-nums text-[#E06D53]">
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
                    transition={{ duration: 0.14, ease: BASE_EASE }}
                    className={
                      "min-h-[64px] rounded-xl border p-3 text-left cursor-pointer transition-[background-color,border-color] duration-150 " +
                      (isSelected
                        ? "bg-[#242830] border-white/40"
                        : "bg-[#131518] border-white/10 hover:border-white/25")
                    }
                  >
                    <div className="font-mono text-[11px] text-[#E06D53] truncate">
                      {entry.status}
                    </div>
                    <div className="text-xs font-medium text-white mt-1 line-clamp-1">
                      {entry.title}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-[#131518] p-3.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#A3A8B2] mb-2">
                <span>My Summer Car shifter</span>
                <span className="text-white tabular-nums">
                  {gearStats.rpm} RPM • {gearStats.speed}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#242830] overflow-hidden mb-3">
                <motion.div
                  className="h-full rounded-full bg-[#C84B31]"
                  animate={{ width: `${gearStats.pct}%` }}
                  transition={{ duration: 0.2, ease: BASE_EASE }}
                />
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {["R", 1, 2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGear(g)}
                    className={
                      "min-h-[42px] rounded-lg border font-mono text-xs font-medium cursor-pointer transition-[color,background-color] duration-150 tabular-nums " +
                      (gear === g
                        ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3]"
                        : "bg-[#1A1D22] text-[#A3A8B2] border-white/10 hover:text-white")
                    }
                  >
                    {g === "R" ? "R" : `G${g}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
            <span>LN Vol. 15 • Cemu ESDF</span>
            <span>Active archive</span>
          </div>
        </>
      )}
    </div>
  );
}
