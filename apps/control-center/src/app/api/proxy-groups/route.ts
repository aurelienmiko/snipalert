import { getFeatureAccessForUser } from "@/lib/features.server";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getFreeProxyPoolHealth } from "@/lib/free-proxy-health";
import { getMonitorActivationState } from "@/lib/monitor-limits";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // The alert forms load their settings here, so a member whose plan has no
    // proxy groups gets an empty list instead of an error.
    const access = await getFeatureAccessForUser(
        "proxy_groups",
        session.user.id,
    );

    const [groups, user, freeProxy, freeProxyUsage] = await Promise.all([
        db.proxy_groups.findMany({
            where: { userId: session.user.id },
            select: {
                id: true,
                name: true,
                proxies: true,
            },
            orderBy: { created_at: "desc" },
        }),
        db.user.findUnique({
            where: { id: session.user.id },
            select: { role: true },
        }),
        getFreeProxyPoolHealth(),
        getMonitorActivationState(session.user.id, "free"),
    ]);

    return NextResponse.json({
        role: user?.role ?? "free",
        groups: (access.allowed ? groups : []).map((g) => ({
            id: g.id,
            name: g.name,
            proxyCount: g.proxies.split("\n").filter((l) => l.trim()).length,
        })),
        ownProxyUsage: {
            activeCount: freeProxyUsage.ownProxyActiveCount,
            activeLimit: freeProxyUsage.ownProxyActiveLimit,
        },
        freeProxy: {
            ...freeProxy,
            usage: {
                activeCount: freeProxyUsage.freeProxyActiveCount,
                activeLimit: freeProxyUsage.freeProxyActiveLimit,
                activeSlots: freeProxyUsage.freeProxyActiveSlots,
                limitSource: freeProxyUsage.freeProxyLimitSource,
                limitReached: freeProxyUsage.freeProxyLimitReached,
            },
        },
    });
}
