import React, { useState, useMemo, useRef, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  ArrowLeft,
  Search,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];
const STREAMS = ["All", "CS & EG", "Science", "Core"];

/**
 * Full-viewport iOS-style expanding subpage showcasing Class XI cohort student slots.
 * Enlarges from the clicked trigger rect on open and collapses back into it on close.
 */
export default function CohortSubpage({
  open,
  originRect,
  fallbackTriggerRef,
  onClose,
  profile,
  students = []
}) {
  const [rendered, setRendered] = useState(open);
  const backdropRef = useRef(null);
  const surfaceRef = useRef(null);
  const innerRef = useRef(null);
  const tlRef = useRef(null);

  const [query, setQuery] = useState("");
  const [stream, setStream] = useState("All");
  const [selectedRoll, setSelectedRoll] = useState(null);

  if (open && !rendered) {
    setRendered(true);
  }

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesStream = stream === "All" || s.stream === stream;
      if (!matchesStream) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.roll.toLowerCase().includes(q) ||
        (s.handle || "").toLowerCase().includes(q) ||
        (s.stream || "").toLowerCase().includes(q)
      );
    });
  }, [students, query, stream]);

  const selectedIndex = useMemo(() => {
    if (!selectedRoll) return -1;
    return filteredStudents.findIndex((s) => s.roll === selectedRoll);
  }, [filteredStudents, selectedRoll]);

  const activeStudent =
    selectedIndex >= 0 ? filteredStudents[selectedIndex] : null;

  useLayoutEffect(() => {
    if (!rendered) return undefined;
    const backdrop = backdropRef.current;
    const surface = surfaceRef.current;
    const inner = innerRef.current;
    if (!backdrop || !surface || !inner) return undefined;

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const getOriginGeometry = () => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);

      let box = originRect;
      if (!box || box.width <= 0 || box.height <= 0) {
        const fallbackRect = fallbackTriggerRef?.current?.getBoundingClientRect?.();
        if (fallbackRect && fallbackRect.width > 0 && fallbackRect.height > 0) {
          box = {
            left: fallbackRect.left,
            top: fallbackRect.top,
            width: fallbackRect.width,
            height: fallbackRect.height
          };
        } else {
          box = {
            left: vw / 2 - 56,
            top: vw < 768 ? vh - 68 : 20,
            width: 112,
            height: 36
          };
        }
      }

      const top = Math.max(0, Math.round(box.top));
      const right = Math.max(0, Math.round(vw - (box.left + box.width)));
      const bottom = Math.max(0, Math.round(vh - (box.top + box.height)));
      const left = Math.max(0, Math.round(box.left));
      const cx = Math.round(box.left + box.width / 2);
      const cy = Math.round(box.top + box.height / 2);

      return {
        clip: `inset(${top}px ${right}px ${bottom}px ${left}px round 14px)`,
        origin: `${cx}px ${cy}px`
      };
    };

    tlRef.current?.kill();

    if (reduceMotion) {
      if (open) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(surface, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 });
        gsap.set(inner, { opacity: 1, scale: 1 });
        return undefined;
      }
      const rafId = requestAnimationFrame(() => setRendered(false));
      return () => cancelAnimationFrame(rafId);
    }

    const { clip, origin } = getOriginGeometry();
    const cards = surface.querySelectorAll(".cohort-card");

    if (open) {
      gsap.set(backdrop, { opacity: 0 });
      gsap.set(surface, {
        clipPath: clip,
        opacity: 1,
        willChange: "clip-path, opacity"
      });
      gsap.set(inner, {
        opacity: 0,
        scale: 0.9,
        transformOrigin: origin,
        willChange: "transform, opacity"
      });

      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.to(backdrop, { opacity: 1, duration: 0.28, ease: "power2.out" }, 0)
        .to(
          surface,
          {
            clipPath: "inset(0px 0px 0px 0px round 0px)",
            duration: 0.48,
            ease: "expo.out",
            clearProps: "willChange"
          },
          0
        )
        .to(
          inner,
          {
            opacity: 1,
            scale: 1,
            duration: 0.44,
            ease: "expo.out",
            clearProps: "transform,willChange"
          },
          0.05
        );

      if (cards.length) {
        tl.fromTo(
          cards,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.02,
            ease: "power3.out",
            clearProps: "transform"
          },
          0.16
        );
      }
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          setSelectedRoll(null);
          setRendered(false);
        }
      });
      tlRef.current = tl;

      tl.to(
        inner,
        {
          opacity: 0,
          scale: 0.88,
          transformOrigin: origin,
          duration: 0.26,
          ease: "power3.inOut"
        },
        0
      )
        .to(
          surface,
          {
            clipPath: clip,
            duration: 0.42,
            ease: "expo.inOut"
          },
          0
        )
        .to(
          backdrop,
          {
            opacity: 0,
            duration: 0.34,
            ease: "power2.in"
          },
          0.08
        );
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [open, rendered, originRect, fallbackTriggerRef]);

  if (!rendered) return null;

  const stepStudent = (delta) => {
    if (!filteredStudents.length || selectedIndex < 0) return;
    const nextIdx =
      (selectedIndex + delta + filteredStudents.length) % filteredStudents.length;
    setSelectedRoll(filteredStudents[nextIdx].roll);
  };

  return (
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="The Cohort Subpage"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#161615]/55"
      />

      <div
        ref={surfaceRef}
        className="relative w-full h-full bg-[#F4F1EA] text-[#161615] overflow-y-auto overscroll-contain border border-black/15"
      >
        <div ref={innerRef} className="min-h-full">
          {/* Top Subpage Bar */}
          <header className="sticky top-0 z-20 border-b border-black/10 bg-[#F4F1EA]/95 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] text-sm font-medium text-[#161615] flex items-center gap-2 transition-[border-color] duration-150 cursor-pointer shrink-0 active:scale-[0.98]"
                >
                  <ArrowLeft className="w-4 h-4 text-[#4D4B46]" />
                  <span>Back</span>
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#161615] truncate">
                      The Cohort
                    </span>
                    <span className="hidden sm:inline font-mono text-xs text-[#76726A] tabular-nums">
                      {filteredStudents.length} / {students.length}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[#76726A] truncate">
                    {profile.grade} • {profile.school}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden md:inline-flex items-center px-2 py-1 rounded border border-black/12 bg-[#FAF8F3] font-mono text-xs text-[#76726A]">
                  Esc
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close The Cohort subpage"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-black/15 bg-[#FAF8F3] text-[#4D4B46] hover:text-[#161615] hover:border-[#161615] transition-[color,border-color] duration-150 cursor-pointer active:scale-[0.98]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#C84B31] mb-2">
                  <Users className="w-4 h-4" />
                  <span>Class XI roster</span>
                </div>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#161615]">
                  Classmates and peers
                </h2>
                <p className="text-sm text-[#4D4B46] mt-2 max-w-xl leading-relaxed">
                  Select any student card to enlarge their record. Names and streams are stored in{" "}
                  <code className="font-mono text-xs text-[#161615] px-1.5 py-0.5 rounded bg-[#ECE7DD] border border-black/10">
                    src/data.json
                  </code>
                  .
                </p>
              </div>

              <div className="font-mono text-xs text-[#4D4B46] tabular-nums px-3 py-2 rounded-lg border border-black/10 bg-[#ECE7DD] self-start md:self-auto">
                Batch {profile.architects?.[0]?.year || "2026"} • {students.length} slots
              </div>
            </div>

            {/* Search & Stream Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[#76726A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, roll, or stream"
                  aria-label="Search cohort students"
                  className="w-full min-h-[44px] pl-10 pr-9 rounded-lg border border-black/15 bg-[#FAF8F3] text-sm text-[#161615] placeholder:text-[#76726A] focus:outline-none focus:border-[#C84B31] transition-[border-color] duration-150"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded text-[#76726A] hover:text-[#161615] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {STREAMS.map((item) => {
                  const active = stream === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStream(item)}
                      className={
                        "min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-medium shrink-0 transition-[color,background-color,border-color] duration-150 cursor-pointer active:scale-[0.98] " +
                        (active
                          ? "bg-[#161615] text-[#FAF8F3] border-[#161615]"
                          : "bg-[#FAF8F3] text-[#4D4B46] border-black/12 hover:text-[#161615] hover:border-black/30")
                      }
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Enlarged Student Spotlight Panel */}
            <AnimatePresence mode="wait">
              {activeStudent && (
                <motion.div
                  key={activeStudent.roll}
                  initial={{ opacity: 0, scale: 0.94, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  transition={{ duration: 0.26, ease: BASE_EASE }}
                  className="mb-8 rounded-2xl border border-black/20 bg-[#FAF8F3] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs text-[#C84B31] tabular-nums mb-2">
                        <span>Roll {activeStudent.roll}</span>
                        <span className="text-[#76726A]">•</span>
                        <span className="text-[#4D4B46]">{activeStudent.stream}</span>
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#161615]">
                        {activeStudent.name}
                      </h3>
                      <div className="font-mono text-xs text-[#76726A] mt-1">
                        {activeStudent.handle} • {profile.school}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepStudent(-1)}
                        aria-label="Previous student"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-black/15 bg-[#ECE7DD] text-[#161615] hover:border-[#161615] cursor-pointer active:scale-[0.97]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepStudent(1)}
                        aria-label="Next student"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-black/15 bg-[#ECE7DD] text-[#161615] hover:border-[#161615] cursor-pointer active:scale-[0.97]"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRoll(null)}
                        aria-label="Collapse student spotlight"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-black/15 bg-[#ECE7DD] text-[#4D4B46] hover:text-[#161615] hover:border-[#161615] cursor-pointer active:scale-[0.97]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 pt-5 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-sm text-[#4D4B46] leading-relaxed">
                      {activeStudent.note}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#76726A] shrink-0">
                      <GraduationCap className="w-4 h-4 text-[#C84B31]" />
                      <span>{profile.grade}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Student Roster Grid */}
            {filteredStudents.length === 0 ? (
              <div className="rounded-2xl border border-black/10 bg-[#FAF8F3] p-8 text-center">
                <div className="text-sm font-medium text-[#161615]">
                  No matching student slots
                </div>
                <p className="text-xs text-[#76726A] mt-1">
                  Try clearing the search filter or switching stream tabs.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {filteredStudents.map((student) => {
                  const isSelected = selectedRoll === student.roll;
                  return (
                    <motion.button
                      key={student.roll}
                      type="button"
                      onClick={() =>
                        setSelectedRoll(isSelected ? null : student.roll)
                      }
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.14, ease: BASE_EASE }}
                      className={
                        "cohort-card text-left rounded-xl border p-4 sm:p-5 transition-[background-color,border-color] duration-150 cursor-pointer flex flex-col justify-between min-h-[124px] " +
                        (isSelected
                          ? "bg-[#FAF8F3] border-[#161615]"
                          : "bg-[#ECE7DD]/70 border-black/10 hover:border-black/25 hover:bg-[#FAF8F3]")
                      }
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs mb-3">
                        <span className="text-[#76726A] tabular-nums">
                          Roll {student.roll}
                        </span>
                        <span
                          className={
                            "px-2 py-0.5 rounded-md border text-[11px] " +
                            (isSelected
                              ? "border-[#C84B31]/40 bg-[#C84B31]/10 text-[#C84B31]"
                              : "border-black/10 bg-[#FAF8F3] text-[#4D4B46]")
                          }
                        >
                          {student.stream}
                        </span>
                      </div>

                      <div>
                        <div className="text-lg font-semibold text-[#161615] truncate">
                          {student.name}
                        </div>
                        <div className="font-mono text-xs text-[#76726A] truncate mt-0.5">
                          {student.handle}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
