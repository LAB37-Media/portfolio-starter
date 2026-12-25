import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/work/*.jpg", { eager: true });

export function photo(name: string): ImageMetadata {
  const file = files[`../assets/work/${name}.jpg`];
  if (!file) throw new Error(`work photo not found: ${name}`);
  return file.default;
}
