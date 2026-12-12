import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  BookOpen,
  Disc3,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

const GEAR_TELEMETRY = {
  R: { rpm: 1450, angle: -95, speed: "14 km/h" },
  1: { rpm: 4800, angle: -10, speed: "32 km/h" },
  2: { rpm: 5450, angle: 12, speed: "64 km/h" },
  3: { rpm: 6200, angle: 36, speed: "102 km/h" },
  4: { rpm: 5900, angle: 26, speed: "138 km/h" },
  5: { rpm: 5100, angle: 2, speed: "168 km/h" }
};

const EPUB_PAGES = [
  {
    chapter: "Mushoku Tensei · Vol. 15",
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
 * Interactive Bento Showcase (vibe-music + epub_reader_app + My Summer Car RPM gauge)
 * paired with a horizontal scrollable filmstrip of all Desktop Apps & Media entries.
 */
export default function BentoBuildsStrip({
  appsModule,
  mediaModule,
  onInspectEntry
}) {
  const railRef = useRef(null);
  const [appTab, setAppTab] = useState("music");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(44);
  const [epubIdx, setEpubIdx] = useState(0);
  const [gear, setGear] = useState(3);

  const gearStats = GEAR_TELEMETRY[gear] || GEAR_TELEMETRY[3];

  const allEntries = [
    ...(appsModule?.entries || []).map((e) => ({ ...e, channel: appsModule.label, group: "App" })),
    ...(mediaModule?.entries || []).map((e) => ({ ...e, channel: mediaModule.label, group: "World" }))
  ];

  const scrollRail = (dir) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section
      id="builds"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#F4F1EA] border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs text-[#C84B31] mb-2">
              02 · Software &amp; worlds
            </div>
            <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-[#161615]">
              Desktop builds and interactive sims
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll builds left"
              className="min-w-[42px] min-h-[42px] rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] flex items-center justify-center text-[#161615] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll builds right"
              className="min-w-[42px] min-h-[42px] rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] flex items-center justify-center text-[#161615] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Asymmetric 7/5 Interactive Bento Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
          {/* Left 7 Cols: Live Software UI Stage */}
          <div className="lg:col-span-7 rounded-2xl border border-black/12 bg-[#FAF8F3] p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <div className="font-mono text-xs text-[#76726A]">
                  Interactive app stage
                </div>
                <h3 className="text-xl font-semibold text-[#161615] mt-0.5">
                  {appTab === "music" ? "vibe-music" : "epub_reader_app"}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAppTab("music")}
                  className={
                    "min-h-[38px] px-3 rounded-lg border font-mono text-xs flex items-center gap-1.5 cursor-pointer transition-[color,background-color] duration-150 " +
                    (appTab === "music"
                      ? "bg-[#161615] text-[#FAF8F3] border-[#161615]"
                      : "bg-[#ECE7DD] text-[#4D4B46] border-black/10")
                  }
                >
                  <Disc3 className="w-3.5 h-3.5" />
                  <span>Audio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAppTab("epub")}
                  className={
                    "min-h-[38px] px-3 rounded-lg border font-mono text-xs flex items-center gap-1.5 cursor-pointer transition-[color,background-color] duration-150 " +
                    (appTab === "epub"
                      ? "bg-[#161615] text-[#FAF8F3] border-[#161615]"
                      : "bg-[#ECE7DD] text-[#4D4B46] border-black/10")
                  }
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Reader</span>
                </button>
              </div>
            </div>

            {appTab === "music" ? (
              <div className="rounded-xl border border-black/10 bg-[#ECE7DD] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[#C84B31]">
                      Electron • React • yt-dlp
                    </div>
                    <div className="text-base font-medium text-[#161615] mt-0.5">
                      Time-synced lyric stream
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause player preview" : "Play player preview"}
                    className="min-w-[44px] min-h-[44px] rounded-lg bg-[#C84B31] text-[#FAF8F3] flex items-center justify-center cursor-pointer active:scale-[0.97]"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                </div>

                <div>
                  <label className="sr-only" htmlFor="bento-music-scrub">
                    Scrub track timeline
                  </label>
                  <input
                    id="bento-music-scrub"
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-[#C84B31] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-xs text-[#76726A] tabular-nums mt-1">
                    <span>
                      0{Math.floor((progress * 2.34) / 60)}:
                      {String(Math.floor((progress * 2.34) % 60)).padStart(2, "0")}
                    </span>
                    <span>03:54</span>
                  </div>
                </div>

                <div className="border-t border-black/10 pt-3 font-mono text-xs space-y-1">
                  <div className="text-[#76726A]">01:38 Audio pipeline initialized</div>
                  <div className="text-[#161615] font-medium">
                    01:42 Distraction-free playback active
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-black/10 bg-[#ECE7DD] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#C84B31]">Flutter • Discord RPC</span>
                  <span className="text-[#4D4B46]">{EPUB_PAGES[epubIdx].chapter}</span>
                </div>
                <p className="text-sm sm:text-base text-[#161615] leading-relaxed min-h-[68px]">
                  {EPUB_PAGES[epubIdx].excerpt}
                </p>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-black/10">
                  <span className="font-mono text-xs text-[#76726A] truncate">
                    {EPUB_PAGES[epubIdx].cfi}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEpubIdx((i) => (i + 1) % EPUB_PAGES.length)}
                    className="min-h-[38px] px-3 rounded-lg bg-[#161615] text-[#FAF8F3] font-mono text-xs shrink-0 cursor-pointer"
                  >
                    Turn page
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: My Summer Car Analog Tachometer Dial */}
          <div className="lg:col-span-5 rounded-2xl border border-black/12 bg-[#131518] text-[#EDEDED] p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
              <span>My Summer Car · 5MT</span>
              <span className="text-[#E06D53] tabular-nums">
                {gear === "R" ? "Reverse" : `Gear ${gear}`}
              </span>
            </div>

            {/* SVG Analog Tachometer Gauge */}
            <div className="my-4 flex flex-col items-center">
              <svg viewBox="0 0 220 128" className="w-full max-w-[240px]">
                <path
                  d="M 24 112 A 86 86 0 0 1 196 112"
                  fill="none"
                  stroke="#262A33"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 156 41 A 86 86 0 0 1 196 112"
                  fill="none"
                  stroke="#C84B31"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <motion.g
                  animate={{ rotate: gearStats.angle }}
                  transition={{ duration: 0.28, ease: BASE_EASE }}
                  style={{ transformOrigin: "110px 112px" }}
                >
                  <line
                    x1="110"
                    y1="112"
                    x2="110"
                    y2="34"
                    stroke="#FAF8F3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </motion.g>
                <circle cx="110" cy="112" r="7" fill="#C84B31" />
              </svg>
              <div className="font-mono text-xs text-white tabular-nums -mt-1">
                {gearStats.rpm} RPM · {gearStats.speed}
              </div>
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
                      : "bg-[#1A1D22] text-[#A3A8B2] border-white/12 hover:text-white")
                  }
                >
                  {g === "R" ? "R" : `G${g}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Filmstrip of All Software & World Cards */}
        <div
          ref={railRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 no-scrollbar"
        >
          {allEntries.map((entry) => (
            <button
              key={entry.title}
              type="button"
              onClick={() => onInspectEntry(entry)}
              className="snap-start shrink-0 w-[272px] sm:w-[310px] text-left rounded-2xl border border-black/12 bg-[#FAF8F3] p-5 hover:border-[#161615] transition-[border-color] duration-150 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-3">
                  <span className="text-[#C84B31] truncate">{entry.group}</span>
                  <span className="text-[#76726A] shrink-0">{entry.status}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#161615] flex items-center justify-between gap-2">
                  <span className="truncate">{entry.title}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#76726A] group-hover:text-[#161615] shrink-0" />
                </h3>
                <p className="text-sm text-[#4D4B46] mt-2 line-clamp-3 leading-relaxed">
                  {entry.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-black/8 font-mono text-[11px] text-[#76726A] truncate">
                {entry.stack}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
