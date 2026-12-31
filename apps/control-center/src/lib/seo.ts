import type { Metadata } from "next";
import { connection } from "next/server";
import { LANDING_PATHS } from "@/lib/landing-pages";

/** Pages offered to search engines. Other public pages stay out of them. */
export const INDEXED_PATHS = ["/", ...LANDING_PATHS];

const FALLBACK_ORIGIN = "http://localhost:3000";

export type SeoConfig = {
    origin: string;
    indexingEnabled: boolean;
};

function normalizePublicOrigin(value: string | undefined) {
    if (!value?.trim()) return null;

    try {
        const url = new URL(value.trim());
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            return null;
        }
        if (
            url.username ||
            url.password ||
            url.pathname !== "/" ||
            url.search ||
            url.hash
        ) {
            return null;
        }
        return url.origin;
    } catch {
        return null;
    }
}

export function readSeoConfig(): SeoConfig {
    const canonicalOrigin = normalizePublicOrigin(process.env.AUTH_URL);
    const legacyOrigin =
        normalizePublicOrigin(process.env.APP_PUBLIC_URL) ??
        normalizePublicOrigin(process.env.DASHBOARD_URL);
    if (!canonicalOrigin && legacyOrigin) {
        console.warn(
            "[config] APP_PUBLIC_URL/DASHBOARD_URL is deprecated; configure AUTH_URL instead",
        );
    }
    if (canonicalOrigin && legacyOrigin && canonicalOrigin !== legacyOrigin) {
        console.warn(
            "[config] AUTH_URL conflicts with a deprecated public URL alias; AUTH_URL wins",
        );
    }
    const configuredOrigin = canonicalOrigin ?? legacyOrigin;

    return {
        origin: configuredOrigin ?? FALLBACK_ORIGIN,
        indexingEnabled:
            process.env.SEO_INDEXING_ENABLED === "true" &&
            configuredOrigin !== null,
    };
}

export async function buildMarketingMetadata({
    title,
    description,
    path,
}: {
    title: string;
    description: string;
    path: string;
}): Promise<Metadata> {
    // Public Docker images receive AUTH_URL when the container starts,
    // so metadata must not be frozen during the image build.
    await connection();

    const { origin, indexingEnabled } = readSeoConfig();
    const indexed = indexingEnabled && INDEXED_PATHS.includes(path);
    const canonical = new URL(path, `${origin}/`).toString();
    const socialImage = new URL("/opengraph-image", `${origin}/`).toString();

    return {
        metadataBase: new URL(origin),
        title,
        description,
        alternates: {
            canonical,
        },
        robots: {
            index: indexed,
            follow: indexed,
        },
        openGraph: {
            type: "website",
            locale: "fr_FR",
            siteName: "SnipAlert",
            title,
            description,
            url: canonical,
            images: [
                {
                    url: socialImage,
                    width: 1200,
                    height: 630,
                    alt: "SnipAlert, alertes pour les nouvelles annonces Vinted",
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [socialImage],
        },
    };
}

export function absoluteMarketingUrl(path: string) {
    const { origin } = readSeoConfig();
    return new URL(path, `${origin}/`).toString();
}
