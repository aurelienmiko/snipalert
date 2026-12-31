"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import {
    getStripe,
    readBillingConfig,
    refundAndCancel,
} from "@/lib/billing.server";
import { canWithdraw, isEntitledStatus } from "@/lib/plans";
import { readSeoConfig } from "@/lib/seo";
import { redirect } from "next/navigation";

async function requireMember() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");
    return { id: session.user.id, email: session.user.email ?? undefined };
}

export async function startPremiumCheckout(formData: FormData) {
    const member = await requireMember();
    if (formData.get("terms") !== "on") redirect("/abonnement");
    const config = readBillingConfig();
    if (!config) redirect("/abonnement?erreur=indisponible");

    const stripe = getStripe();
    const { origin } = readSeoConfig();
    const billing = await db.billing_subscriptions.findUnique({
        where: { user_id: member.id },
    });
    if (billing && isEntitledStatus(billing.status)) {
        redirect("/abonnement");
    }

    let customer = billing?.stripe_customer_id;
    if (!customer) {
        const created = await stripe.customers.create(
            { email: member.email, metadata: { userId: member.id } },
            { idempotencyKey: `customer-${member.id}` },
        );
        customer = created.id;
        await db.billing_subscriptions.upsert({
            where: { user_id: member.id },
            create: { user_id: member.id, stripe_customer_id: customer },
            update: {},
        });
    }

    const checkout = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer,
        client_reference_id: member.id,
        line_items: [{ price: config.priceId, quantity: 1 }],
        subscription_data: {
            metadata: {
                userId: member.id,
                termsAcceptedAt: new Date().toISOString(),
            },
        },
        allow_promotion_codes: true,
        success_url: `${origin}/abonnement?session={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/abonnement`,
    });
    if (!checkout.url) throw new Error("Stripe returned no checkout page");
    redirect(checkout.url);
}

export async function openBillingPortal() {
    const member = await requireMember();
    const billing = await db.billing_subscriptions.findUnique({
        where: { user_id: member.id },
        select: { stripe_customer_id: true },
    });
    if (!billing || !readBillingConfig()) redirect("/abonnement");
    const portal = await getStripe().billingPortal.sessions.create({
        customer: billing.stripe_customer_id,
        return_url: `${readSeoConfig().origin}/abonnement`,
    });
    redirect(portal.url);
}

/** The online right of withdrawal: a full refund during the legal period. */
export async function withdrawFromContract(formData: FormData) {
    const member = await requireMember();
    const name = String(formData.get("name") ?? "")
        .trim()
        .slice(0, 120);
    const billing = await db.billing_subscriptions.findUnique({
        where: { user_id: member.id },
    });
    if (
        !name ||
        !billing?.stripe_subscription_id ||
        !isEntitledStatus(billing.status) ||
        !canWithdraw(billing.started_at)
    ) {
        redirect("/abonnement/retractation");
    }

    let failed = false;
    try {
        await refundAndCancel(billing.stripe_subscription_id);
        await logAuditEvent({
            userId: member.id,
            action: "billing.withdrawn",
            targetType: "subscription",
            targetId: billing.stripe_subscription_id,
            metadata: { name },
        });
    } catch (error) {
        console.error("[billing] withdrawal failed", error);
        failed = true;
    }
    redirect(`/abonnement/retractation${failed ? "?erreur=1" : ""}`);
}
