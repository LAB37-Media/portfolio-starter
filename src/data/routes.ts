import { ALL_ROUTES, CASE_SLUGS, casePath, LOCALES } from "../i18n/index.ts";
export const shipped = [
  ...ALL_ROUTES,
  ...LOCALES.flatMap((lang) => CASE_SLUGS.map((slug) => ({ lang, path: casePath(lang, slug) }))),
];
