import React, { useState } from "react";
import { motion } from "framer-motion";
import { Terminal, ArrowUpRight, LayoutGrid, Columns2, Maximize2 } from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

const LAYOUT_MODES = [
  { id: "bsp", label: "BSP Split", icon: LayoutGrid },
  { id: "master", label: "Master-Stack", icon: Columns2 },
  { id: "monocle", label: "Monocle", icon: Maximize2 }
];

/**
 * Full-width interactive Wayland desktop simulator with live tiling layout switching
 * (BSP, Master-Stack, Monocle) and inline window focus for Linux modules.
 */
export default function HyprlandSimulator({
  linuxModule,
  time,
  onInspectEntry,
  onOpenTerminal
}) {
  const [layoutMode, setLayoutMode] = useState("bsp");
  const [focusedIdx, setFocusedIdx] = useState(0);

  const entries = linuxModule?.entries || [];
  const activeEntry = entries[focusedIdx] || entries[0];

  const getWindowClasses = (idx) => {
    if (layoutMode === "monocle") {
      return idx === focusedIdx ? "col-span-12 row-span-2" : "hidden";
    }
    if (layoutMode === "master") {
      if (idx === 0) return "col-span-12 lg:col-span-7 lg:row-span-2";
      return "col-span-12 sm:col-span-6 lg:col-span-5 lg:row-span-1";
    }
    // BSP Split
    if (idx === 0) return "col-span-12 lg:col-span-6 lg:row-span-2";
    if (idx === 1) return "col-span-12 sm:col-span-6 lg:col-span-6 lg:row-span-1";
    return "col-span-12 sm:col-span-6 lg:col-span-6 lg:row-span-1";
  };

  return (
    <section
      id="hyprland"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#111317] text-[#EDEDED] border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs text-[#E06D53] mb-2">
              01 · Wayland environment
            </div>
            <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-white">
              Hyprland desktop simulator
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {LAYOUT_MODES.map((mode) => {
              const Icon = mode.icon;
              const active = layoutMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setLayoutMode(mode.id)}
                  className={
                    "min-h-[40px] px-3 py-1.5 rounded-lg border font-mono text-xs flex items-center gap-1.5 cursor-pointer transition-[color,background-color,border-color] duration-150 " +
                    (active
                      ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3] font-medium"
                      : "bg-[#191C22] text-[#A3A8B2] border-white/12 hover:text-white")
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Miniature Wayland Compositor Frame */}
        <div className="rounded-2xl border border-white/15 bg-[#0B0D10] overflow-hidden">
          {/* Quickshell Top Bar */}
          <div className="px-4 py-2.5 border-b border-white/10 bg-[#15181E] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C84B31]" />
              <span className="text-white font-medium">Quickshell</span>
              <span className="text-[#76726A]">•</span>
              <div className="flex items-center gap-1">
                {entries.map((entry, idx) => (
                  <button
                    key={entry.title}
                    type="button"
                    onClick={() => setFocusedIdx(idx)}
                    className={
                      "px-2 py-0.5 rounded text-[11px] tabular-nums cursor-pointer transition-[color,background-color] duration-150 " +
                      (focusedIdx === idx
                        ? "bg-[#C84B31] text-[#FAF8F3]"
                        : "bg-[#1F232B] text-[#A3A8B2] hover:text-white")
                    }
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[#A3A8B2] tabular-nums hidden sm:inline">
                IST {time || "--:--"}
              </span>
              <button
                type="button"
                onClick={onOpenTerminal}
                className="min-h-[32px] px-2.5 rounded-md border border-white/15 bg-[#111317] hover:border-white/35 text-white text-[11px] flex items-center gap-1.5 cursor-pointer"
              >
                <Terminal className="w-3 h-3 text-[#E06D53]" />
                <span>Fish TTY</span>
              </button>
            </div>
          </div>

          {/* Tiling Windows Canvas */}
          <div className="p-3 sm:p-4 grid grid-cols-12 gap-3 min-h-[360px]">
            {entries.map((entry, idx) => {
              const isFocused = focusedIdx === idx;
              return (
                <motion.div
                  key={entry.title}
                  layout
                  transition={{ duration: 0.24, ease: BASE_EASE }}
                  onClick={() => setFocusedIdx(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFocusedIdx(idx);
                    }
                  }}
                  className={
                    `${getWindowClasses(idx)} rounded-xl border p-4 sm:p-5 flex flex-col justify-between cursor-pointer transition-[background-color,border-color] duration-150 ` +
                    (isFocused
                      ? "bg-[#181B22] border-[#E06D53]/70"
                      : "bg-[#12151A] border-white/10 hover:border-white/25")
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-3">
                      <span className="text-[#E06D53]">{entry.stack}</span>
                      <span className="text-[#76726A] tabular-nums">
                        WIN 0{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      {entry.title}
                    </h3>
                    <p className="text-sm text-[#A3A8B2] mt-2 leading-relaxed">
                      {entry.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#76726A]">
                      {entry.status}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectEntry({ ...entry, channel: linuxModule.label });
                      }}
                      className="min-h-[36px] px-3 rounded-lg border border-white/12 bg-[#1F232B] hover:border-white/35 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Specs</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Focused Window Footer Strip */}
          {activeEntry && (
            <div className="px-4 py-3 border-t border-white/10 bg-[#15181E] flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#A3A8B2]">
              <span>
                Focused: <strong className="text-white font-medium">{activeEntry.title}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {activeEntry.specs?.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded bg-[#0B0D10] border border-white/10 text-[11px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
