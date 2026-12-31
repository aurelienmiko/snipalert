import type { MetadataRoute } from "next";
import { INDEXED_PATHS, readSeoConfig } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
    const { origin, indexingEnabled } = readSeoConfig();

    if (!indexingEnabled) return [];

    return INDEXED_PATHS.map((path) => ({
        url: new URL(path, `${origin}/`).toString(),
    }));
}
