import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import Stripe from "stripe";
import ts from "typescript";
import * as plans from "../../src/lib/plans.ts";

function load(path: string, modules: Record<string, unknown>, env = {}) {
    const code = ts.transpileModule(
        readFileSync(new URL(path, import.meta.url), "utf8"),
        {
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                target: ts.ScriptTarget.ES2022,
                esModuleInterop: true,
            },
        },
    ).outputText;
    const cjs = { exports: {} as Record<string, unknown> };
    vm.runInNewContext(code, {
        module: cjs,
        exports: cjs.exports,
        process: { env },
        Date,
        require: (name: string) => {
            if (name in modules) return modules[name];
            throw new Error(`Unexpected import ${name}`);
        },
    });
    return cjs.exports;
}

type Billing = Record<string, unknown> & {
    status: string;
    stripe_subscription_id: string | null;
    granted_premium: boolean;
    fetched_at: Date | null;
};

function world(role: string, options: { billing?: Billing; active?: number }) {
    const state = {
        role,
        billing: options.billing ?? null,
        paused: [] as number[],
        calls: [] as string[],
        refundError: null as Error | null,
        subscription: {
            id: "sub_1",
            status: "active",
            customer: "cus_1",
            metadata: { userId: "member" } as Record<string, string>,
            start_date: 1_790_000_000,
            cancel_at: null,
            cancel_at_period_end: false,
            items: { data: [{ current_period_end: 1_800_000_000 }] },
        },
    };
    const active = Array.from({ length: options.active ?? 0 }, (_, i) => i + 1);
    const tx = {
        user: {
            findUniqueOrThrow: async () => ({ role: state.role }),
            update: async ({ data }: { data: { role: string } }) => {
                state.role = data.role;
            },
        },
        billing_subscriptions: {
            findUnique: async () => state.billing,
            upsert: async ({ update }: { update: Billing }) => {
                state.billing = { ...state.billing, ...update };
            },
        },
        monitors: {
            findMany: async ({ skip }: { skip: number }) =>
                active.slice(skip).map((id) => ({ id })),
            updateMany: async ({
                where,
            }: {
                where: { id: { in: number[] } };
            }) => {
                state.paused.push(...where.id.in);
            },
        },
        audit_events: { create: async () => undefined },
    };
    class StripeError extends Error {
        code = "";
    }
    class FakeStripe {
        static errors = { StripeError };
        subscriptions = {
            retrieve: async () => state.subscription,
            cancel: async (id: string) => {
                state.calls.push(`cancel ${id}`);
                state.subscription.status = "canceled";
            },
        };
        invoices = { list: () => [{ id: "in_1" }] };
        invoicePayments = {
            list: () => [{ payment: { payment_intent: "pi_1" } }],
        };
        refunds = {
            create: async (input: { payment_intent: string }) => {
                if (state.refundError) throw state.refundError;
                state.calls.push(`refund ${input.payment_intent}`);
            },
        };
    }
    const lib = load(
        "../../src/lib/billing.server.ts",
        {
            "server-only": {},
            stripe: { __esModule: true, default: FakeStripe },
            "@/lib/plans": plans,
            "@/lib/db": {
                db: {
                    billing_subscriptions: { findUnique: async () => null },
                    user: { findUnique: async () => ({ id: "member" }) },
                },
            },
            "@/lib/monitor-limits": {
                getEffectiveMonitorLimits: async () => ({
                    activeLimit: state.role === "free" ? 1 : 20,
                }),
                withMonitorActivationLock: async (
                    _: string,
                    run: (client: typeof tx) => unknown,
                ) => run(tx),
            },
        },
        { STRIPE_SECRET_KEY: "sk_test_synthetic", STRIPE_PRICE_ID: "price_x" },
    );
    return {
        state,
        StripeError,
        withdraw: lib.refundAndCancel as (id: string) => Promise<void>,
        sync: lib.syncSubscription as (id: string) => Promise<unknown>,
    };
}

test("paying gives Premium and ending the subscription takes it back", async () => {
    const { state, sync } = world("free", { active: 3 });
    await sync("sub_1");
    assert.equal(state.role, "premium");
    assert.equal(state.billing?.granted_premium, true);
    assert.deepEqual(state.paused, []);

    state.subscription.status = "past_due";
    await sync("sub_1");
    assert.equal(state.role, "premium");

    state.subscription.status = "canceled";
    await sync("sub_1");
    assert.equal(state.role, "free");
    assert.deepEqual(state.paused, [2, 3], "the oldest alert stays active");
});

test("an unfinished payment gives nothing", async () => {
    const { state, sync } = world("free", {});
    state.subscription.status = "incomplete";
    await sync("sub_1");
    assert.equal(state.role, "free");
});

test("billing never changes an admin or a Premium role given by hand", async () => {
    for (const role of ["admin", "premium"]) {
        const { state, sync } = world(role, {});
        await sync("sub_1");
        state.subscription.status = "canceled";
        await sync("sub_1");
        assert.equal(state.role, role);
    }
});

test("an old subscription or a stale read cannot remove a paid plan", async () => {
    const billing = {
        status: "active",
        stripe_subscription_id: "sub_new",
        granted_premium: true,
        fetched_at: null as Date | null,
    };
    const old = world("premium", { billing });
    old.state.subscription.status = "canceled";
    await old.sync("sub_1");
    assert.equal(old.state.role, "premium");

    const stale = world("premium", {
        billing: {
            ...billing,
            stripe_subscription_id: "sub_1",
            fetched_at: new Date(Date.now() + 60_000),
        },
    });
    stale.state.subscription.status = "canceled";
    await stale.sync("sub_1");
    assert.equal(stale.state.role, "premium");
});

test("a withdrawal refunds first, then ends the subscription", async () => {
    const { state, sync, withdraw } = world("free", { active: 2 });
    await sync("sub_1");
    await withdraw("sub_1");
    assert.deepEqual(state.calls, ["refund pi_1", "cancel sub_1"]);
    assert.equal(state.role, "free");
});

test("a failed refund keeps the subscription, a repeated one finishes", async () => {
    const { state, sync, withdraw, StripeError } = world("free", {});
    await sync("sub_1");
    state.refundError = new Error("network");
    await assert.rejects(withdraw("sub_1"));
    assert.equal(state.role, "premium");
    assert.deepEqual(state.calls, []);

    state.refundError = Object.assign(new StripeError("done"), {
        code: "charge_already_refunded",
    });
    await withdraw("sub_1");
    assert.equal(state.role, "free");
});

test("the refund right covers at least fourteen full days", () => {
    const start = new Date("2027-01-01T10:00:00Z");
    const on = (day: string) => plans.canWithdraw(start, new Date(day));
    assert.equal(on("2027-01-15T23:00:00Z"), true);
    assert.equal(on("2027-01-20T10:00:00Z"), false);
    assert.equal(plans.canWithdraw(null), false);
});

test("plan intervals raise fast requests and leave admins alone", () => {
    assert.equal(plans.applyPlanDelay("free", 1500), 300_000);
    assert.equal(plans.applyPlanDelay("premium", 1500), 30_000);
    assert.equal(plans.applyPlanDelay("premium", 60_000), 60_000);
    assert.equal(plans.applyPlanDelay("admin", 1500), 1500);
    assert.equal(plans.applyPlanDelay(null, 1500), 300_000);

    const worker = readFileSync(
        new URL("../../../worker/internal/database/store.go", import.meta.url),
        "utf8",
    );
    assert.match(
        worker,
        new RegExp(
            `WHEN 'premium' THEN ${plans.PLANS.premium.minDelayMs} ELSE ${plans.PLANS.free.minDelayMs} END`,
        ),
    );
});

test("the webhook only accepts events signed by Stripe", async () => {
    const stripe = new Stripe("sk_test_synthetic");
    const secret = "whsec_synthetic";
    const synced: string[] = [];
    const { POST } = load(
        "../../src/app/api/stripe/webhook/route.ts",
        {
            "next/server": {
                NextResponse: {
                    json: (_: unknown, init?: { status: number }) => ({
                        status: init?.status ?? 200,
                    }),
                },
            },
            "@/lib/billing.server": {
                getStripe: () => stripe,
                readBillingConfig: () => ({}),
                syncSubscription: async (id: string) => synced.push(id),
            },
        },
        { STRIPE_WEBHOOK_SECRET: secret },
    ) as { POST: (request: unknown) => Promise<{ status: number }> };
    const payload = JSON.stringify({
        object: "event",
        type: "customer.subscription.deleted",
        data: { object: { id: "sub_1" } },
    });
    const send = (signature: string | null) =>
        POST({ text: async () => payload, headers: { get: () => signature } });

    assert.equal((await send(null)).status, 400);
    const forged = stripe.webhooks.generateTestHeaderString({
        payload,
        secret: "whsec_other",
    });
    assert.equal((await send(forged)).status, 400);
    assert.deepEqual(synced, []);

    const signed = stripe.webhooks.generateTestHeaderString({
        payload,
        secret,
    });
    assert.equal((await send(signed)).status, 200);
    assert.deepEqual(synced, ["sub_1"]);
});
