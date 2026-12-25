import { type Lang, path, t } from "~/i18n";
import { BRAND, CONTACT } from "./site";
export function business(site: URL, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": new URL("/#business", site).href,
    name: BRAND,
    url: new URL(path(lang, "home"), site).href,
    description: t(lang).meta.description,
    email: CONTACT.email,
    telephone: CONTACT.phone || undefined,
  };
}
