import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import {
  GraduationCap,
  ArrowUpRight,
  X,
  Terminal,
  Copy,
  Check,
  MapPin,
  Shuffle,
  Users,
  RefreshCw
} from "lucide-react";
import initialData from "./data.json";
import ContourFieldCanvas from "./components/ContourFieldCanvas";
import RiceConfiguratorSection from "./components/RiceConfiguratorSection";
import BentoBuildsStrip from "./components/BentoBuildsStrip";
import CadDraftingTable from "./components/CadDraftingTable";
import ListenedSongsSection from "./components/ListenedSongsSection";
import CohortSubpage from "./components/CohortSubpage";
import RyokuTerminalModal from "./components/RyokuTerminalModal";
import MobileCommandDock from "./components/MobileCommandDock";
import ContactModal from "./components/ContactModal";
import AntigravityBadge from "./components/AntigravityBadge";

gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

const BASE_EASE = [0.22, 1, 0.36, 1];
const KANJI_MARK = ["力", "美", "静", "虚"];
const FLIP_ROLES = [
  "Vibecoder",
  "Anime & LN Reader",
  "Linux Ricer",
  "Sim Driver"
];
const FIELD_SEEDS = [2210, 404, 1337, 9090];

function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

/**
 * GSAP ScrollTrigger word-highlight philosophy band with live progress readout.
 */
function PhilosophySection({ words, seed }) {
  const sectionRef = useRef(null);
  const [pct, setPct] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { reduceMotion: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { reduceMotion } = context.conditions;
          const wordEls = gsap.utils.toArray(".philosophy-word");
          if (!wordEls.length) return;

          if (reduceMotion) {
            gsap.set(wordEls, { opacity: 1, y: 0 });
            setPct(100);
            return;
          }

          gsap.fromTo(
            wordEls,
            { opacity: 0.24, y: 4 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.05,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 82%",
                end: "bottom 48%",
                scrub: 0.45,
                onUpdate: (self) => setPct(Math.round(self.progress * 100))
              }
            }
          );
        }
      );
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [words] }
  );

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      aria-label="Engineering Philosophy"
      className="py-16 sm:py-28 px-4 sm:px-6 border-b border-black/10 bg-[#F4F1EA]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-start">
        <div className="lg:col-span-3 font-mono text-xs text-[#76726A] space-y-2 lg:pt-2">
          <div className="text-[#C84B31] font-medium">04 · Philosophy</div>
          <div className="h-px w-10 bg-black/15" />
          <div className="tabular-nums">Contour seed #{seed}</div>
          <div className="tabular-nums">Readout {pct}%</div>
        </div>

        <div className="lg:col-span-9">
          <h2 className="max-w-[780px] text-2xl sm:text-5xl font-medium tracking-tight leading-snug sm:leading-[1.16] text-[#161615]">
            {words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="philosophy-word inline-block mr-2.5 sm:mr-3 will-change-transform"
              >
                {word}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  );
}

function PortfolioExperience() {
  const lenis = useLenis();
  const appScopeRef = useRef(null);
  const progressBarRef = useRef(null);
  const cohortNavBtnRef = useRef(null);

  const [time, setTime] = useState("");
  const [roleIdx, setRoleIdx] = useState(0);
  const [inspectedEntry, setInspectedEntry] = useState(null);
  const [seedIdx, setSeedIdx] = useState(0);

  const [contactOpen, setContactOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cohortOpen, setCohortOpen] = useState(false);
  const [cohortOriginRect, setCohortOriginRect] = useState(null);
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  const profile = initialData;
  const currentSeed = FIELD_SEEDS[seedIdx % FIELD_SEEDS.length];

  const linuxModule = useMemo(
    () => profile.modules.find((m) => m.id === "linux") || profile.modules[0],
    [profile.modules]
  );
  const appsModule = useMemo(
    () => profile.modules.find((m) => m.id === "apps") || profile.modules[1],
    [profile.modules]
  );
  const cadModule = useMemo(
    () => profile.modules.find((m) => m.id === "cad") || profile.modules[2],
    [profile.modules]
  );
  const mediaModule = useMemo(
    () => profile.modules.find((m) => m.id === "media") || profile.modules[3],
    [profile.modules]
  );

  const openCohort = (event) => {
    const rect = event?.currentTarget?.getBoundingClientRect?.() || null;
    setCohortOriginRect(
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height
          }
        : null
    );
    setCohortOpen(true);
  };

  const cycleSeed = () => {
    const nextIdx = (seedIdx + 1) % FIELD_SEEDS.length;
    setSeedIdx(nextIdx);
    return FIELD_SEEDS[nextIdx];
  };

  const cycleRole = () => {
    const nextIdx = (roleIdx + 1) % FLIP_ROLES.length;
    setRoleIdx(nextIdx);
    return FLIP_ROLES[nextIdx];
  };

  useEffect(() => {
    if (!lenis) return;
    if (contactOpen || inspectedEntry || terminalOpen || mobileMenuOpen || cohortOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, contactOpen, inspectedEntry, terminalOpen, mobileMenuOpen, cohortOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setTerminalOpen(false);
        setContactOpen(false);
        setInspectedEntry(null);
        setMobileMenuOpen(false);
        setCohortOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { reduceMotion: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { reduceMotion } = context.conditions;

          ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
              if (progressBarRef.current) {
                gsap.set(progressBarRef.current, { scaleX: self.progress });
              }
            }
          });

          if (!reduceMotion) {
            const heroTl = gsap.timeline({
              defaults: { ease: "expo.out" }
            });

            heroTl
              .from(".hero-nav", {
                y: -24,
                autoAlpha: 0,
                duration: 0.55,
                clearProps: "transform"
              })
              .from(
                ".hero-eyebrow",
                {
                  y: 18,
                  autoAlpha: 0,
                  duration: 0.5,
                  clearProps: "transform"
                },
                0.08
              )
              .from(
                ".hero-word",
                {
                  yPercent: 115,
                  autoAlpha: 0,
                  duration: 0.72,
                  stagger: 0.055,
                  clearProps: "transform"
                },
                0.14
              )
              .from(
                ".hero-cta",
                {
                  y: 22,
                  scale: 0.96,
                  autoAlpha: 0,
                  duration: 0.56,
                  stagger: 0.08,
                  clearProps: "transform"
                },
                0.32
              )
              .fromTo(
                ".hero-plate",
                {
                  clipPath: "inset(100% 0% 0% 0% round 16px)",
                  y: 24,
                  autoAlpha: 0
                },
                {
                  clipPath: "inset(0% 0% 0% 0% round 16px)",
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.85,
                  clearProps: "clipPath,transform"
                },
                0.34
              )
              .from(
                ".hero-spec-cell",
                {
                  y: 14,
                  autoAlpha: 0,
                  duration: 0.45,
                  stagger: 0.07,
                  clearProps: "transform"
                },
                0.56
              );

            // Choreographed scroll-triggered entrance for every downstream section
            const sectionIds = [
              "#hyprland",
              "#builds",
              "#cad-lab",
              "#architects",
              "#music",
              "#site-footer"
            ];
            sectionIds.forEach((sel) => {
              const sec = appScopeRef.current?.querySelector(sel);
              if (!sec) return;
              const children = sec.querySelectorAll(".max-w-6xl > *");
              if (!children.length) return;
              gsap.from(children, {
                y: 36,
                autoAlpha: 0,
                duration: 0.68,
                stagger: 0.1,
                ease: "expo.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: sec,
                  start: "top 86%",
                  once: true,
                  fastScrollEnd: true
                }
              });
            });
          }
        }
      );
      return () => mm.revert();
    },
    { scope: appScopeRef }
  );

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const smoothScrollTo = (target) => {
    if (lenis) {
      lenis.scrollTo(target, { offset: -64, duration: 0.95 });
    } else if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div ref={appScopeRef} className="min-h-screen bg-[#F4F1EA] text-[#161615] font-sans relative">
      {/* Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full bg-[#C84B31] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#161615] focus:text-[#FAF8F3] focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Fixed Opaque Header */}
      <header className="hero-nav fixed top-0 left-0 right-0 z-40 h-16 bg-[#F4F1EA]/95 backdrop-blur-sm border-b border-black/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => smoothScrollTo(0)}
            className="min-h-[40px] flex items-center gap-2.5 text-left cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="4"
                stroke="#161615"
                strokeWidth="1.75"
              />
              <circle cx="12" cy="12" r="3" fill="#C84B31" />
            </svg>
            <span className="font-semibold text-base tracking-tight text-[#161615]">
              {profile.name}
            </span>
            <span className="hidden sm:inline font-mono text-xs text-[#76726A]">
              {profile.handle}
            </span>
          </button>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-4 text-sm text-[#4D4B46]">
            <button
              type="button"
              onClick={() => smoothScrollTo("#hyprland")}
              className="py-1.5 hover:text-[#161615] transition-[color] duration-150 cursor-pointer"
            >
              Linux
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#builds")}
              className="py-1.5 hover:text-[#161615] transition-[color] duration-150 cursor-pointer"
            >
              Builds
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#cad-lab")}
              className="py-1.5 hover:text-[#161615] transition-[color] duration-150 cursor-pointer"
            >
              CAD Lab
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#music")}
              className="py-1.5 hover:text-[#161615] transition-[color] duration-150 cursor-pointer"
            >
              Songs
            </button>
            <button
              ref={cohortNavBtnRef}
              type="button"
              onClick={openCohort}
              className={
                "px-2.5 py-1.5 rounded-lg transition-[color,background-color] duration-150 cursor-pointer inline-flex items-center gap-1.5 " +
                (cohortOpen
                  ? "bg-[#161615] text-[#FAF8F3]"
                  : "bg-[#ECE7DD] text-[#161615] hover:bg-[#E2DCD0]")
              }
            >
              <Users className="w-3.5 h-3.5 text-[#C84B31]" />
              <span>The Cohort</span>
              <span className="font-mono text-[11px] text-[#76726A] tabular-nums">
                {profile.cohort?.length || 0}
              </span>
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo("#architects")}
              className="py-1.5 hover:text-[#161615] transition-[color] duration-150 cursor-pointer"
            >
              The Architects
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              title="Open Ryoku Fish Terminal (Cmd/Ctrl+K)"
              className="min-h-[40px] px-3 rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] font-mono text-xs text-[#161615] flex items-center gap-1.5 transition-[border-color] duration-150 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-[#C84B31]" />
              <span>TTY</span>
              <span className="hidden lg:inline text-[#76726A]">⌘K</span>
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="hidden sm:inline-flex min-h-[40px] px-4 rounded-lg bg-[#C84B31] hover:bg-[#B23F27] text-[#FAF8F3] text-sm font-medium items-center transition-[background-color] duration-150 cursor-pointer"
            >
              Contact me
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* ==========================================
            1. FULL-WIDTH MONOLITH HERO + WIDE TOPOGRAPHIC HORIZON
           ========================================== */}
        <section className="min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-10 sm:pb-14 px-4 sm:px-6 border-b border-black/10">
          <div className="max-w-6xl mx-auto w-full">
            {/* Top Editorial Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-7 sm:mb-9">
              <div className="lg:col-span-8">
                <div className="hero-eyebrow inline-flex flex-wrap items-center gap-2 font-mono text-xs text-[#4D4B46] mb-3.5">
                  <span className="w-2 h-2 rounded-full bg-[#C84B31]" />
                  <span>{profile.grade}</span>
                  <span className="text-[#76726A]">•</span>
                  <span>{profile.school}</span>
                </div>

                <h1 className="text-[2.45rem] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight leading-[1.06] text-[#161615]">
                  {[
                    `${profile.name}.`,
                    "Vibecoder,",
                    "anime",
                    "watcher,",
                    "Linux",
                    "ricer."
                  ].map((word, idx) => (
                    <span
                      key={`${word}-${idx}`}
                      className="inline-block overflow-hidden align-bottom mr-2.5 sm:mr-3.5"
                    >
                      <span className="hero-word inline-block will-change-transform">
                        {word}
                      </span>
                    </span>
                  ))}
                </h1>
                <p className="hero-cta mt-3.5 text-base text-[#4D4B46] max-w-2xl leading-relaxed">
                  Class XI student in {profile.location} — bouncing between Arch &amp; Hyprland dotfiles, light novels, desktop apps, and late-night sim drives.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3 hero-cta">
                <div className="flex items-center gap-2.5 w-full sm:w-auto lg:w-full">
                  <button
                    type="button"
                    onClick={() => smoothScrollTo("#hyprland")}
                    className="flex-1 min-h-[46px] px-5 rounded-lg bg-[#C84B31] hover:bg-[#B23F27] text-[#FAF8F3] text-sm font-medium transition-[background-color] duration-150 cursor-pointer"
                  >
                    Explore work
                  </button>
                  <button
                    type="button"
                    onClick={openCohort}
                    className="flex-1 min-h-[46px] px-4 rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] text-[#161615] text-sm font-medium inline-flex items-center justify-center gap-2 transition-[border-color] duration-150 cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#C84B31]" />
                    <span>The Cohort</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Wide Algorithmic Contour Horizon + 3-Col Live Spec Strip */}
            <div className="hero-plate rounded-2xl border border-black/15 bg-[#FAF8F3] overflow-hidden">
              <div className="h-[200px] sm:h-[265px] border-b border-black/10">
                <ContourFieldCanvas seed={currentSeed} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10">
                <div className="hero-spec-cell p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[#76726A]">
                      Active vibe
                    </div>
                    <button
                      type="button"
                      onClick={cycleRole}
                      className="mt-1 font-medium text-sm text-[#161615] inline-flex items-center gap-1.5 cursor-pointer hover:text-[#C84B31] transition-[color] duration-150"
                    >
                      <span>{FLIP_ROLES[roleIdx]}</span>
                      <RefreshCw className="w-3.5 h-3.5 text-[#C84B31]" />
                    </button>
                  </div>
                  <span className="font-mono text-xs text-[#4D4B46] tabular-nums">
                    IST {time || "--:--"}
                  </span>
                </div>

                <div className="hero-spec-cell p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[#76726A]">
                      Topographic seed
                    </div>
                    <div className="mt-1 font-mono text-sm font-medium text-[#161615] tabular-nums">
                      Seed #{currentSeed} · {KANJI_MARK.join(" ")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={cycleSeed}
                    className="min-h-[38px] px-3 rounded-lg border border-black/12 bg-[#ECE7DD] hover:border-[#161615] font-mono text-xs text-[#161615] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3 text-[#C84B31]" />
                    <span>Cycle</span>
                  </button>
                </div>

                <div className="hero-spec-cell p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[#76726A]">
                      Direct message
                    </div>
                    <div className="mt-1 text-sm font-medium text-[#161615]">
                      {profile.location}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContactOpen(true)}
                    className="min-h-[38px] px-3.5 rounded-lg bg-[#161615] hover:bg-[#2C2C2A] text-[#FAF8F3] text-xs font-medium cursor-pointer"
                  >
                    Contact me
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            2. ARCH LINUX & HYPRLAND DOTFILE ARCHITECT
           ========================================== */}
        <RiceConfiguratorSection
          linuxModule={linuxModule}
          time={time}
          onInspectEntry={setInspectedEntry}
          onOpenTerminal={() => setTerminalOpen(true)}
        />

        {/* ==========================================
            3. BENTO BUILDS + SCROLLABLE FILMSTRIP
           ========================================== */}
        <BentoBuildsStrip
          appsModule={appsModule}
          mediaModule={mediaModule}
          onInspectEntry={setInspectedEntry}
        />

        {/* ==========================================
            4. CAD DRAFTING TABLE
           ========================================== */}
        <CadDraftingTable
          cadModule={cadModule}
          onInspectEntry={setInspectedEntry}
        />

        {/* ==========================================
            5. PHILOSOPHY STATEMENT
           ========================================== */}
        <PhilosophySection words={profile.taglineWords} seed={currentSeed} />

        {/* ==========================================
            6. THE ARCHITECTS & COHORT BAND (2-COL LEDGER)
           ========================================== */}
        <section
          id="architects"
          className="py-16 sm:py-24 px-4 sm:px-6 border-b border-black/10 bg-[#F4F1EA]"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="font-mono text-xs text-[#C84B31] mb-2">
                  05 · Mentors &amp; Cohort
                </div>
                <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-[#161615]">
                  The Architects and Class XI
                </h2>
              </div>
              <p className="text-sm text-[#4D4B46] max-w-md">
                Teachers guiding Class XI at {profile.school}, alongside the expanding student roster.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {profile.architects.map((mentor) => (
                <article
                  key={mentor.id}
                  className="rounded-2xl border border-black/12 bg-[#FAF8F3] p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs text-[#76726A] mb-3">
                      <span className="tabular-nums">
                        {mentor.id} • {mentor.year || "2026"}
                      </span>
                      <GraduationCap className="w-4 h-4 text-[#C84B31]" />
                    </div>
                    <div className="font-mono text-xs text-[#C84B31] mb-1">
                      {mentor.role}
                    </div>
                    <h3 className="text-2xl font-semibold text-[#161615] mb-1">
                      {mentor.name}
                    </h3>
                    <div className="text-xs font-mono text-[#76726A] mb-3">
                      {mentor.subject}
                    </div>
                  </div>
                  <p className="text-sm text-[#4D4B46] leading-relaxed">
                    {mentor.note}
                  </p>
                </article>
              ))}
            </div>

            {/* Full-Width Cohort Expansion Strip */}
            <div className="rounded-2xl border border-black/15 bg-[#ECE7DD] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="font-mono text-xs text-[#C84B31] mb-1 tabular-nums">
                  Class XI Roster · {profile.cohort?.length || 0} student slots
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#161615]">
                  Open The Cohort subpage
                </h3>
                <p className="text-sm text-[#4D4B46] mt-1 max-w-xl">
                  Expands full-screen to browse classmates by stream, roll number, or search.
                </p>
              </div>
              <button
                type="button"
                onClick={openCohort}
                className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#161615] hover:bg-[#2C2C2A] text-[#FAF8F3] text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-[background-color] duration-150 cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#E06D53]" />
                <span>Expand The Cohort</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* ==========================================
            7. LISTENED SONGS & AUDIO ROOM
           ========================================== */}
        <ListenedSongsSection />
      </main>

      {/* ==========================================
          7. EDITORIAL FOOTER + MADE WITH ANTIGRAVITY BADGE
         ========================================== */}
      <footer id="site-footer" className="pt-16 pb-28 md:py-20 px-4 sm:px-6 bg-[#ECE7DD]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs text-[#C84B31] mb-2">
                07 · Direct &amp; external
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#161615]">
                Start a conversation
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 font-mono text-xs text-[#4D4B46]">
                <MapPin className="w-3.5 h-3.5 text-[#C84B31]" />
                {profile.location}
              </span>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="min-h-[42px] px-4 rounded-lg bg-[#C84B31] hover:bg-[#B23F27] text-[#FAF8F3] text-xs font-medium cursor-pointer"
              >
                Contact me
              </button>
            </div>
          </div>

          {/* 3 Social Cards (GitHub, Instagram, Discord) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {profile.socials.map((s) => {
              const isDiscord = s.platform.toLowerCase() === "discord";
              return (
                <div
                  key={s.platform}
                  className="rounded-2xl border border-black/12 bg-[#FAF8F3] p-5 sm:p-6 hover:border-[#161615] transition-[border-color] duration-150 flex flex-col justify-between"
                >
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block group"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#76726A] mb-4">
                      <span>{s.tag || "Uplink"}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#76726A] group-hover:text-[#161615] transition-[color] duration-150" />
                    </div>
                    <div className="text-lg font-semibold text-[#161615]">
                      {s.platform}
                    </div>
                    <div className="text-xs font-mono text-[#4D4B46] mt-1">
                      {s.handle}
                    </div>
                  </a>

                  {isDiscord && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(s.handle);
                        setCopiedDiscord(true);
                        setTimeout(() => setCopiedDiscord(false), 1800);
                      }}
                      className="mt-4 min-h-[44px] px-3 py-2 rounded-lg border border-black/12 bg-[#ECE7DD] hover:border-[#161615] font-mono text-xs text-[#161615] flex items-center justify-center gap-1.5 cursor-pointer transition-[border-color] duration-150"
                    >
                      {copiedDiscord ? (
                        <Check className="w-3.5 h-3.5 text-[#C84B31]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedDiscord ? "Copied handle" : "Copy handle"}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 pt-8 border-t border-black/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="font-mono text-xs text-[#4D4B46] space-y-1">
              <div>
                Built by {profile.name} ({profile.handle}) • {profile.school}
              </div>
              <div className="text-[#76726A] tabular-nums">
                Seed #{currentSeed} • 2026
              </div>
            </div>

            {/* Bottom-Right "Made with Antigravity" Logo Badge */}
            <div className="self-end sm:self-auto">
              <AntigravityBadge onOpenTerminal={() => setTerminalOpen(true)} />
            </div>
          </div>
        </div>
      </footer>

      {/* Spec Sheet Modal */}
      <AnimatePresence>
        {inspectedEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: BASE_EASE }}
            onClick={() => setInspectedEntry(null)}
            className="fixed inset-0 z-50 bg-[#161615]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-6"
          >
            <motion.div
              data-lenis-prevent
              initial={{ scale: 0.96, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 16, opacity: 0 }}
              transition={{ duration: 0.24, ease: BASE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl border border-black/15 bg-[#FAF8F3] text-[#161615] p-5 sm:p-8 relative"
            >
              <button
                type="button"
                onClick={() => setInspectedEntry(null)}
                aria-label="Close specification sheet"
                className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-lg border border-black/15 bg-[#ECE7DD] text-[#4D4B46] hover:text-[#161615] hover:border-[#161615] transition-[color,border-color] duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="font-mono text-xs text-[#C84B31] mb-2 pr-12">
                {inspectedEntry.channel} · {inspectedEntry.status}
              </div>
              <h3 className="text-xl sm:text-3xl font-semibold text-[#161615] pr-10">
                {inspectedEntry.title}
              </h3>
              <div className="font-mono text-xs text-[#76726A] mt-2">
                {inspectedEntry.stack}
              </div>
              <p className="text-sm text-[#4D4B46] leading-relaxed mt-4">
                {inspectedEntry.summary}
              </p>

              {Array.isArray(inspectedEntry.specs) &&
                inspectedEntry.specs.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-black/10 space-y-2">
                    <div className="font-mono text-xs text-[#161615] font-medium mb-2">
                      Architecture specs
                    </div>
                    {inspectedEntry.specs.map((spec) => (
                      <div
                        key={spec}
                        className="flex items-center gap-2.5 rounded-lg border border-black/10 bg-[#ECE7DD] px-3.5 py-2.5 text-xs text-[#4D4B46] font-mono"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31] shrink-0" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>
                )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact Form Modal */}
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        profile={profile}
      />

      {/* Mobile Bottom Dock & Drawer */}
      <MobileCommandDock
        menuOpen={mobileMenuOpen}
        onToggleMenu={() => setMobileMenuOpen((v) => !v)}
        onCloseMenu={() => setMobileMenuOpen(false)}
        onScrollTo={smoothScrollTo}
        onOpenCohort={() => openCohort()}
        onOpenTerminal={() => setTerminalOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        currentSeed={currentSeed}
        onCycleSeed={cycleSeed}
        time={time}
      />

      {/* Expanding Class XI Cohort Subpage */}
      <CohortSubpage
        open={cohortOpen}
        originRect={cohortOriginRect}
        fallbackTriggerRef={cohortNavBtnRef}
        onClose={() => setCohortOpen(false)}
        profile={profile}
        students={profile.cohort || []}
      />

      {/* Interactive Ryoku Fish TTY */}
      <RyokuTerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        profile={profile}
        activeModule={linuxModule}
        currentSeed={currentSeed}
        seeds={FIELD_SEEDS}
        time={time}
        onScrollTo={smoothScrollTo}
        onCycleSeed={cycleSeed}
        onSetSeedIdx={setSeedIdx}
        onCycleRole={cycleRole}
        onOpenCohort={() => openCohort()}
        onOpenContact={() => setContactOpen(true)}
      />
    </div>
  );
}

export default function App() {
  const lenisRef = useRef(null);

  useEffect(() => {
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.085,
        syncTouch: false,
        anchors: { offset: -64 }
      }}
    >
      <ScrollTriggerSync />
      <PortfolioExperience />
    </ReactLenis>
  );
}
