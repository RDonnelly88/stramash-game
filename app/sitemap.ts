import type { MetadataRoute, Route } from "next";

import { SITE } from "@/lib/site";

const PAGES: Route[] = ["/", "/grid", "/vowels", "/wall", "/sequences", "/past", "/data"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE}${path === "/" ? "" : path}` }));
}
