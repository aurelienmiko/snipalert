import { NextRequest, NextResponse } from "next/server";
import {
    getStripe,
    readBillingConfig,
    syncSubscription,
} from "@/lib/billing.server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!secret || !readBillingConfig()) {
        return NextResponse.json(
            { error: "Billing is not configured" },
            { status: 503 },
        );
    }

    let event;
    try {
        event = getStripe().webhooks.constructEvent(
            await request.text(),
            request.headers.get("stripe-signature") ?? "",
            secret,
        );
    } catch {
        return NextResponse.json(
            { error: "Invalid signature" },
            { status: 400 },
        );
    }

    switch (event.type) {
        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
            // The event can be old, so the current state is read from Stripe.
            // An error answers 500 and Stripe delivers the event again.
            await syncSubscription(event.data.object.id);
    }
    return NextResponse.json({ received: true });
}
