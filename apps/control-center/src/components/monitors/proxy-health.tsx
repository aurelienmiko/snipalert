"use client";

import {
    createContext,
    useContext,
    useEffect,
    type ReactNode,
    useState,
    type ElementType,
} from "react";
import {
    AlertTriangle,
    CheckCircle2,
    Clock3,
    LoaderCircle,
    PauseCircle,
    Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type MonitorHealth = {
    monitor_id: number;
    total_checks: number;
    total_errors: number;
    consecutive_errors: number;
    last_error?: string;
    last_error_code?: string;
    proxy_state?: string;
    runtime_state?: "starting" | "running" | "degraded" | "waiting_for_pool";
    state_since?: string;
    last_success_at?: string;
    effective_interval_ms?: number;
    retry_at?: string;
    proxy_label?: string;
    updated_at: string;
};

type RuntimeState = "starting" | "running" | "degraded" | "waiting";

type StatusPresentation = {
    label: string;
    compactLabel: string;
    description: string;
    icon: ElementType;
    statusClass: string;
    iconClass: string;
};

const runtimePresentations: Record<RuntimeState, StatusPresentation> = {
    running: {
        label: "En marche",
        compactLabel: "En marche",
        description:
            "Tout fonctionne, les nouvelles annonces arrivent en direct.",
        icon: CheckCircle2,
        statusClass: "text-emerald-700 dark:text-emerald-400",
        iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    starting: {
        label: "Démarrage",
        compactLabel: "Démarrage",
        description: "Première vérification en préparation.",
        icon: LoaderCircle,
        statusClass: "text-sky-700 dark:text-sky-400",
        iconClass: "animate-spin text-sky-600 dark:text-sky-400",
    },
    waiting: {
        label: "En attente de connexion",
        compactLabel: "En attente",
        description:
            "L'alerte reste active et reprend toute seule dès que possible.",
        icon: Clock3,
        statusClass: "text-amber-700 dark:text-amber-400",
        iconClass: "text-amber-600 dark:text-amber-400",
    },
    degraded: {
        label: "Ralentissement temporaire",
        compactLabel: "Ralentie",
        description:
            "Certaines vérifications ont du retard. Elles sont relancées toutes seules, tu n'as rien à faire.",
        icon: AlertTriangle,
        statusClass: "text-orange-700 dark:text-orange-400",
        iconClass: "text-orange-600 dark:text-orange-400",
    },
};

export function resolveMonitorRuntimeState(
    health?: MonitorHealth | null,
): RuntimeState {
    switch (health?.runtime_state) {
        case "waiting_for_pool":
            return "waiting";
        case "degraded":
            return "degraded";
        case "running":
            return "running";
        case "starting":
            return "starting";
    }

    // Older workers only reported proxy/error fields. Use those as a fallback,
    // but never let stale counters override an explicit runtime state.
    if (health?.proxy_state === "waiting_for_proxy") return "waiting";
    if (
        health?.proxy_state === "unavailable" ||
        health?.consecutive_errors === -1 ||
        (health?.consecutive_errors ?? 0) >= 3
    ) {
        return "degraded";
    }
    return "starting";
}

function runtimePresentation(health?: MonitorHealth | null) {
    return runtimePresentations[resolveMonitorRuntimeState(health)];
}

function formatTimestamp(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "recently";
    return new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    }).format(date);
}

function formatInterval(value?: number) {
    if (!value || value <= 0) return null;
    if (value < 1_000) return `toutes les ${Math.round(value)} ms`;
    const seconds = value / 1_000;
    return `toutes les ${Number.isInteger(seconds) ? seconds : seconds.toFixed(1)} s`;
}

function runtimeStatusTitle(
    health: MonitorHealth | null | undefined,
    presentation: StatusPresentation,
) {
    const details = [presentation.description];
    if (health?.last_success_at) {
        details.push(
            `Dernière réussite ${formatTimestamp(health.last_success_at)}`,
        );
    }
    if (health?.retry_at && resolveMonitorRuntimeState(health) !== "running") {
        details.push(`Prochain essai ${formatTimestamp(health.retry_at)}`);
    }
    const interval = formatInterval(health?.effective_interval_ms);
    if (interval) details.push(interval);
    return details.join(" · ");
}

export function getMonitorStatusDescription(
    status: string,
    health?: MonitorHealth | null,
) {
    if (status === "active")
        return runtimeStatusTitle(health, runtimePresentation(health));
    switch (status) {
        case "maintenance_paused":
            return "Alerte en pause pendant la maintenance. Relance-la quand elle sera terminée.";
        case "inactivity_paused":
            return "Alerte mise en pause car ton compte était inactif. Relance-la quand tu veux.";
        case "error":
            return "Alerte en pause à cause d'un problème de connexion à Vinted.";
        default:
            return "Alerte en pause. Relance-la pour recevoir de nouvelles annonces.";
    }
}

export function MonitorRuntimeStatus({
    health,
    compact = false,
    className,
    indicator = "icon",
}: {
    health?: MonitorHealth | null;
    compact?: boolean;
    className?: string;
    indicator?: "icon" | "dot";
}) {
    const presentation = runtimePresentation(health);
    const Icon = presentation.icon;

    return (
        <span
            role="status"
            data-runtime-state={resolveMonitorRuntimeState(health)}
            title={runtimeStatusTitle(health, presentation)}
            className={cn(
                "inline-flex max-w-full min-w-0 items-center gap-1.5 text-[11px] leading-none font-medium",
                presentation.statusClass,
                className,
            )}
        >
            {indicator === "dot" ? (
                <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-current"
                />
            ) : (
                <Icon
                    className={cn("size-3 shrink-0", presentation.iconClass)}
                />
            )}
            <span className="truncate">
                {compact ? presentation.compactLabel : presentation.label}
            </span>
        </span>
    );
}

export function MonitorLifecycleStatus({
    status,
    health,
    compact = false,
    className,
    indicator = "icon",
}: {
    status: string;
    health?: MonitorHealth | null;
    compact?: boolean;
    className?: string;
    indicator?: "icon" | "dot";
}) {
    if (status === "active") {
        return (
            <MonitorRuntimeStatus
                health={health}
                compact={compact}
                className={className}
                indicator={indicator}
            />
        );
    }

    const states: Record<
        string,
        { label: string; icon: ElementType; className: string }
    > = {
        maintenance_paused: {
            label: "Maintenance",
            icon: Wrench,
            className: "text-violet-700 dark:text-violet-400",
        },
        inactivity_paused: {
            label: "Inactive",
            icon: Clock3,
            className: "text-amber-700 dark:text-amber-400",
        },
        error: {
            label: "Erreur de connexion",
            icon: AlertTriangle,
            className: "text-red-700 dark:text-red-400",
        },
        paused: {
            label: "En pause",
            icon: PauseCircle,
            className: "text-muted-foreground",
        },
    };
    const presentation = states[status] ?? states.paused;
    const Icon = presentation.icon;

    return (
        <span
            role="status"
            className={cn(
                "inline-flex max-w-full min-w-0 items-center gap-1.5 text-[11px] leading-none font-medium",
                presentation.className,
                className,
            )}
        >
            {indicator === "dot" ? (
                <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-current"
                />
            ) : (
                <Icon className="size-3 shrink-0" />
            )}
            <span className="truncate">{presentation.label}</span>
        </span>
    );
}

type HealthMap = Record<number, MonitorHealth>;
const HealthContext = createContext<HealthMap>({});

function useHealthMap(enabled: boolean) {
    const [health, setHealth] = useState<HealthMap>({});
    useEffect(() => {
        if (!enabled) return;
        let timer: number;
        let request: AbortController | undefined;
        async function refresh() {
            const controller = new AbortController();
            request = controller;
            try {
                const response = await fetch("/api/monitors/health", {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (response.ok) {
                    const data: HealthMap = await response.json();
                    if (!controller.signal.aborted) setHealth(data);
                }
            } catch {
                // Keep the last known state until the next successful check.
            } finally {
                if (!controller.signal.aborted)
                    timer = window.setTimeout(refresh, 10_000);
            }
        }
        function sync() {
            window.clearTimeout(timer);
            request?.abort();
            if (!document.hidden) timer = window.setTimeout(refresh, 0);
        }
        sync();
        document.addEventListener("visibilitychange", sync);
        return () => {
            document.removeEventListener("visibilitychange", sync);
            window.clearTimeout(timer);
            request?.abort();
        };
    }, [enabled]);
    return health;
}

// Keep polling updates local to the status indicators, outside the dashboard render.
export function MonitorHealthProvider({
    enabled,
    children,
}: {
    enabled: boolean;
    children: ReactNode;
}) {
    const health = useHealthMap(enabled);
    return (
        <HealthContext.Provider value={health}>
            {children}
        </HealthContext.Provider>
    );
}

export function useMonitorHealth(monitorId: number) {
    return useContext(HealthContext)[monitorId];
}

export function ProxyHealthCard({
    monitorId,
    className,
}: {
    monitorId: number;
    className?: string;
}) {
    const health = useHealthMap(true)[monitorId];
    return (
        <MonitorRuntimeStatus health={health} compact className={className} />
    );
}
