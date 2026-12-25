import type { Dict, Lang } from "../i18n/index.ts";

export const shoots = [
  {
    id: "photo-4h",
    type: "photo",
    time: "half",
    result: "photoHalf",
    image: "kiln0",
    alt: "altKiln",
    once: 4800,
    monthly: 4000,
  },
  {
    id: "photo-8h",
    type: "photo",
    time: "full",
    result: "photoFull",
    image: "arc0",
    alt: "altArc",
    once: 8800,
    monthly: 8000,
  },
  {
    id: "film-photo-4h",
    type: "combined",
    time: "half",
    result: "filmHalf",
    image: "coil0",
    alt: "altCoil",
    once: 11500,
    monthly: 9800,
  },
  {
    id: "film-photo-8h",
    type: "combined",
    time: "full",
    result: "filmFull",
    image: "tide0",
    alt: "altTide",
    once: 19500,
    monthly: 17000,
  },
] as const;

export const packageIds = [...shoots.map((shoot) => shoot.id), "social-media"] as const;

export type PackageId = (typeof packageIds)[number];

export function packageOptions(d: Dict["pricing"]) {
  return [
    ...shoots.map(({ id, type, time }) => ({ value: id, slug: id, label: `${d[type]} · ${d[time]}` })),
    { value: "social-media", slug: "social-media", label: d.social },
  ];
}

export function price(lang: Lang, sek: number) {
  return lang === "sv" ? `${sek.toLocaleString("sv-SE")} kr` : `SEK ${sek.toLocaleString("en-GB")}`;
}
