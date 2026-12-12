import React from "react";

/**
 * Custom geometric Antigravity emblem + "Made with Antigravity" credit badge
 * anchored at the bottom-right of the footer.
 */
export default function AntigravityBadge({ onOpenTerminal }) {
  return (
    <button
      type="button"
      onClick={onOpenTerminal}
      title="Made with Antigravity · Open Ryoku Fish TTY"
      className="group inline-flex items-center gap-2.5 min-h-[42px] px-3.5 py-2 rounded-lg border border-black/15 bg-[#FAF8F3] hover:border-[#161615] transition-[border-color,background-color] duration-150 cursor-pointer"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M12 3L4.5 19.5L12 15.25L19.5 19.5L12 3Z"
          stroke="#161615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="10.5" r="2" fill="#C84B31" />
      </svg>
      <span className="font-mono text-xs text-[#4D4B46] group-hover:text-[#161615] transition-[color] duration-150">
        Made with <strong className="font-semibold text-[#161615]">Antigravity</strong>
      </span>
    </button>
  );
}
