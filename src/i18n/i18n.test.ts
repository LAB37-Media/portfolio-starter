import { describe, expect, it } from "vitest";
import en from "./en.json" with { type: "json" };
import {
  ALL_ROUTES,
  contactPath,
  LOCALES,
  langOf,
  path,
  ROUTE_KEYS,
  SERVICE_VALUES,
  serviceOptions,
} from "./index.ts";
import sv from "./sv.json" with { type: "json" };

function shape(value: unknown, at = ""): string[] {
  if (Array.isArray(value))
    return [`${at}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${at}[${i}]`))];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => shape(v, at ? `${at}.${k}` : k));
  return [at];
}

describe("dictionaries", () => {
  it("English carries exactly the Swedish keys and list lengths", () => {
    expect(shape(en)).toEqual(shape(sv));
  });

  it("no copy carries an em dash (house rule)", () => {
    expect(JSON.stringify(sv)).not.toContain("\u2014");
    expect(JSON.stringify(en)).not.toContain("\u2014");
  });

  it("the service choices line up with their stable values", () => {
    expect(sv.contact.serviceOptions).toHaveLength(SERVICE_VALUES.length);
    expect(en.contact.serviceOptions).toHaveLength(SERVICE_VALUES.length);
  });
});

describe("routes", () => {
  it.each(LOCALES)("carries each service to the right %s enquiry option", (lang) => {
    const options = serviceOptions(lang);
    for (const [service, value] of [
      ["motion", "film"],
      ["stills", "photography"],
    ] as const) {
      const dest = new URL(contactPath(lang, service), "https://example.test");
      expect(dest.pathname).toBe(path(lang, "contact"));
      const slug = dest.searchParams.get("service");
      expect(options.filter((option) => option.slug === slug).map((option) => option.value)).toEqual([value]);
    }
    expect(contactPath(lang, "home")).toBe(path(lang, "contact"));
  });

  it("every page exists in both languages with a unique path", () => {
    const paths = ALL_ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(LOCALES.length * ROUTE_KEYS.length);
  });

  it("langOf reads the language back from each path", () => {
    for (const r of ALL_ROUTES) expect(langOf(r.path)).toBe(r.lang);
  });

  it("Swedish sits at the root, English under /en", () => {
    expect(path("sv", "home")).toBe("/");
    expect(path("en", "home")).toBe("/en");
    for (const key of ROUTE_KEYS) expect(path("en", key).startsWith("/en")).toBe(true);
  });
});
