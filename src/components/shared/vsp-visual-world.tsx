"use client";

import type { ReactNode } from "react";

export type CompanionMood = "idle" | "thinking" | "celebrating" | "focus";

/**
 * Original VSP AI Companion ("Lumi") with context-sensitive expressions.
 * Designed as an original geometric orb sticker without copying external mascots.
 */
export function VspCompanionAvatar({
  mood = "idle",
  size = 44,
}: {
  mood?: CompanionMood;
  size?: number;
}) {
  const ringColor =
    mood === "celebrating"
      ? "#D8FA55"
      : mood === "focus"
        ? "#FFC65A"
        : mood === "thinking"
          ? "#24D8D1"
          : "#FF587C";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label={`VSP companion (${mood})`}
      className="shrink-0"
    >
      <defs>
        <linearGradient id="vspOrbGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7955FF" />
          <stop offset="100%" stopColor="#FF587C" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#vspOrbGrad)" />
      <circle cx="32" cy="32" r="29.5" stroke={ringColor} strokeWidth="2.5" strokeDasharray="6 4" />
      {mood === "thinking" ? (
        <>
          <circle cx="22" cy="31" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="31" r="3" fill="#D8FA55" />
          <circle cx="42" cy="31" r="3" fill="#FFFFFF" />
        </>
      ) : mood === "celebrating" ? (
        <>
          <path d="M19 29C21 25 25 25 27 29" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M37 29C39 25 43 25 45 29" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M23 39C27 45 37 45 41 39" stroke="#D8FA55" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === "focus" ? (
        <>
          <rect x="19" y="27" width="8" height="4" rx="2" fill="#FFFFFF" />
          <rect x="37" y="27" width="8" height="4" rx="2" fill="#FFFFFF" />
          <path d="M26 40H38" stroke="#FFC65A" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="23" cy="28" r="3.5" fill="#FFFFFF" />
          <circle cx="41" cy="28" r="3.5" fill="#FFFFFF" />
          <path d="M24 38C28 42 36 42 40 38" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function VspStickerBadge({
  children,
  tone = "lime",
}: {
  children: ReactNode;
  tone?: "lime" | "coral" | "aqua" | "sun";
}) {
  const toneClass =
    tone === "lime"
      ? "bg-[#D8FA55] text-[#201934]"
      : tone === "coral"
        ? "bg-[#FF587C] text-white"
        : tone === "aqua"
          ? "bg-[#24D8D1] text-[#201934]"
          : "bg-[#FFC65A] text-[#201934]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-tight shadow-xs ${toneClass}`}
    >
      {children}
    </span>
  );
}

/**
 * Original geometric campus sticker cluster for hero and studio banners.
 */
export function VspCampusHeroArtwork() {
  return (
    <svg
      viewBox="0 0 220 120"
      fill="none"
      aria-hidden="true"
      className="vsp-decorative h-24 w-44 shrink-0"
    >
      <rect x="12" y="18" width="76" height="76" rx="22" fill="#7955FF" opacity="0.18" />
      <rect x="26" y="10" width="64" height="64" rx="18" fill="#7955FF" />
      <path d="M44 42L54 52L74 32" stroke="#D8FA55" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="136" cy="56" r="34" fill="#24D8D1" />
      <circle cx="136" cy="56" r="18" fill="#17132B" />
      <circle cx="136" cy="56" r="7" fill="#FFC65A" />
      <rect x="158" y="14" width="46" height="46" rx="14" transform="rotate(14 158 14)" fill="#FF587C" />
      <path d="M174 34L184 44M184 34L174 44" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
