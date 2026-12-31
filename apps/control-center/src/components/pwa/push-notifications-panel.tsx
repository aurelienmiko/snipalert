"use client";

import { useCallback, useEffect, useState } from "react";
import { BellRing, CheckCircle2, Send, Smartphone, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    currentSubscription,
    fetchPushState,
    pushSupport,
    removeDevice,
    resyncThisDevice,
    sendTestPush,
    subscribeThisDevice,
    unsubscribeThisDevice,
    type PushServerState,
    type PushSupport,
} from "@/components/pwa/push-client";

export function PushNotificationsPanel({
    hideWhenUnavailable = false,
}: {
    // Inside a monitor's settings, an instance without push says nothing.
    hideWhenUnavailable?: boolean;
}) {
    const [state, setState] = useState<PushServerState | null>(null);
    const [support, setSupport] = useState<PushSupport>("unsupported");
    const [permission, setPermission] =
        useState<NotificationPermission>("default");
    const [thisEndpoint, setThisEndpoint] = useState<string | null>(null);
    const [busy, setBusy] = useState<"on" | "off" | "test" | null>(null);

    const refresh = useCallback(async () => {
        const nextSupport = pushSupport();
        setSupport(nextSupport);
        if ("Notification" in window) setPermission(Notification.permission);
        try {
            let next = await fetchPushState();
            const resynced =
                nextSupport === "supported"
                    ? await resyncThisDevice(next)
                    : null;
            if (resynced) next = { ...next, devices: resynced };
            setState(next);
            const subscription =
                nextSupport === "supported"
                    ? await currentSubscription()
                    : null;
            setThisEndpoint(subscription?.endpoint ?? null);
        } catch {
            setState(null);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    if (!state?.configured) {
        return state && !hideWhenUnavailable ? (
            <div className="border-border/80 bg-muted/25 rounded-lg border p-3">
                <Label className="text-sm">
                    Notifications sur téléphone et ordinateur
                </Label>
                <p className="text-muted-foreground mt-1 text-[12px]">
                    Les notifications ne sont pas encore disponibles.
                </p>
            </div>
        ) : null;
    }

    const devices = state.devices;
    const thisDeviceOn = Boolean(
        thisEndpoint &&
        devices.some((device) => device.endpoint === thisEndpoint),
    );

    const turnOn = async () => {
        if (!state.publicKey) return;
        setBusy("on");
        try {
            const next = await subscribeThisDevice(state.publicKey);
            setState({ ...state, devices: next });
            setThisEndpoint((await currentSubscription())?.endpoint ?? null);
            toast.success("Notifications activées sur cet appareil");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Les notifications n'ont pas pu être activées",
            );
        } finally {
            if ("Notification" in window)
                setPermission(Notification.permission);
            setBusy(null);
        }
    };

    const turnOff = async () => {
        setBusy("off");
        try {
            const next = await unsubscribeThisDevice();
            if (next) setState({ ...state, devices: next });
            setThisEndpoint(null);
            toast.success("Notifications désactivées sur cet appareil");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Les notifications n'ont pas pu être désactivées",
            );
        } finally {
            setBusy(null);
        }
    };

    const remove = async (endpoint: string) => {
        try {
            setState({ ...state, devices: await removeDevice(endpoint) });
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "L'appareil n'a pas pu être retiré",
            );
        }
    };

    const test = async () => {
        setBusy("test");
        try {
            await sendTestPush();
            toast.success(
                "Test envoyé. Il devrait arriver dans quelques secondes.",
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Le test n'a pas pu être envoyé",
            );
        } finally {
            setBusy(null);
        }
    };

    let hint: string;
    if (thisDeviceOn) {
        hint =
            "Activé sur cet appareil. Les nouvelles annonces arrivent en notification.";
    } else if (support === "needs-install") {
        hint =
            "Sur iPhone et iPad, ajoute d'abord SnipAlert à l'écran d'accueil (Partager, puis Sur l'écran d'accueil) et ouvre-le depuis là.";
    } else if (support === "unsupported") {
        hint = "Ce navigateur ne gère pas les notifications.";
    } else if (permission === "denied") {
        hint =
            "Les notifications de SnipAlert sont bloquées. Autorise-les dans les réglages de ton appareil, puis réessaie.";
    } else {
        hint =
            "Reçois les nouvelles annonces en notification sur cet appareil.";
    }

    return (
        <div
            className="border-border/80 bg-muted/25 grid gap-3 rounded-lg border p-3"
            data-testid="push-notifications-panel"
        >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <Label className="text-sm">
                        Notifications sur téléphone et ordinateur
                    </Label>
                    <p className="text-muted-foreground flex items-start gap-1.5 text-[12px]">
                        {thisDeviceOn && (
                            <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        )}
                        {hint}
                    </p>
                </div>
                <div className="flex shrink-0 gap-2">
                    {devices.length > 0 && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={test}
                            disabled={busy !== null}
                            className="gap-2"
                        >
                            <Send className="h-4 w-4" />
                            {busy === "test" ? "Envoi…" : "Tester"}
                        </Button>
                    )}
                    {thisDeviceOn ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={turnOff}
                            disabled={busy !== null}
                        >
                            {busy === "off" ? "Désactivation…" : "Désactiver"}
                        </Button>
                    ) : (
                        support === "supported" &&
                        permission !== "denied" && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={turnOn}
                                disabled={busy !== null}
                                className="gap-2"
                            >
                                <BellRing className="h-4 w-4" />
                                {busy === "on" ? "Activation…" : "Activer"}
                            </Button>
                        )
                    )}
                </div>
            </div>

            {devices.length > 0 && (
                <ul
                    className="grid gap-1.5"
                    aria-label="Appareils avec notifications"
                >
                    {devices.map((device) => (
                        <li
                            key={device.endpoint}
                            className="border-border/80 bg-background flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[12px]"
                        >
                            <span className="flex items-center gap-2">
                                <Smartphone className="text-muted-foreground h-3.5 w-3.5" />
                                {device.label}
                                <span className="text-muted-foreground">
                                    {device.endpoint === thisEndpoint
                                        ? "(cet appareil)"
                                        : `added ${new Date(
                                              device.createdAt,
                                          ).toLocaleDateString()}`}
                                </span>
                            </span>
                            {device.endpoint !== thisEndpoint && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    title={`Retirer ${device.label}`}
                                    aria-label={`Retirer ${device.label}`}
                                    onClick={() => remove(device.endpoint)}
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
