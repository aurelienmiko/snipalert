"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

type ActiveFilterFieldProps = {
    active: boolean;
    summary: string;
    children: ReactNode;
    testId?: string;
};

export function formatFilterCount(
    count: number,
    singular: string,
    plural = `${singular}s`,
) {
    return `${count} ${count === 1 ? singular : plural}`;
}

export function formatPriceFilterSummary(
    priceMin: string,
    priceMax: string,
    currencyCode: string,
) {
    const min = priceMin.trim();
    const max = priceMax.trim();

    if (min && max) return `${min}–${max} ${currencyCode}`;
    if (min) return `Dès ${min} ${currencyCode}`;
    if (max) return `Jusqu'à ${max} ${currencyCode}`;
    return "";
}

export function ActiveFilterField({
    active,
    summary,
    children,
    testId,
}: ActiveFilterFieldProps) {
    return (
        <div
            data-testid={testId}
            data-state={active ? "active" : "inactive"}
            className={cn(
                "rounded-xl transition-[border-color,background-color] duration-200",
                active
                    ? "border-primary/40 bg-primary/5 border p-3 sm:p-4"
                    : "",
            )}
        >
            <div
                className={cn(
                    "grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out",
                    active
                        ? "mb-3 grid-rows-[1fr] opacity-100"
                        : "mb-0 grid-rows-[0fr] opacity-0",
                )}
                aria-hidden={!active}
            >
                <div className="overflow-hidden">
                    <div className="border-primary/30 bg-primary/10 text-primary dark:text-primary flex min-h-7 items-center justify-between gap-3 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-sm">
                        <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="size-3.5" /> Active
                        </span>
                        <span className="text-foreground min-w-0 truncate text-right tracking-normal normal-case">
                            {summary}
                        </span>
                    </div>
                </div>
            </div>
            {children}
        </div>
    );
}
