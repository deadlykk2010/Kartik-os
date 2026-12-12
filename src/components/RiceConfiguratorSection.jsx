import React, { useState } from "react";
import { Terminal, Copy, Check, ArrowUpRight, SlidersHorizontal } from "lucide-react";

const GAP_OPTIONS = [0, 6, 14];
const RADIUS_OPTIONS = [0, 8, 14];
const HUD_MODES = ["top", "floating", "hidden"];

/**
 * Interactive Arch Linux & Hyprland Dotfile Configurator.
 * Lets visitors tweak live Hyprland gaps, corner rounding, and Quickshell HUD
 * placement while inspecting generated config and layer architecture.
 */
export default function RiceConfiguratorSection({
  linuxModule,
  time,
  onInspectEntry,
  onOpenTerminal
}) {
  const entries = linuxModule?.entries || [];
  const [activeLayerIdx, setActiveLayerIdx] = useState(1);
  const [gapsIn, setGapsIn] = useState(6);
  const [rounding, setRounding] = useState(8);
  const [hudMode, setHudMode] = useState("floating");
  const [copiedConf, setCopiedConf] = useState(false);

  const activeEntry = entries[activeLayerIdx] || entries[0];

  const generatedConfig =
    activeLayerIdx === 0
      ? `# /etc/fstab & kernel sysctl (CachyOS / Ryoku)\nLABEL=RYOKU  /  btrfs  compress=zstd:1,noatime  0 0\nkernel.sched_autogroup_enabled = 1\n# Status: ${activeEntry?.status || "DAILY DRIVER"}`
      : activeLayerIdx === 2
      ? `# ~/.config/fish/config.fish\nset -gx EDITOR nvim\nfunction fish_prompt\n  printf '%s@ryoku %s ~> ' (whoami) (prompt_pwd)\nend`
      : `# ~/.config/hypr/hyprland.conf\ngeneral {\n  gaps_in = ${gapsIn}\n  gaps_out = ${gapsIn * 2}\n  border_size = 1\n  layout = dwindle\n}\ndecoration { rounding = ${rounding} }\n# Quickshell HUD: ${hudMode}`;

  const copyConfig = () => {
    navigator.clipboard.writeText(generatedConfig);
    setCopiedConf(true);
    setTimeout(() => setCopiedConf(false), 1800);
  };

  return (
    <section
      id="hyprland"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#111317] text-[#EDEDED] border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs text-[#E06D53] mb-2">
              01 · Linux &amp; Ricing
            </div>
            <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-white">
              Dotfile &amp; compositor architect
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenTerminal}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-white/15 bg-[#191C22] hover:border-white/35 font-mono text-xs text-white inline-flex items-center gap-2 self-start md:self-auto cursor-pointer transition-[border-color] duration-150"
          >
            <Terminal className="w-3.5 h-3.5 text-[#E06D53]" />
            <span>Open Fish TTY</span>
          </button>
        </div>

        {/* Horizontal Layer Selector Pipeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {entries.map((entry, idx) => {
            const isSelected = activeLayerIdx === idx;
            return (
              <button
                key={entry.title}
                type="button"
                onClick={() => setActiveLayerIdx(idx)}
                className={
                  "rounded-xl border p-4 text-left cursor-pointer transition-[background-color,border-color] duration-150 flex flex-col justify-between " +
                  (isSelected
                    ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3]"
                    : "bg-[#181B22] text-[#EDEDED] border-white/10 hover:border-white/25")
                }
              >
                <div className="flex items-center justify-between font-mono text-[11px] mb-2">
                  <span className={isSelected ? "text-[#C84B31] font-medium" : "text-[#E06D53]"}>
                    Layer 0{idx + 1}
                  </span>
                  <span className={isSelected ? "text-[#76726A]" : "text-[#A3A8B2]"}>
                    {entry.status}
                  </span>
                </div>
                <div className="font-semibold text-base">{entry.title}</div>
                <div className={"font-mono text-xs mt-1 " + (isSelected ? "text-[#4D4B46]" : "text-[#A3A8B2]")}>
                  {entry.stack}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Configurator + Live Proportional Schematic */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 Cols: Live Rice Tuners & Generated Config */}
          <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#171A21] p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between font-mono text-xs text-[#A3A8B2]">
                <span className="inline-flex items-center gap-1.5 text-white">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#E06D53]" />
                  <span>Rice parameters</span>
                </span>
                <span className="tabular-nums">1920×1080</span>
              </div>

              {/* Gaps Switcher */}
              <div>
                <div className="font-mono text-[11px] text-[#A3A8B2] mb-1.5">
                  Window gaps
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {GAP_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGapsIn(g)}
                      className={
                        "min-h-[38px] rounded-lg border font-mono text-xs tabular-nums cursor-pointer transition-[color,background-color] duration-150 " +
                        (gapsIn === g
                          ? "bg-[#C84B31] text-[#FAF8F3] border-[#C84B31]"
                          : "bg-[#111317] text-[#A3A8B2] border-white/10 hover:text-white")
                      }
                    >
                      {g}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Rounding Switcher */}
              <div>
                <div className="font-mono text-[11px] text-[#A3A8B2] mb-1.5">
                  Corner rounding
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {RADIUS_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRounding(r)}
                      className={
                        "min-h-[38px] rounded-lg border font-mono text-xs tabular-nums cursor-pointer transition-[color,background-color] duration-150 " +
                        (rounding === r
                          ? "bg-[#C84B31] text-[#FAF8F3] border-[#C84B31]"
                          : "bg-[#111317] text-[#A3A8B2] border-white/10 hover:text-white")
                      }
                    >
                      {r}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Quickshell HUD Placement */}
              <div>
                <div className="font-mono text-[11px] text-[#A3A8B2] mb-1.5">
                  Quickshell HUD
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {HUD_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setHudMode(mode)}
                      className={
                        "min-h-[38px] rounded-lg border font-mono text-xs capitalize cursor-pointer transition-[color,background-color] duration-150 " +
                        (hudMode === mode
                          ? "bg-[#FAF8F3] text-[#161615] border-[#FAF8F3] font-medium"
                          : "bg-[#111317] text-[#A3A8B2] border-white/10 hover:text-white")
                      }
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generated Config Block */}
            <div className="rounded-xl border border-white/10 bg-[#0C0E12] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[11px] text-[#A3A8B2]">
                  Live snippet
                </span>
                <button
                  type="button"
                  onClick={copyConfig}
                  className="min-h-[32px] px-2.5 rounded border border-white/12 bg-[#171A21] hover:border-white/30 font-mono text-[11px] text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedConf ? (
                    <Check className="w-3 h-3 text-[#E06D53]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedConf ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <pre className="font-mono text-[11px] text-[#D8DCE3] overflow-x-auto leading-relaxed whitespace-pre">
                {generatedConfig}
              </pre>
            </div>
          </div>

          {/* Right 7 Cols: Live Morphing Display Geometry Preview + Active Layer Details */}
          <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#171A21] p-5 flex flex-col justify-between gap-5">
            {/* Scaled Wayland Display Preview */}
            <div
              className="rounded-xl border border-white/15 bg-[#0A0C0F] relative overflow-hidden flex flex-col justify-between min-h-[250px] sm:min-h-[290px]"
              style={{ padding: `${gapsIn}px` }}
            >
              {/* Quickshell Top / Floating Bar */}
              {hudMode !== "hidden" && (
                <div
                  className={
                    "flex items-center justify-between px-3 py-1.5 font-mono text-[11px] border border-white/15 bg-[#151820] text-[#EDEDED] " +
                    (hudMode === "floating" ? "mb-2" : "mb-2")
                  }
                  style={{
                    borderRadius: hudMode === "floating" ? `${rounding}px` : "0px"
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#C84B31]" />
                    <span>ryoku · arch</span>
                  </div>
                  <span className="text-[#A3A8B2] tabular-nums">
                    IST {time || "--:--"}
                  </span>
                </div>
              )}

              {/* Live Geometric Tiled Surfaces */}
              <div
                className="flex-1 grid grid-cols-12"
                style={{ gap: `${Math.max(4, gapsIn)}px` }}
              >
                <div
                  className="col-span-7 border border-white/15 bg-[#13161D] p-3.5 flex flex-col justify-between"
                  style={{ borderRadius: `${rounding}px` }}
                >
                  <div className="font-mono text-[11px] text-[#E06D53]">
                    kitty · fish
                  </div>
                  <div className="font-mono text-xs text-[#A3A8B2] space-y-1 my-2">
                    <div>~&gt; fastfetch --ryoku</div>
                    <div className="text-white">OS: CachyOS / Arch x86_64</div>
                    <div>WM: Hyprland (Wayland)</div>
                  </div>
                  <div className="font-mono text-[10px] text-[#76726A] tabular-nums">
                    gap={gapsIn}px · r={rounding}px
                  </div>
                </div>

                <div
                  className="col-span-5 flex flex-col"
                  style={{ gap: `${Math.max(4, gapsIn)}px` }}
                >
                  <div
                    className="flex-1 border border-white/15 bg-[#13161D] p-3 flex flex-col justify-between"
                    style={{ borderRadius: `${rounding}px` }}
                  >
                    <span className="font-mono text-[11px] text-white">
                      quickshell
                    </span>
                    <span className="font-mono text-[10px] text-[#A3A8B2]">
                      hud: {hudMode}
                    </span>
                  </div>
                  <div
                    className="flex-1 border border-[#E06D53]/40 bg-[#1B1718] p-3 flex flex-col justify-between"
                    style={{ borderRadius: `${rounding}px` }}
                  >
                    <span className="font-mono text-[11px] text-[#E06D53]">
                      btrfs root
                    </span>
                    <span className="font-mono text-[10px] text-[#A3A8B2]">
                      zstd active
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Layer Summary + Spec Sheet Trigger */}
            {activeEntry && (
              <div className="rounded-xl border border-white/10 bg-[#111317] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs text-[#E06D53]">
                    {activeEntry.title}
                  </div>
                  <p className="text-sm text-[#A3A8B2] mt-1 leading-relaxed">
                    {activeEntry.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onInspectEntry({ ...activeEntry, channel: linuxModule.label })
                  }
                  className="min-h-[42px] px-4 rounded-lg border border-white/15 bg-[#191C22] hover:border-white/35 text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <span>Full specs</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
