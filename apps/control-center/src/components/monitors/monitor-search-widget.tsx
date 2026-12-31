"use client";

import type { ReactNode } from "react";
import { SearchField } from "@/components/search-field";
import { cn } from "@/lib/utils";

type MonitorScope = "all" | "active" | "paused";

export function MonitorSearchWidget({
    query,
    onQueryChange,
    scope,
    onScopeChange,
    totalCount,
    activeCount,
    pausedCount,
    children,
}: {
    query: string;
    onQueryChange: (query: string) => void;
    scope: MonitorScope;
    onScopeChange: (scope: MonitorScope) => void;
    totalCount: number;
    activeCount: number;
    pausedCount: number;
    children: ReactNode;
}) {
    return (
        <section aria-label="Chercher une alerte" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <SearchField
                    value={query}
                    onChange={onQueryChange}
                    label="Chercher une alerte"
                    clearLabel="Effacer la recherche"
                    closeLabel="Fermer la recherche"
                    placeholder="Nom, mot-clé ou pays"
                    className="md:max-w-md md:flex-1"
                />
                <div
                    role="group"
                    aria-label="Filtrer les alertes par état"
                    className="border-border/60 bg-card flex flex-wrap gap-0.5 rounded-lg border p-0.5 max-md:grow md:shrink-0"
                >
                    {(
                        [
                            ["all", "Toutes", totalCount],
                            ["active", "Actives", activeCount],
                            ["paused", "En pause", pausedCount],
                        ] as const
                    ).map(([value, label, count]) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={scope === value}
                            onClick={() => onScopeChange(value)}
                            className={cn(
                                "ui-action flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 sm:px-3",
                                scope === value
                                    ? "bg-primary text-primary-foreground shadow-xs"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {label}
                            <span className="text-xs tabular-nums opacity-80">
                                {count}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
            {children}
        </section>
    );
}
