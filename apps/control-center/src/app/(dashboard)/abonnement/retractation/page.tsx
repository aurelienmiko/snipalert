import { withdrawFromContract } from "@/actions/billing";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { canWithdraw, isEntitledStatus } from "@/lib/plans";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Rétractation | SnipAlert" };

const dateTime = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
});

export default async function WithdrawalPage({
    searchParams,
}: {
    searchParams: Promise<{ erreur?: string }>;
}) {
    const session = await auth();
    if (!session?.user?.id) redirect("/login?returnTo=/abonnement");
    const [billing, withdrawal, { erreur }] = await Promise.all([
        db.billing_subscriptions.findUnique({
            where: { user_id: session.user.id },
        }),
        db.audit_events.findFirst({
            where: { userId: session.user.id, action: "billing.withdrawn" },
            orderBy: { created_at: "desc" },
        }),
        searchParams,
    ]);
    const open =
        isEntitledStatus(billing?.status) &&
        canWithdraw(billing?.started_at ?? null);

    return (
        <div className="mx-auto max-w-2xl space-y-6 py-4">
            <h1 className="font-brand text-3xl font-extrabold tracking-[-0.03em]">
                Renoncer au contrat
            </h1>
            {erreur && open && (
                <p
                    role="alert"
                    className="rounded-xl bg-red-500/10 px-4 py-3 text-red-800"
                >
                    La demande n&apos;a pas abouti. Réessaie, ou écris-nous à
                    l&apos;adresse indiquée dans les mentions légales.
                </p>
            )}
            {open ? (
                <section className="bg-card rounded-2xl border p-6 sm:p-8">
                    <p>
                        Ton abonnement Premium s&apos;arrête tout de suite et tu
                        es remboursé en entier sur ta carte.
                    </p>
                    <dl className="text-muted-foreground mt-5 space-y-1 [overflow-wrap:anywhere]">
                        <div>
                            <dt className="inline">Contrat : </dt>
                            <dd className="inline">
                                {billing?.stripe_subscription_id}
                            </dd>
                        </div>
                        <div>
                            <dt className="inline">E-mail : </dt>
                            <dd className="inline">{session.user.email}</dd>
                        </div>
                    </dl>
                    <form
                        action={withdrawFromContract}
                        className="mt-6 space-y-5"
                    >
                        <label className="block space-y-2 font-semibold">
                            <span>Nom et prénom</span>
                            <Input
                                name="name"
                                autoComplete="name"
                                maxLength={120}
                                required
                            />
                        </label>
                        <Button type="submit" size="lg">
                            Confirmer la rétractation
                        </Button>
                    </form>
                </section>
            ) : withdrawal ? (
                <section className="bg-card space-y-3 rounded-2xl border p-6 sm:p-8">
                    <p className="text-lg font-semibold">
                        Ta rétractation est enregistrée.
                    </p>
                    <p>
                        Demande reçue le{" "}
                        {dateTime.format(withdrawal.created_at)} (heure de
                        Paris), pour le contrat{" "}
                        <span className="[overflow-wrap:anywhere]">
                            {withdrawal.target_id}
                        </span>
                        . Le remboursement est lancé. Il apparaît en général sur
                        ton compte sous 5 à 10 jours.
                    </p>
                </section>
            ) : (
                <p>
                    Tu n&apos;as pas d&apos;abonnement à annuler ici. Le délai
                    de 14 jours est peut-être passé.{" "}
                    <Link
                        href="/abonnement"
                        className="font-semibold underline underline-offset-4"
                    >
                        Résilier ou gérer mon contrat
                    </Link>
                </p>
            )}
        </div>
    );
}
