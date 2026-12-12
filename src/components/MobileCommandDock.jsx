import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Layers,
  Terminal,
  Send,
  Shuffle,
  GraduationCap,
  Users,
  Cpu,
  Box,
  Disc3,
  ChevronRight
} from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

const SECTION_LINKS = [
  {
    id: "hyprland",
    target: "#hyprland",
    code: "01",
    label: "Linux & Ricing",
    sub: "Dotfile & compositor architect",
    icon: Terminal
  },
  {
    id: "builds",
    target: "#builds",
    code: "02",
    label: "Apps & Worlds",
    sub: "vibe-music, epub_reader, My Summer Car",
    icon: Cpu
  },
  {
    id: "cad-lab",
    target: "#cad-lab",
    code: "03",
    label: "CAD Drafting Table",
    sub: "Autodesk Fusion & First Angle EG",
    icon: Box
  },
  {
    id: "music",
    target: "#music",
    code: "04",
    label: "Listened Songs",
    sub: "Audio deck & music/ folder",
    icon: Disc3
  }
];

/**
 * Mobile-only bottom thumb dock + full-screen drafting navigation sheet.
 */
export default function MobileCommandDock({
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onScrollTo,
  onOpenCohort,
  onOpenTerminal,
  onOpenContact,
  currentSeed,
  onCycleSeed,
  time
}) {
  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: BASE_EASE }}
            className="md:hidden fixed inset-0 z-50 bg-[#F4F1EA]/98 backdrop-blur-md flex flex-col justify-between overflow-y-auto overscroll-contain px-4 pt-5 pb-28 text-[#161615]"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-black/10">
                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#C84B31]" />
                  <span className="text-[#161615] font-semibold">Ryoku Studio</span>
                  <span className="text-[#76726A] tabular-nums">IST {time || "--:--"}</span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMenu}
                  aria-label="Close mobile navigation"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-black/15 bg-[#FAF8F3] text-[#161615] active:scale-[0.98] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#76726A]">
                  Contour field seed
                </span>
                <button
                  type="button"
                  onClick={onCycleSeed}
                  className="min-h-[44px] px-3.5 rounded-xl border border-black/15 bg-[#FAF8F3] font-mono text-xs text-[#161615] flex items-center gap-1.5 active:scale-[0.98] cursor-pointer tabular-nums"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#C84B31]" />
                  <span>#{currentSeed}</span>
                </button>
              </div>

              <div className="mt-6">
                <div className="font-mono text-xs text-[#76726A] mb-2.5">
                  Sections
                </div>
                <div className="space-y-2.5">
                  {SECTION_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onCloseMenu();
                          onScrollTo(item.target);
                        }}
                        className="w-full min-h-[56px] rounded-xl border border-black/10 bg-[#ECE7DD]/70 hover:bg-[#FAF8F3] px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.985] transition-[background-color,transform] duration-150 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="w-4 h-4 shrink-0 text-[#C84B31]" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-[#76726A] tabular-nums">
                                {item.code}
                              </span>
                              <span className="font-semibold text-sm text-[#161615] truncate">
                                {item.label}
                              </span>
                            </div>
                            <div className="font-mono text-[11px] text-[#4D4B46] truncate mt-0.5">
                              {item.sub}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#76726A] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onCloseMenu();
                    onOpenCohort();
                  }}
                  className="min-h-[48px] rounded-xl border border-black/15 bg-[#FAF8F3] px-4 py-3 text-left flex items-center gap-2.5 text-sm font-medium text-[#161615] active:scale-[0.98] transition-[border-color,transform] duration-150 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#C84B31] shrink-0" />
                  <span>The Cohort</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCloseMenu();
                    onScrollTo("#architects");
                  }}
                  className="min-h-[48px] rounded-xl border border-black/15 bg-[#FAF8F3] px-4 py-3 text-left flex items-center gap-2.5 text-sm font-medium text-[#161615] active:scale-[0.98] transition-[border-color,transform] duration-150 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[#C84B31] shrink-0" />
                  <span>The Architects</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safe-Area Mobile Bottom Command Dock */}
      <nav
        aria-label="Mobile Quick Dock"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-black/15 bg-[#FAF8F3]/95 backdrop-blur-md p-1.5 grid grid-cols-4 gap-1.5 shadow-lg">
          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            className={
              "min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 font-mono text-[10px] transition-[color,background-color,transform] duration-150 cursor-pointer active:scale-[0.97] " +
              (menuOpen
                ? "bg-[#ECE7DD] text-[#161615]"
                : "text-[#4D4B46] hover:text-[#161615]")
            }
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMenu();
              onScrollTo("#hyprland");
            }}
            className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 font-mono text-[10px] text-[#4D4B46] hover:text-[#161615] transition-[color,transform] duration-150 cursor-pointer active:scale-[0.97]"
          >
            <Layers className="w-4 h-4" />
            <span>Hyprland</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMenu();
              onOpenTerminal();
            }}
            className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 font-mono text-[10px] text-[#161615] bg-[#ECE7DD] border border-black/10 transition-[background-color,transform] duration-150 cursor-pointer active:scale-[0.97]"
          >
            <Terminal className="w-4 h-4 text-[#C84B31]" />
            <span>TTY</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMenu();
              onOpenContact();
            }}
            className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 font-mono text-[10px] font-semibold bg-[#C84B31] text-[#FAF8F3] transition-[background-color,transform] duration-150 cursor-pointer active:scale-[0.97]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Contact</span>
          </button>
        </div>
      </nav>
    </>
  );
}
