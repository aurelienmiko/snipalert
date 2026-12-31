/** SnipAlert plans. The worker enforces the same intervals in store.go. */
export const PREMIUM_PRICE_LABEL = "19,90 €";

export const PLANS = {
    free: { alerts: 1, minDelayMs: 300_000 },
    premium: { alerts: 20, minDelayMs: 30_000 },
} as const;

/** Slowest allowed check for a role; admins are not limited. */
export function minimumDelayForRole(role: string | null | undefined) {
    if (role === "admin") return 0;
    return role === "premium"
        ? PLANS.premium.minDelayMs
        : PLANS.free.minDelayMs;
}

export function applyPlanDelay(
    role: string | null | undefined,
    requestedMs: number,
) {
    return Math.max(requestedMs, minimumDelayForRole(role));
}

/**
 * Days a new subscription can be undone for a full refund. The legal period is
 * 14 days, not counting the first one, and it moves past a weekend or holiday.
 */
export const WITHDRAWAL_DAYS = 14;
const WITHDRAWAL_WINDOW_MS = 18 * 24 * 60 * 60 * 1000;

export function canWithdraw(startedAt: Date | null, now = new Date()) {
    return (
        startedAt !== null &&
        now.getTime() - startedAt.getTime() < WITHDRAWAL_WINDOW_MS
    );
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
