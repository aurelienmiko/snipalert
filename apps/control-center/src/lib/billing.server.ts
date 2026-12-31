import "server-only";
import Stripe from "stripe";
import { db } from "@/lib/db";
import {
    getEffectiveMonitorLimits,
    withMonitorActivationLock,
} from "@/lib/monitor-limits";
import { isEntitledStatus, resolveBillingRole } from "@/lib/plans";

export function readBillingConfig() {
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    const priceId = process.env.STRIPE_PRICE_ID?.trim();
    return secretKey && priceId ? { secretKey, priceId } : null;
}

export function getStripe() {
    const config = readBillingConfig();
    if (!config) throw new Error("Billing is not configured");
    return new Stripe(config.secretKey);
}

function customerId(subscription: Stripe.Subscription) {
    return typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id;
}

/** Reads a subscription from Stripe and applies it to its member. */
export async function syncSubscription(subscriptionId: string) {
    // Deliveries can overlap. The one that asked Stripe last wins.
    const fetchedAt = new Date();
    const subscription =
        await getStripe().subscriptions.retrieve(subscriptionId);
    const stripeCustomerId = customerId(subscription);
    const known = await db.billing_subscriptions.findUnique({
        where: { stripe_customer_id: stripeCustomerId },
        select: { user_id: true },
    });
    const userId = known?.user_id ?? subscription.metadata.userId;
    if (!userId) return null;
    const member = await db.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });
    if (!member) return null;

    return withMonitorActivationLock(
        userId,
        async (tx) => {
            const [user, current] = await Promise.all([
                tx.user.findUniqueOrThrow({
                    where: { id: userId },
                    select: { role: true },
                }),
                tx.billing_subscriptions.findUnique({
                    where: { user_id: userId },
                }),
            ]);
            if (current?.fetched_at && current.fetched_at > fetchedAt) {
                return null;
            }
            const entitled = isEntitledStatus(subscription.status);
            // An old subscription that ends must not cancel its replacement.
            if (
                !entitled &&
                current?.stripe_subscription_id &&
                current.stripe_subscription_id !== subscription.id &&
                isEntitledStatus(current.status)
            ) {
                return null;
            }

            const next = resolveBillingRole({
                role: user.role,
                grantedPremium: current?.granted_premium ?? false,
                entitled,
            });
            const periodEnd = subscription.items.data[0]?.current_period_end;
            const data = {
                stripe_customer_id: stripeCustomerId,
                stripe_subscription_id: subscription.id,
                status: subscription.status,
                started_at: new Date(subscription.start_date * 1000),
                current_period_end: periodEnd
                    ? new Date(periodEnd * 1000)
                    : null,
                cancel_at_period_end:
                    subscription.cancel_at_period_end ||
                    subscription.cancel_at !== null,
                granted_premium: next.grantedPremium,
                fetched_at: fetchedAt,
            };
            await tx.billing_subscriptions.upsert({
                where: { user_id: userId },
                create: { user_id: userId, ...data },
                update: data,
            });
            if (next.role === user.role) return { role: user.role };

            await tx.user.update({
                where: { id: userId },
                data: {
                    role: next.role,
                    // Premium sells market prices, so they start switched on.
                    ...(next.role === "premium"
                        ? { market_signals_enabled: true }
                        : {}),
                },
            });
            const { activeLimit } = await getEffectiveMonitorLimits(userId, tx);
            const excess =
                activeLimit === null
                    ? []
                    : await tx.monitors.findMany({
                          where: { userId, status: "active" },
                          orderBy: { id: "asc" },
                          skip: activeLimit,
                          select: { id: true },
                      });
            if (excess.length > 0) {
                await tx.monitors.updateMany({
                    where: { id: { in: excess.map(({ id }) => id) } },
                    data: { status: "paused" },
                });
            }
            await tx.audit_events.create({
                data: {
                    userId,
                    action: "billing.role_changed",
                    status: "success",
                    target_type: "user",
                    target_id: userId,
                    metadata: {
                        from: user.role,
                        to: next.role,
                        subscriptionStatus: subscription.status,
                        pausedMonitorIds: excess.map(({ id }) => id),
                    },
                },
            });
            return { role: next.role };
        },
        { allowBanned: true },
    );
}

/** Refunds everything paid for a subscription and ends it at once. */
export async function refundAndCancel(subscriptionId: string) {
    const stripe = getStripe();
    // Refund first: if a step fails, the member can simply try again.
    for await (const invoice of stripe.invoices.list({
        subscription: subscriptionId,
        status: "paid",
    })) {
        for await (const { payment } of stripe.invoicePayments.list({
            invoice: invoice.id,
            status: "paid",
        })) {
            const intent =
                typeof payment.payment_intent === "string"
                    ? payment.payment_intent
                    : payment.payment_intent?.id;
            if (!intent) continue;
            try {
                await stripe.refunds.create({
                    payment_intent: intent,
                    reason: "requested_by_customer",
                });
            } catch (error) {
                if (
                    !(error instanceof Stripe.errors.StripeError) ||
                    error.code !== "charge_already_refunded"
                ) {
                    throw error;
                }
            }
        }
    }
    await stripe.subscriptions.cancel(subscriptionId);
    await syncSubscription(subscriptionId);
}

/** Applies a finished checkout at once, without waiting for the webhook. */
export async function syncCheckoutSession(sessionId: string, userId: string) {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.client_reference_id !== userId || !session.subscription) return;
    await syncSubscription(
        typeof session.subscription === "string"
            ? session.subscription
            : session.subscription.id,
    );
}
