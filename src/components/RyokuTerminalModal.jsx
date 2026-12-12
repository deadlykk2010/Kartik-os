import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, X, CornerDownLeft, Sparkles } from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

const QUICK_COMMANDS = [
  "neofetch",
  "ls modules",
  "open music",
  "open cohort",
  "open linux",
  "open apps",
  "open cad",
  "seed",
  "role",
  "help",
  "clear"
];

/**
 * Interactive Fish-shell inspired command launcher modal for desktop (Cmd/Ctrl+K)
 * and mobile quick-tap command chips.
 */
export default function RyokuTerminalModal({
  open,
  onClose,
  profile,
  activeModule,
  currentSeed,
  seeds,
  time,
  onScrollTo,
  onCycleSeed,
  onSetSeedIdx,
  onCycleRole,
  onOpenCohort,
  onOpenContact
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [histCursor, setHistCursor] = useState(-1);
  const [lines, setLines] = useState(() => [
    {
      id: "boot-1",
      type: "system",
      text: "Ryoku Arch Fish TTY1 — type 'help' or tap a command chip below"
    },
    {
      id: "boot-2",
      type: "accent",
      text: `Online • IST ${time || "--:--"} • Contour seed #${currentSeed}`
    }
  ]);

  const inputRef = useRef(null);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const id = setTimeout(() => {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (!isTouch) inputRef.current?.focus();
    }, 120);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const appendLines = (newEntries) => {
    setLines((prev) => [
      ...prev.slice(-60),
      ...newEntries.map((entry, idx) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${idx}`,
        ...entry
      }))
    ]);
  };

  const runCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev.slice(0, 24)]);
    setHistCursor(-1);
    setInput("");

    const parts = cmd.toLowerCase().split(/\s+/);
    const base = parts[0];
    const arg = parts[1];

    const echoed = { type: "cmd", text: `kartik@ryoku ~> ${cmd}` };

    if (base === "clear" || base === "cls") {
      setLines([
        {
          id: `clr-${Date.now()}`,
          type: "system",
          text: "TTY buffer cleared. Type 'help' for commands."
        }
      ]);
      return;
    }

    if (base === "help" || base === "?") {
      appendLines([
        echoed,
        { type: "info", text: "Available Fish TTY commands:" },
        { type: "muted", text: "  neofetch            Show Ryoku system spec" },
        { type: "muted", text: "  ls [modules]        List workbench channels" },
        { type: "muted", text: "  open <target>       Jump to cohort | music | linux | apps | cad | architects | contact" },
        { type: "muted", text: "  seed [num]          Cycle or set contour seed (2210, 404, 1337, 9090)" },
        { type: "muted", text: "  role                Cycle hero role stamp" },
        { type: "muted", text: "  whoami              Print identity and mentors" },
        { type: "muted", text: "  clear               Clear terminal output" }
      ]);
      return;
    }

    if (base === "neofetch") {
      appendLines([
        echoed,
        { type: "accent", text: "        /\\         kartik@ryoku-arch" },
        { type: "info", text:   "       /  \\        -----------------" },
        { type: "info", text:   "      /\\   \\       OS: Ryoku / CachyOS Arch Linux" },
        { type: "info", text:   "     /  \\   \\      WM: Hyprland Wayland + Quickshell" },
        { type: "info", text:   "    /    \\   \\     Shell: Fish TTY" },
        { type: "info", text:   `   /______\\___\\    Channel: ${activeModule.code} (${activeModule.label})` },
        { type: "muted", text:  `   Contour seed: #${currentSeed} • IST ${time || "--:--"}` }
      ]);
      return;
    }

    if (base === "whoami") {
      appendLines([
        echoed,
        { type: "info", text: `${profile.name} (${profile.handle}) — ${profile.grade}` },
        { type: "muted", text: `${profile.school} • ${profile.location}` },
        {
          type: "muted",
          text: `Mentors: ${profile.architects.map((a) => a.name).join(", ")}`
        }
      ]);
      return;
    }

    if (base === "ls") {
      appendLines([
        echoed,
        ...profile.modules.map((m) => ({
          type: m.id === activeModule.id ? "accent" : "info",
          text: `  ${m.code}  ${m.id.padEnd(8, " ")}  ${m.label} (${m.entries.length} entries)`
        })),
        { type: "muted", text: "  COHORT cohort      Class XI Roster Subpage" },
        { type: "muted", text: "  ARCH   architects  Teachers & Mentors" }
      ]);
      return;
    }

    if (base === "open" || base === "cd" || base === "goto") {
      const mod = profile.modules.find((m) => m.id === arg);
      if (mod) {
        const anchorMap = {
          linux: "#hyprland",
          apps: "#builds",
          cad: "#cad-lab",
          media: "#builds"
        };
        appendLines([
          echoed,
          { type: "accent", text: `Jumping to ${mod.label}...` }
        ]);
        onClose();
        onScrollTo(anchorMap[mod.id] || "#hyprland");
        return;
      }
      if (arg === "music" || arg === "songs") {
        appendLines([echoed, { type: "accent", text: "Jumping to Listened Songs..." }]);
        onClose();
        onScrollTo("#music");
        return;
      }
      if (arg === "cohort" || arg === "class" || arg === "roster") {
        appendLines([echoed, { type: "accent", text: "Opening The Cohort subpage..." }]);
        onClose();
        onOpenCohort();
        return;
      }
      if (arg === "architects" || arg === "arch") {
        appendLines([echoed, { type: "accent", text: "Jumping to The Architects..." }]);
        onClose();
        onScrollTo("#architects");
        return;
      }
      if (arg === "contact" || arg === "uplink") {
        appendLines([echoed, { type: "accent", text: "Opening Contact..." }]);
        onClose();
        onOpenContact();
        return;
      }
      appendLines([
        echoed,
        {
          type: "error",
          text: `Unknown target '${arg || ""}'. Try: cohort, linux, apps, cad, media, architects, contact`
        }
      ]);
      return;
    }

    if (base === "seed") {
      if (arg) {
        const parsed = Number(arg);
        const foundIdx = seeds.indexOf(parsed);
        if (foundIdx >= 0) {
          onSetSeedIdx(foundIdx);
          appendLines([
            echoed,
            { type: "accent", text: `Contour field re-seeded to #${parsed}` }
          ]);
          return;
        }
        appendLines([
          echoed,
          { type: "error", text: `Available seeds: ${seeds.join(", ")}` }
        ]);
        return;
      }
      const nextSeed = onCycleSeed();
      appendLines([
        echoed,
        { type: "accent", text: `Contour field cycled -> Seed #${nextSeed}` }
      ]);
      return;
    }

    if (base === "role") {
      const nextRole = onCycleRole();
      appendLines([echoed, { type: "accent", text: `Active role -> ${nextRole}` }]);
      return;
    }

    appendLines([
      echoed,
      { type: "error", text: `fish: Unknown command '${base}'. Type 'help' or tap a chip.` }
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(histCursor + 1, history.length - 1);
      setHistCursor(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histCursor <= 0) {
        setHistCursor(-1);
        setInput("");
      } else {
        const next = histCursor - 1;
        setHistCursor(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: BASE_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#161615]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-6"
        >
          <motion.div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Ryoku Command Terminal"
            initial={{ scale: 0.96, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 20, opacity: 0 }}
            transition={{ duration: 0.24, ease: BASE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#131518] overflow-hidden shadow-2xl flex flex-col max-h-[86dvh]"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#1A1D22]">
              <div className="flex items-center gap-2.5 font-mono text-xs">
                <Terminal className="w-4 h-4 text-[#E06D53]" />
                <span className="text-white font-semibold">Ryoku Fish TTY1</span>
                <span className="hidden sm:inline text-[#A3A8B2] tabular-nums">
                  • Seed #{currentSeed}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-white/15 bg-[#131518] text-[#A3A8B2] hover:text-white hover:border-white/30 transition-[color,border-color] duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto overscroll-contain font-mono text-xs space-y-1.5 min-h-[200px] sm:min-h-[250px] flex-1 bg-[#131518]">
              {lines.map((line) => {
                const colorClass =
                  line.type === "cmd"
                    ? "text-white font-semibold pt-1"
                    : line.type === "accent"
                    ? "text-[#E06D53]"
                    : line.type === "error"
                    ? "text-rose-400"
                    : line.type === "muted" || line.type === "system"
                    ? "text-[#A3A8B2]"
                    : "text-[#EDEDED]";
                return (
                  <div
                    key={line.id}
                    className={`${colorClass} whitespace-pre-wrap break-words leading-relaxed`}
                  >
                    {line.text}
                  </div>
                );
              })}
              <div ref={scrollEndRef} />
            </div>

            <div className="px-3 py-2.5 border-t border-white/10 bg-[#181B20] flex items-center gap-2 overflow-x-auto no-scrollbar">
              <Sparkles className="w-3.5 h-3.5 text-[#E06D53] shrink-0 ml-1" />
              {QUICK_COMMANDS.map((qCmd) => (
                <button
                  key={qCmd}
                  type="button"
                  onClick={() => runCommand(qCmd)}
                  className="shrink-0 min-h-[36px] px-3 py-1.5 rounded-lg border border-white/12 bg-[#131518] hover:border-white/35 active:scale-[0.98] text-[11px] font-mono text-[#EDEDED] transition-[border-color,transform] duration-150 cursor-pointer"
                >
                  {qCmd}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#1A1D22]"
            >
              <span className="font-mono text-xs text-[#E06D53] shrink-0">~&gt;</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command (help, neofetch, open cohort)..."
                aria-label="Terminal command input"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-xs font-mono text-white placeholder:text-[#76726A] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Run command"
                className="min-h-[40px] px-3.5 rounded-lg bg-[#C84B31] text-[#FAF8F3] font-mono text-xs font-medium flex items-center gap-1.5 hover:bg-[#B23F27] active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer shrink-0"
              >
                <span>Run</span>
                <CornerDownLeft className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
