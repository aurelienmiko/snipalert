import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown while a channel is off because Vintrack found its target gone. */
export function DeadDestinationNotice({
    discord,
    telegram,
    onFix,
    className,
}: {
    discord: boolean;
    telegram: boolean;
    onFix?: () => void;
    className?: string;
}) {
    if (!discord && !telegram) return null;

    return (
        <div
            data-testid="dead-destination-notice"
            className={cn(
                "flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300",
                className,
            )}
        >
            <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <div className="min-w-0 space-y-1">
                {discord && (
                    <p>
                        Discord est coupé : ce webhook n&apos;existe plus.
                        Ajoutes-en un nouveau pour recevoir à nouveau tes
                        annonces.
                    </p>
                )}
                {telegram && (
                    <p>
                        Telegram est coupé : ta discussion est injoignable.
                        Débloque le bot ou reconnecte-toi, puis réactive
                        Telegram.
                    </p>
                )}
                {onFix && (
                    <button
                        type="button"
                        onClick={onFix}
                        className="font-medium underline underline-offset-2"
                    >
                        Réparer les notifications
                    </button>
                )}
            </div>
        </div>
    );
}
