import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Check, Copy, Mail, ArrowUpRight } from "lucide-react";

const BASE_EASE = [0.22, 1, 0.36, 1];

/**
 * Interactive contact modal collecting visitor name, email, phone, and reason.
 * Posts to VITE_CONTACT_ENDPOINT / /api/contact when active, with an honest
 * pre-filled mailto: and copy-to-clipboard fallback when unconfigured.
 */
export default function ContactModal({ open, onClose, profile }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", text: "" });
  const [copiedPayload, setCopiedPayload] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const reasonRef = useRef(null);

  const buildMailto = () => {
    const subject = encodeURIComponent(`Message from ${name.trim()} (${email.trim()})`);
    const body = encodeURIComponent(
      [
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        `Phone: ${phone.trim() || "Not provided"}`,
        "",
        reason.trim()
      ].join("\n")
    );
    return `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!name.trim()) nextErrors.name = "Write your name so Kartik knows who wrote.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Write a valid email address with an @.";
    }
    if (!reason.trim() || reason.trim().length < 6) {
      nextErrors.reason = "Share a short note on why you want to connect.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.reason) reasonRef.current?.focus();
      return;
    }

    setStatus({ state: "sending", text: "Sending..." });

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT || "/api/contact";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          reason: reason.trim()
        })
      });

      if (res.ok) {
        setStatus({
          state: "sent",
          text: `Delivered. Your note from ${name.trim()} was sent to ${profile.name}.`
        });
        setName("");
        setEmail("");
        setPhone("");
        setReason("");
        return;
      }
    } catch {
      // Endpoint unreachable in static/local preview — fall through to mailto fallback
    }

    window.location.href = buildMailto();
    setStatus({
      state: "mailto",
      text: `Opened your email app to send to ${profile.email}. You can also copy your note below.`
    });
  };

  const copyFormatted = () => {
    const text = [
      `To: ${profile.email}`,
      `From: ${name.trim() || "Visitor"} (${email.trim() || "no-email"})`,
      `Phone: ${phone.trim() || "Not provided"}`,
      `Message: ${reason.trim()}`
    ].join("\n");
    navigator.clipboard.writeText(text);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 1800);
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
            aria-label={`Contact ${profile.name}`}
            initial={{ scale: 0.96, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 16, opacity: 0 }}
            transition={{ duration: 0.24, ease: BASE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-black/15 bg-[#FAF8F3] text-[#161615] p-5 sm:p-7 relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact dialog"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-lg border border-black/15 bg-[#ECE7DD] text-[#4D4B46] hover:text-[#161615] hover:border-[#161615] transition-[color,border-color] duration-150 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="font-mono text-xs text-[#C84B31] mb-1">
              Direct message
            </div>
            <h3 className="text-2xl font-semibold text-[#161615] pr-12">
              Reach out to {profile.name}
            </h3>
            <p className="text-sm text-[#4D4B46] mt-1 leading-relaxed">
              Leave your details and what you want to talk about.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#161615] mb-1.5"
                  >
                    Your name
                  </label>
                  <input
                    ref={nameRef}
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "err-name" : undefined}
                    placeholder="Alex"
                    className="w-full min-h-[48px] px-3.5 rounded-lg border border-black/15 bg-[#F4F1EA] text-base sm:text-sm text-[#161615] placeholder:text-[#76726A] focus:outline-none focus:border-[#C84B31]"
                  />
                  {errors.name && (
                    <p id="err-name" className="text-xs text-[#C84B31] mt-1">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-medium text-[#161615] mb-1.5"
                  >
                    Phone number <span className="text-[#76726A] font-normal">(optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full min-h-[48px] px-3.5 rounded-lg border border-black/15 bg-[#F4F1EA] text-base sm:text-sm text-[#161615] placeholder:text-[#76726A] focus:outline-none focus:border-[#C84B31]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-[#161615] mb-1.5"
                >
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "err-email" : undefined}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] px-3.5 rounded-lg border border-black/15 bg-[#F4F1EA] text-base sm:text-sm text-[#161615] placeholder:text-[#76726A] focus:outline-none focus:border-[#C84B31]"
                />
                {errors.email && (
                  <p id="err-email" className="text-xs text-[#C84B31] mt-1">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-reason"
                  className="block text-xs font-medium text-[#161615] mb-1.5"
                >
                  Why are you contacting?
                </label>
                <textarea
                  ref={reasonRef}
                  id="contact-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  aria-invalid={Boolean(errors.reason)}
                  aria-describedby={errors.reason ? "err-reason" : undefined}
                  placeholder="Collaboration, Linux dotfiles, CAD project, or saying hello"
                  className="w-full p-3.5 rounded-lg border border-black/15 bg-[#F4F1EA] text-base sm:text-sm text-[#161615] placeholder:text-[#76726A] focus:outline-none focus:border-[#C84B31] resize-none"
                />
                {errors.reason && (
                  <p id="err-reason" className="text-xs text-[#C84B31] mt-1">
                    {errors.reason}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={status.state === "sending"}
                  className="flex-1 min-h-[48px] px-4 rounded-lg bg-[#C84B31] hover:bg-[#B23F27] text-[#FAF8F3] font-medium text-sm flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{status.state === "sending" ? "Sending..." : "Send message"}</span>
                </button>
                <button
                  type="button"
                  onClick={copyFormatted}
                  className="min-h-[48px] px-4 rounded-lg border border-black/15 bg-[#ECE7DD] hover:border-[#161615] text-[#161615] font-mono text-xs flex items-center justify-center gap-1.5 transition-[border-color] duration-150 cursor-pointer"
                >
                  {copiedPayload ? (
                    <Check className="w-3.5 h-3.5 text-[#C84B31]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedPayload ? "Copied" : "Copy note"}</span>
                </button>
              </div>

              {status.text && (
                <p
                  role="status"
                  className={
                    "rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed " +
                    (status.state === "sent"
                      ? "border-emerald-700/30 bg-emerald-500/10 text-emerald-900"
                      : "border-black/12 bg-[#ECE7DD] text-[#4D4B46]")
                  }
                >
                  {status.text}
                </p>
              )}
            </form>

            {/* Direct Social Links (GitHub + Discord only) */}
            <div className="mt-5 pt-4 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="sm:col-span-2 flex items-center gap-2 font-mono text-xs text-[#76726A]">
                <Mail className="w-3.5 h-3.5 text-[#C84B31]" />
                <span>{profile.email}</span>
              </div>
              {profile.socials.map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-black/12 bg-[#ECE7DD] hover:border-[#161615] transition-[border-color] duration-150"
                >
                  <span className="font-mono text-xs text-[#4D4B46]">
                    {s.platform}
                  </span>
                  <span className="text-xs font-semibold text-[#161615] flex items-center gap-1">
                    {s.handle}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
