import en from "./en.json" with { type: "json" };
import sv from "./sv.json" with { type: "json" };

export const LOCALES = ["sv", "en"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "sv";

export type Dict = typeof sv;
const dicts: Record<Lang, Dict> = { sv, en };

export function t(lang: Lang): Dict {
  return dicts[lang];
}

export const ROUTE_KEYS = ["home", "work", "motion", "stills", "pricing", "about", "contact"] as const;
export type RouteKey = (typeof ROUTE_KEYS)[number];

const PATHS: Record<Lang, Record<RouteKey, string>> = {
  sv: {
    home: "/",
    work: "/arbeten",
    motion: "/film",
    stills: "/foto",
    pricing: "/priser",
    about: "/om",
    contact: "/kontakt",
  },
  en: {
    home: "/en",
    work: "/en/work",
    motion: "/en/motion",
    stills: "/en/stills",
    pricing: "/en/pricing",
    about: "/en/about",
    contact: "/en/contact",
  },
};

export function path(lang: Lang, key: RouteKey): string {
  return PATHS[lang][key];
}

export const CASE_SLUGS = ["coil", "tide", "kiln", "arc"] as const;
export type CaseSlug = (typeof CASE_SLUGS)[number];

export function casePath(lang: Lang, slug: string): string {
  return `${PATHS[lang].work}/${slug}`;
}

export const ALL_ROUTES = LOCALES.flatMap((lang) =>
  ROUTE_KEYS.map((key) => ({ lang, key, path: path(lang, key) })),
);

export function langOf(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "sv";
}

export const LOCALE_TAG: Record<Lang, string> = { sv: "sv-SE", en: "en-GB" };

export const LANG_NAME: Record<Lang, string> = { sv: "Svenska", en: "English" };

export const SERVICE_VALUES = [
  "photography",
  "film",
  "campaign",
  "publishing",
  "direction",
  "unsure",
] as const;
export type ServiceValue = (typeof SERVICE_VALUES)[number];

// Short public links in both languages, independent of the existing form values.
const servicePages = {
  motion: { slug: "motion", value: "film" },
  stills: { slug: "stills", value: "photography" },
} as const satisfies Partial<Record<RouteKey, { slug: string; value: ServiceValue }>>;
export type ServicePage = keyof typeof servicePages;

export function contactPath(lang: Lang, from?: RouteKey): string {
  const url = path(lang, "contact");
  return from === "motion" || from === "stills" ? `${url}?service=${servicePages[from].slug}` : url;
}

export function serviceOptions(lang: Lang) {
  return SERVICE_VALUES.map((value, i) => ({
    value,
    label: t(lang).contact.serviceOptions[i] ?? value,
    slug: Object.values(servicePages).find((page) => page.value === value)?.slug,
  }));
}
