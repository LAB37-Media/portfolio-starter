import type { ImageMetadata } from "astro";
import { CASE_SLUGS, type CaseSlug } from "~/i18n";
import { photo } from "./work";

export interface Film {
  src: string;
  loop: string;
  duration: string;
}
export interface Case {
  slug: CaseSlug;
  vt: string;
  client: string;
  cover: ImageMetadata;
  film?: Film;
  stills: { name: string; src: ImageMetadata }[];
  group: "motion" | "stills";
}

// One cover and four detail views per project. The other photos belong to the archive.
const projects: Record<CaseSlug, { client: string; duration?: string }> = {
  coil: { client: "Orbit", duration: "0:05" },
  tide: { client: "Foam", duration: "0:05" },
  kiln: { client: "Slip" },
  arc: { client: "Index" },
};
export const cases: Case[] = CASE_SLUGS.map((slug) => {
  const { client, duration } = projects[slug];
  return {
    slug,
    client,
    cover: photo(`${slug}0`),
    vt: `case-${slug}`,
    group: duration ? "motion" : "stills",
    ...(duration ? { film: { src: `/video/${slug}.mp4`, loop: `/video/${slug}-loop.mp4`, duration } } : {}),
    stills: [1, 2, 3, 4].map((i) => ({ name: slug + i, src: photo(slug + i) })),
  };
});
const assigned = new Set(cases.flatMap((item) => item.stills.map((s) => s.name)));
export const archiveNames = (captions: Record<string, string>) =>
  Object.keys(captions).filter((name) => !assigned.has(name));
