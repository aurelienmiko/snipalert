/** SnipAlert plans. The worker enforces the same intervals in store.go. */
export const PREMIUM_PRICE_LABEL = "19,90 €";

export const PLANS = {
    free: { alerts: 1, delayMs: 300_000 },
    premium: { alerts: 20, delayMs: 10_000 },
} as const;

/**
 * The check interval of an alert. Members get the speed of their plan, so a
 * change of plan also reaches existing alerts. Admins choose their own.
 */
export function applyPlanDelay(
    role: string | null | undefined,
    requestedMs: number,
) {
    if (role === "admin") return requestedMs;
    return PLANS[role === "premium" ? "premium" : "free"].delayMs;
}

/** Stripe keeps retrying a failed card while a subscription is past due. */
const ENTITLED_STATUSES = new Set(["active", "trialing", "past_due"]);

export function isEntitledStatus(status: string | null | undefined) {
    return ENTITLED_STATUSES.has(status ?? "");
}

/**
 * The role after a subscription change. Only a Premium role that billing gave
 * is taken back, so one an admin granted by hand survives a cancellation.
 */
export function resolveBillingRole(input: {
    role: string;
    grantedPremium: boolean;
    entitled: boolean;
}): { role: string; grantedPremium: boolean } {
    const { role, grantedPremium, entitled } = input;
    if (role === "admin") return { role, grantedPremium: false };
    if (entitled) {
        return role === "premium"
            ? { role, grantedPremium }
            : { role: "premium", grantedPremium: true };
    }
    return grantedPremium
        ? { role: "free", grantedPremium: false }
        : { role, grantedPremium: false };
}
