"use client";

import { useEffect, useState } from "react";
import { BellRing, Share, Smartphone, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    INSTALL_PROMPT_EVENT,
    currentSubscription,
    fetchPushState,
    isIOS,
    isStandalone,
    promptInstall,
    pushSupport,
    subscribeThisDevice,
} from "@/components/pwa/push-client";

type Mode = "install-prompt" | "install-ios" | "enable-push";

const DISMISSED_KEY = "vintrack:app-card-dismissed";

function dismissed(mode: Mode) {
    try {
        return localStorage.getItem(`${DISMISSED_KEY}:${mode}`) === "1";
    } catch {
        return false;
    }
}

function isPhoneSized() {
    return window.matchMedia("(max-width: 1024px) and (pointer: coarse)")
        .matches;
}

async function detectMode(): Promise<{
    mode: Mode | null;
    publicKey: string | null;
}> {
    if (isStandalone()) {
        if (
            pushSupport() !== "supported" ||
            Notification.permission === "denied"
        ) {
            return { mode: null, publicKey: null };
        }
        const state = await fetchPushState().catch(() => null);
        if (!state?.configured || !state.publicKey)
            return { mode: null, publicKey: null };
        const subscription = await currentSubscription();
        const on = state.devices.some(
            (device) => device.endpoint === subscription?.endpoint,
        );
        return { mode: on ? null : "enable-push", publicKey: state.publicKey };
    }
    if (!isPhoneSized()) return { mode: null, publicKey: null };
    if (window.__vintrackInstallPrompt)
        return { mode: "install-prompt", publicKey: null };
    if (isIOS()) return { mode: "install-ios", publicKey: null };
    return { mode: null, publicKey: null };
}

export function InstallAppCard() {
    const [mode, setMode] = useState<Mode | null>(null);
    const [publicKey, setPublicKey] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const update = async () => {
            const next = await detectMode();
            if (cancelled) return;
            setPublicKey(next.publicKey);
            setMode(next.mode && !dismissed(next.mode) ? next.mode : null);
        };
        void update();
        window.addEventListener(INSTALL_PROMPT_EVENT, update);
        return () => {
            cancelled = true;
            window.removeEventListener(INSTALL_PROMPT_EVENT, update);
        };
    }, []);

    if (!mode) return null;

    const dismiss = () => {
        try {
            localStorage.setItem(`${DISMISSED_KEY}:${mode}`, "1");
        } catch {
            // Private mode: the card simply comes back next visit.
        }
        setMode(null);
    };

    const install = async () => {
        setBusy(true);
        try {
            if (await promptInstall()) setMode(null);
        } finally {
            setBusy(false);
        }
    };

    const enablePush = async () => {
        if (!publicKey) return;
        setBusy(true);
        try {
            await subscribeThisDevice(publicKey);
            toast.success("Notifications activées sur cet appareil");
            setMode(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Les notifications n'ont pas pu être activées",
            );
        } finally {
            setBusy(false);
        }
    };

    const content = {
        "install-prompt": {
            icon: Smartphone,
            title: "Installe SnipAlert sur ton téléphone",
            body: "Ouvre-le depuis ton écran d'accueil, en plein écran, comme une application.",
        },
        "install-ios": {
            icon: Smartphone,
            title: "Ajoute SnipAlert à ton écran d'accueil",
            body: null,
        },
        "enable-push": {
            icon: BellRing,
            title: "Reçois les nouvelles annonces en notification",
            body: "Active les notifications pour être prévenu sur ce téléphone, même quand SnipAlert est fermé.",
        },
    }[mode];
    const Icon = content.icon;

    return (
        <aside
            aria-labelledby="install-app-card-title"
            data-testid="install-app-card"
            className="bg-card text-card-foreground relative rounded-xl border p-4"
        >
            <button
                type="button"
                aria-label={
                    mode === "enable-push"
                        ? "Fermer ce conseil"
                        : "Fermer ce conseil"
                }
                onClick={dismiss}
                className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring absolute top-1 right-1 flex size-11 items-center justify-center rounded-lg focus-visible:ring-2 focus-visible:outline-none"
            >
                <X aria-hidden="true" className="size-4" />
            </button>
            <div className="flex items-start gap-3">
                <div className="bg-muted text-foreground mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <Icon aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1 pr-8">
                    <h2
                        id="install-app-card-title"
                        className="text-base font-semibold tracking-tight"
                    >
                        {content.title}
                    </h2>
                    {mode === "install-ios" ? (
                        <p className="text-muted-foreground mt-1.5 text-sm leading-6">
                            Dans Safari, touche{" "}
                            <Share
                                aria-label="Partager"
                                className="inline size-4 align-text-bottom"
                            />{" "}
                            Partager, puis{" "}
                            <strong>Sur l&apos;écran d&apos;accueil</strong>.
                            Ouvre ensuite SnipAlert depuis là pour activer les
                            notifications.
                        </p>
                    ) : (
                        <p className="text-muted-foreground mt-1.5 text-sm leading-6">
                            {content.body}
                        </p>
                    )}
                    {mode !== "install-ios" && (
                        <Button
                            className="mt-3 min-h-11 w-full sm:w-auto"
                            onClick={
                                mode === "install-prompt" ? install : enablePush
                            }
                            disabled={busy}
                        >
                            {mode === "install-prompt"
                                ? "Installer l'application"
                                : "Activer les notifications"}
                        </Button>
                    )}
                </div>
            </div>
        </aside>
    );
}
