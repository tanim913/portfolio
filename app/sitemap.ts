import type { MetadataRoute } from "next";
import { entries, galaxies, pathOf } from "@/app/registry";
import { posts } from "@/lib/blog";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["/", ...galaxies.map((g) => g.path), "/writing", "/contact", "/beyond/education"];
  const pages = entries.filter((e) => !e.href).map(pathOf);
  const notes = posts().map((p) => ({ url: `${SITE}/writing/${p.slug}`, lastModified: p.date }));
  const unique = [...new Set([...fixed, ...pages])];
  return [...unique.map((p) => ({ url: `${SITE}${p === "/" ? "" : p}` })), ...notes];
}
