import type { NextConfig } from "next";
import pkg from "./package.json";

const parsedBuildCpus = Number.parseInt(process.env.NEXT_BUILD_CPUS ?? "", 10);
const buildCpus =
    Number.isFinite(parsedBuildCpus) && parsedBuildCpus > 0
        ? parsedBuildCpus
        : undefined;

const nextConfig: NextConfig = {
    output: "standalone",
    outputFileTracingIncludes: {
        "/*": ["./data/vinted-sizes/**/groups.json"],
    },
    distDir: process.env.NEXT_DIST_DIR ?? ".next",
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images1.vinted.net",
            },
            {
                protocol: "https",
                hostname: "images2.vinted.net",
            },
        ],
    },
    async redirects() {
        // Addresses of the original project's marketing pages.
        return [
            ["/vinted-alerts", "/alerte-vinted"],
            ["/vinted-price-tracker", "/prix-vinted"],
            ["/self-hosted-vinted-monitor", "/bot-vinted"],
        ].map(([source, destination]) => ({
            source,
            destination,
            permanent: true,
        }));
    },
    async headers() {
        return [
            {
                source: "/sw.js",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "no-cache, no-store, must-revalidate",
                    },
                    {
                        key: "Content-Type",
                        value: "application/javascript; charset=utf-8",
                    },
                ],
            },
        ];
    },
    env: {
        NEXT_PUBLIC_APP_VERSION: pkg.version,
    },
    ...(buildCpus ? { experimental: { cpus: buildCpus } } : {}),
};

export default nextConfig;
