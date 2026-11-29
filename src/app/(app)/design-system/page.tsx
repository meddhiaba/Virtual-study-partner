"use client";

import { useState } from "react";
import { Sparkles, Timer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  VspCampusHeroArtwork,
  VspCompanionAvatar,
  VspStickerBadge,
  type CompanionMood,
} from "@/components/shared/vsp-visual-world";

export default function DesignSystemGalleryPage() {
  const [mood, setMood] = useState<CompanionMood>("idle");

  const tokens = [
    { name: "Electric Violet", hex: "#7955FF", fg: "#FFFFFF" },
    { name: "Hot Coral", hex: "#FF587C", fg: "#FFFFFF" },
    { name: "Acid Lime", hex: "#D8FA55", fg: "#201934" },
    { name: "Aqua Discovery", hex: "#24D8D1", fg: "#201934" },
    { name: "Warm Sun", hex: "#FFC65A", fg: "#201934" },
    { name: "Sky Blue", hex: "#74A9FF", fg: "#201934" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <VspStickerBadge tone="lime">VSP Alive • Section 8 Gallery</VspStickerBadge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            VSP 4.0 Design System &amp; Component Gallery
          </h1>
          <p className="text-sm text-muted-foreground">
            Gen Z × Gen Y tokens, Space Grotesk + Plus Jakarta Sans typography, custom AI companion states, and Calm Mode support.
          </p>
        </div>
        <VspCampusHeroArtwork />
      </div>

      {/* Color Tokens */}
      <section className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="text-lg font-semibold">Brand &amp; Module Accents</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tokens.map((t) => (
            <div
              key={t.name}
              className="rounded-xl p-4 text-xs font-semibold shadow-xs"
              style={{ backgroundColor: t.hex, color: t.fg }}
            >
              <div>{t.name}</div>
              <div className="font-mono opacity-85 mt-1">{t.hex}</div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Companion States */}
      <section className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="text-lg font-semibold">AI Companion (&ldquo;Lumi&rdquo;) States</h2>
        <div className="flex flex-wrap items-center gap-4">
          <VspCompanionAvatar mood={mood} size={64} />
          <div className="flex flex-wrap gap-2">
            {(["idle", "thinking", "celebrating", "focus"] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={mood === m ? "default" : "outline"}
                onClick={() => setMood(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Controls, Forms, Stickers & Timer Preview */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Buttons, Inputs &amp; Toasts</h2>
          <div className="flex flex-wrap gap-2">
            <Button className="vsp-gradient-violet-coral border-0">
              <Sparkles className="h-4 w-4 mr-1" /> Primary Gradient
            </Button>
            <Button variant="outline" onClick={() => toast.success("You made progress!")}>
              Trigger Toast
            </Button>
          </div>
          <Input placeholder="What are we learning today?" />
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Focus Timer &amp; Empty State</h2>
          <div className="flex items-center gap-3 rounded-xl border p-3">
            <Timer className="h-6 w-6 text-primary" />
            <span className="font-mono text-2xl font-bold">25:00</span>
            <VspStickerBadge tone="sun">Focus Ring</VspStickerBadge>
          </div>
          <p className="text-xs text-muted-foreground">
            Empty states invite action without fake KPIs; Calm Mode in /settings suppresses decorative artwork.
          </p>
        </div>
      </section>
    </div>
  );
}
