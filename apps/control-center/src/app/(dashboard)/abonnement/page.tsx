import { openBillingPortal, startPremiumCheckout } from "@/actions/billing";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { readBillingConfig, syncCheckoutSession } from "@/lib/billing.server";
import { db } from "@/lib/db";
import {
    canWithdraw,
    isEntitledStatus,
    PLANS,
    PREMIUM_PRICE_LABEL,
    WITHDRAWAL_DAYS,
} from "@/lib/plans";
import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Abonnement | SnipAlert" };

const premium = [
    `${PLANS.premium.alerts} alertes actives`,
    "Vérification toutes les 30 secondes",
    "Prix du marché et signaux d'arnaque",
    "Suivi des baisses de prix",
    "Stock, ventes et marges",
];

const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "Europe/Paris",
});

export default async function SubscriptionPage({
    searchParams,
}: {
    searchParams: Promise<{ session?: string | string[]; erreur?: string }>;
}) {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");
    const query = await searchParams;
    const available = readBillingConfig() !== null;

    let pending = false;
    if (available && typeof query.session === "string") {
        try {
            await syncCheckoutSession(query.session, session.user.id);
        } catch (error) {
            // The webhook still applies the payment.
            console.error("[billing] checkout sync failed", error);
            pending = true;
        }
    }

    const [user, billing] = await Promise.all([
        db.user.findUniqueOrThrow({
            where: { id: session.user.id },
            select: { role: true },
        }),
        db.billing_subscriptions.findUnique({
            where: { user_id: session.user.id },
        }),
    ]);
    const subscribed = isEntitledStatus(billing?.status);
    const isPremium = user.role !== "free";

    return (
        <div className="mx-auto max-w-2xl space-y-6 py-4">
            <div>
                <h1 className="font-brand text-3xl font-extrabold tracking-[-0.03em]">
                    {isPremium ? "Tu es en Premium" : "Passe en Premium"}
                </h1>
                <p className="text-muted-foreground mt-2">
                    {isPremium
                        ? "Toutes tes alertes tournent à pleine vitesse."
                        : `Avec Free, tu as ${PLANS.free.alerts} alerte active, vérifiée toutes les 5 minutes.`}
                </p>
            </div>

            {pending && !isPremium && (
                <p role="status" className="bg-muted rounded-xl px-4 py-3">
                    Ton paiement est en cours de confirmation. Recharge la page
                    dans une minute.
                </p>
            )}
            {billing?.status === "past_due" && (
                <p
                    role="alert"
                    className="rounded-xl bg-amber-500/15 px-4 py-3 text-amber-900 dark:text-amber-200"
                >
                    Ton dernier paiement a échoué. Mets ta carte à jour pour
                    garder Premium.
                </p>
            )}

            <section className="bg-card rounded-2xl border p-6 sm:p-8">
                <p className="font-brand text-4xl font-extrabold tracking-[-0.04em]">
                    {PREMIUM_PRICE_LABEL}
                    <span className="text-muted-foreground text-base font-medium tracking-normal">
                        {" "}
                        par mois
                    </span>
                </p>
                <ul className="mt-5 space-y-2.5">
                    {premium.map((item) => (
                        <li key={item} className="flex gap-2.5">
                            <Check
                                aria-hidden="true"
                                className="text-primary mt-0.5 size-5 shrink-0"
                            />
                            {item}
                        </li>
                    ))}
                </ul>
                <div className="mt-7">
                    {subscribed ? (
                        <form action={openBillingPortal}>
                            <Button type="submit" size="lg" variant="outline">
                                Résilier ou gérer mon contrat
                            </Button>
                        </form>
                    ) : isPremium ? (
                        <p className="text-muted-foreground">
                            Ton accès est offert, tu n&apos;as rien à payer.
                        </p>
                    ) : available ? (
                        <form
                            action={startPremiumCheckout}
                            className="space-y-5"
                        >
                            <label className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    name="terms"
                                    required
                                    className="mt-1 size-5 shrink-0 accent-[#ff6a2b]"
                                />
                                <span>
                                    J&apos;accepte les{" "}
                                    <Link
                                        href="/conditions-de-vente"
                                        target="_blank"
                                        className="font-semibold underline underline-offset-4"
                                    >
                                        conditions de vente
                                    </Link>
                                    .
                                </span>
                            </label>
                            <Button
                                type="submit"
                                size="lg"
                                className="h-12 px-7 text-base font-bold"
                            >
                                S&apos;abonner pour {PREMIUM_PRICE_LABEL} par
                                mois
                            </Button>
                        </form>
                    ) : (
                        <p className="text-muted-foreground">
                            Les abonnements ouvrent bientôt.
                        </p>
                    )}
                </div>
                {subscribed && billing?.current_period_end && (
                    <p className="text-muted-foreground mt-4 text-sm">
                        {billing.cancel_at_period_end
                            ? `Résilié. Tu gardes Premium jusqu'au ${date.format(billing.current_period_end)}.`
                            : `Prochain paiement le ${date.format(billing.current_period_end)}.`}
                    </p>
                )}
                {subscribed && canWithdraw(billing?.started_at ?? null) && (
                    <p className="mt-4 text-sm">
                        Tu as changé d&apos;avis ? Tu as {WITHDRAWAL_DAYS} jours
                        pour être remboursé.{" "}
                        <Link
                            href="/abonnement/retractation"
                            className="font-semibold underline underline-offset-4"
                        >
                            Renoncer au contrat ici
                        </Link>
                    </p>
                )}
                {!subscribed && !isPremium && available && (
                    <p className="text-muted-foreground mt-4 text-sm">
                        Renouvelé chaque mois. Tu peux résilier à tout moment
                        depuis cette page. Paiement sécurisé par Stripe.
                    </p>
                )}
            </section>
        </div>
    );
}
