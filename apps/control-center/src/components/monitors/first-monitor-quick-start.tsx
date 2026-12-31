"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
    createPresetMonitor,
    dismissMonitorOnboarding,
} from "@/actions/monitor";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { MonitorPresetPicker } from "@/components/monitors/preset-picker";
import { RegionPicker } from "@/components/monitors/region-picker";
import { getMonitorPreset, type MonitorPresetKey } from "@/lib/monitor-presets";

/** Creates the first alert from a ready-made search. */
export function FirstMonitorQuickStart({
    open,
    onOpenChange,
    maintenanceEnabled = false,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    maintenanceEnabled?: boolean;
}) {
    const router = useRouter();
    const [selectedPreset, setSelectedPreset] =
        useState<MonitorPresetKey | null>(null);
    const [region, setRegion] = useState("fr");
    const [isBusy, setIsBusy] = useState(false);
    const presetName = getMonitorPreset(selectedPreset)?.name;

    const rememberDismissal = () => {
        dismissMonitorOnboarding().catch(() => {});
    };

    const handleOpenChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);
        if (!nextOpen && !isBusy) rememberDismissal();
    };

    const handleCreate = async () => {
        if (!selectedPreset) return;
        setIsBusy(true);
        try {
            const result = await createPresetMonitor({
                presetKey: selectedPreset,
                region,
            });
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            toast.success(
                result.started
                    ? "Ton alerte est lancée"
                    : "Alerte enregistrée en pause : tu as atteint le nombre d'alertes actives de ton abonnement",
            );
            router.push(result.redirectTo);
            router.refresh();
        } catch {
            toast.error("L'alerte n'a pas pu être créée. Réessaie.");
        } finally {
            setIsBusy(false);
        }
    };

    const handleManualSetup = () => {
        onOpenChange(false);
        rememberDismissal();
        router.push("/monitors/new");
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                data-testid="first-monitor-quick-start"
                className="max-h-[calc(100vh-2rem)] gap-5 overflow-y-auto sm:max-w-2xl"
            >
                <DialogHeader className="pr-7 text-left">
                    <DialogTitle className="text-xl sm:text-2xl">
                        Lance ta première alerte
                    </DialogTitle>
                    <DialogDescription className="leading-6">
                        {maintenanceEnabled
                            ? "SnipAlert est en maintenance. Tu pourras créer une alerte dès qu'elle sera terminée."
                            : "Choisis une recherche populaire. Tu pourras tout modifier ensuite."}
                    </DialogDescription>
                </DialogHeader>

                <MonitorPresetPicker
                    compact
                    selected={selectedPreset}
                    onSelect={(preset) => setSelectedPreset(preset.key)}
                />

                <label className="block space-y-2 text-sm font-semibold">
                    <span>Pays</span>
                    <RegionPicker selected={region} onChange={setRegion} />
                </label>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleManualSetup}
                        disabled={maintenanceEnabled || isBusy}
                    >
                        Créer ma propre recherche
                    </Button>
                    <Button
                        type="button"
                        data-testid="start-preset-monitor"
                        onClick={handleCreate}
                        disabled={
                            !selectedPreset || maintenanceEnabled || isBusy
                        }
                    >
                        {isBusy ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Démarrage…
                            </>
                        ) : (
                            <>
                                {presetName
                                    ? `Lancer l'alerte ${presetName}`
                                    : "Choisis une recherche"}
                                {presetName && (
                                    <ArrowRight className="size-4" />
                                )}
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
