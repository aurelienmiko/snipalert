import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    FEATURE_DEFINITION_BY_KEY,
    type FeatureAccessResult,
} from "@/lib/features";

/** Tools a Free member gets by moving to Premium. */
const PREMIUM_TOOLS: Partial<Record<FeatureAccessResult["feature"], string>> = {
    price_watch: "Le suivi de prix",
    finance: "Finance",
};

export function FeatureUnavailable({
    access,
}: {
    access: Exclude<FeatureAccessResult, { allowed: true }>;
}) {
    const feature = FEATURE_DEFINITION_BY_KEY[access.feature];
    const premiumTool =
        access.reason === "role_denied"
            ? PREMIUM_TOOLS[access.feature]
            : undefined;
    const message =
        access.reason === "user_disabled"
            ? "Active cette fonction dans ton compte pour l'utiliser."
            : access.reason === "role_denied"
              ? "Cette fonction n'est pas comprise dans ton abonnement."
              : access.reason === "dependency_disabled"
                ? "Cette fonction est momentanément indisponible."
                : "Cette fonction est désactivée pour le moment.";

    return (
        <div className="mx-auto flex min-h-[55vh] max-w-xl items-center justify-center">
            <div className="border-border/70 bg-card w-full rounded-2xl border p-8 text-center shadow-sm">
                <div className="bg-muted mx-auto flex size-12 items-center justify-center rounded-xl">
                    <LockKeyhole className="text-muted-foreground size-5" />
                </div>
                <h1 className="mt-4 text-xl font-semibold">
                    {premiumTool
                        ? `${premiumTool} fait partie de Premium`
                        : `${feature.label} : indisponible`}
                </h1>
                <p className="text-muted-foreground mt-2 text-sm">
                    {premiumTool
                        ? "Passe en Premium pour l'utiliser."
                        : message}
                </p>
                <Button asChild className="mt-6">
                    <Link
                        href={
                            premiumTool
                                ? "/abonnement"
                                : access.reason === "user_disabled"
                                  ? "/account"
                                  : "/dashboard"
                        }
                    >
                        {premiumTool
                            ? "Voir Premium"
                            : access.reason === "user_disabled"
                              ? "Ouvrir mon compte"
                              : "Retour au tableau de bord"}
                    </Link>
                </Button>
            </div>
        </div>
    );
}
