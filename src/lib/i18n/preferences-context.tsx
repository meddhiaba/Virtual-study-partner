"use client";

import { useEffect, useState } from "react";
import { Globe, Wifi } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  LOCALE_MESSAGES,
  getLocaleDirection,
  getTutorStyleConfig,
  type SupportedLocale,
  type TutorStyle,
} from "@/lib/i18n/messages";

const PREFS_KEY = "vsp_v4_inclusive_prefs_v1";

interface InclusivePrefs {
  locale: SupportedLocale;
  tutorStyle: TutorStyle;
  lowBandwidth: boolean;
  calmMode: boolean;
}

const DEFAULT_PREFS: InclusivePrefs = {
  locale: "en",
  tutorStyle: "standard",
  lowBandwidth: false,
  calmMode: false,
};

export function InclusivePreferencesPanel() {
  const [prefs, setPrefs] = useState<InclusivePrefs>(() => {
    if (typeof window === "undefined") return DEFAULT_PREFS;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw ? (JSON.parse(raw) as InclusivePrefs) : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("dir", getLocaleDirection(prefs.locale));
    root.setAttribute("lang", prefs.locale);
    root.setAttribute("data-low-bandwidth", String(prefs.lowBandwidth));
    root.setAttribute("data-calm-mode", String(Boolean(prefs.calmMode)));
  }, [prefs]);

  function updatePrefs(next: InclusivePrefs) {
    setPrefs(next);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success(`Updated preferences (${next.locale.toUpperCase()}, ${getLocaleDirection(next.locale).toUpperCase()})`);
  }

  const msg = LOCALE_MESSAGES[prefs.locale];
  const tutorCfg = getTutorStyleConfig(prefs.locale, prefs.tutorStyle);

  return (
    <section
      dir={getLocaleDirection(prefs.locale)}
      className="rounded-xl border bg-card p-5 space-y-4"
    >
      <div className="flex items-center gap-2">
        <Globe className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">
          Language, RTL &amp; Low-Bandwidth Preferences (E26, E27)
        </h2>
      </div>

      <p className="text-xs text-muted-foreground">
        {msg.appName} — {msg.slogan}
      </p>

      <div className="flex flex-wrap gap-2">
        {(["en", "fr", "ar"] as const).map((loc) => (
          <Button
            key={loc}
            size="sm"
            variant={prefs.locale === loc ? "default" : "outline"}
            onClick={() => updatePrefs({ ...prefs, locale: loc })}
          >
            {loc === "en" ? "English (LTR)" : loc === "fr" ? "Français (LTR)" : "العربية (RTL)"}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          variant={prefs.tutorStyle === "tunisian_ar" ? "default" : "outline"}
          onClick={() =>
            updatePrefs({
              ...prefs,
              tutorStyle: prefs.tutorStyle === "tunisian_ar" ? "standard" : "tunisian_ar",
            })
          }
        >
          {prefs.tutorStyle === "tunisian_ar"
            ? "Tunisian Arabic Tutor: ON"
            : "Enable Tunisian Arabic Tutor Style"}
        </Button>
        <span className="text-xs text-muted-foreground">{tutorCfg.accuracyDisclaimer}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
        <div className="flex items-center gap-2">
          <Wifi className="h-4 w-4 text-primary" />
          <div>
            <div className="text-sm font-medium">{msg.lowBandwidthLabel}</div>
            <div className="text-xs text-muted-foreground">{msg.lowBandwidthNote}</div>
          </div>
        </div>
        <Button
          size="sm"
          variant={prefs.lowBandwidth ? "default" : "outline"}
          onClick={() => updatePrefs({ ...prefs, lowBandwidth: !prefs.lowBandwidth })}
        >
          {prefs.lowBandwidth ? "Enabled" : "Disabled"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
        <div>
          <div className="text-sm font-medium">Calm / Focus Appearance</div>
          <div className="text-xs text-muted-foreground">
            Suppresses decorative illustrations and motion for distraction-free study.
          </div>
        </div>
        <Button
          size="sm"
          variant={prefs.calmMode ? "default" : "outline"}
          onClick={() => updatePrefs({ ...prefs, calmMode: !prefs.calmMode })}
        >
          {prefs.calmMode ? "Calm Mode ON" : "Calm Mode OFF"}
        </Button>
      </div>
    </section>
  );
}
