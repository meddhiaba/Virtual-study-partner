export type SupportedLocale = "en" | "fr" | "ar";
export type TutorStyle = "standard" | "tunisian_ar";

export interface LocaleMessages {
  appName: string;
  slogan: string;
  navStudio: string;
  navAcademics: string;
  navExams: string;
  navScheduleInbox: string;
  navLibrary: string;
  navCampus: string;
  navSettings: string;
  lowBandwidthLabel: string;
  lowBandwidthNote: string;
}

export const LOCALE_MESSAGES: Record<SupportedLocale, LocaleMessages> = {
  en: {
    appName: "Virtual Study Partner 4.0",
    slogan: "Plan smarter. Learn faster. Achieve more.",
    navStudio: "Learning Studio",
    navAcademics: "Academic Center",
    navExams: "Exam Center",
    navScheduleInbox: "Schedule Inbox",
    navLibrary: "Research Library",
    navCampus: "Study Campus",
    navSettings: "Settings",
    lowBandwidthLabel: "Low-Bandwidth Mode",
    lowBandwidthNote: "Reduces media preloads and enables text-only AI/study fallbacks.",
  },
  fr: {
    appName: "Virtual Study Partner 4.0",
    slogan: "Planifiez mieux. Apprenez plus vite. Réussissez davantage.",
    navStudio: "Studio d'apprentissage",
    navAcademics: "Centre académique",
    navExams: "Centre d'examens",
    navScheduleInbox: "Boîte de planification",
    navLibrary: "Bibliothèque de recherche",
    navCampus: "Campus d'étude",
    navSettings: "Paramètres",
    lowBandwidthLabel: "Mode faible bande passante",
    lowBandwidthNote: "Réduit le chargement média et active les alternatives texte.",
  },
  ar: {
    appName: "رفيق الدراسة الافتراضي 4.0",
    slogan: "خطط بذكاء. تعلم أسرع. أنجز أكثر.",
    navStudio: "استوديو التعلم",
    navAcademics: "المركز الأكاديمي",
    navExams: "مركز الاختبارات",
    navScheduleInbox: "صندوق الجدولة",
    navLibrary: "مكتبة البحث",
    navCampus: "الحرم الدراسي",
    navSettings: "الإعدادات",
    lowBandwidthLabel: "وضع النطاق الترددي المنخفض",
    lowBandwidthNote: "يقلل تحميل الوسائط ويفعّل البدائل النصية للذكاء الاصطناعي.",
  },
};

export function getLocaleDirection(locale: SupportedLocale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function formatLocaleNumber(value: number, locale: SupportedLocale): string {
  const intlLocale = locale === "ar" ? "ar-TN" : locale === "fr" ? "fr-FR" : "en-US";
  return new Intl.NumberFormat(intlLocale).format(value);
}

export function formatLocaleDate(date: Date, locale: SupportedLocale): string {
  const intlLocale = locale === "ar" ? "ar-TN" : locale === "fr" ? "fr-FR" : "en-US";
  return new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" }).format(date);
}

export function getTutorStyleConfig(
  locale: SupportedLocale,
  style: TutorStyle
): { instruction: string; accuracyDisclaimer: string } {
  if (style === "tunisian_ar") {
    return {
      instruction:
        "Explain concepts clearly in friendly Tunisian Arabic (Derja) while keeping technical terms in their original language.",
      accuracyDisclaimer:
        "Optional Tunisian Arabic tutoring style; dialect phrasing is best-effort and user-authored notes remain in their original language.",
    };
  }
  return {
    instruction: `Respond in ${locale.toUpperCase()} while keeping user-authored material in its original language unless translation is requested.`,
    accuracyDisclaimer: "Standard academic tutoring style.",
  };
}
