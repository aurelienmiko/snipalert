"use client";

import { useState } from "react";
import { CountryFilterPicker } from "@/components/monitors/country-filter-picker";
import { RegionPicker } from "@/components/monitors/region-picker";
import { getRegionFlags } from "@/lib/regions";
import { cn } from "@/lib/utils";

/**
 * Both country choices of an alert in one place: the Vinted site that is
 * searched, and the countries its items may be sent from (none means all).
 */
export function CountryField({
    region,
    onRegionChange,
    origins,
    onOriginsChange,
}: {
    region: string;
    onRegionChange: (region: string) => void;
    origins: string[];
    onOriginsChange: (origins: string[]) => void;
}) {
    const [isChoosing, setIsChoosing] = useState(false);
    const isLimited = isChoosing || origins.length > 0;

    return (
        <fieldset
            data-testid="location-filter-field"
            className="space-y-4 rounded-lg border p-3 sm:p-4"
        >
            <legend className="px-1 text-[13px] font-semibold">Pays</legend>
            <input type="hidden" name="region" value={region} />
            <input
                type="hidden"
                name="allowed_countries"
                value={origins.join(",")}
            />

            <div className="space-y-2">
                <p className="text-[13px] font-medium">
                    Ton Vinted, là où tu achètes
                </p>
                <RegionPicker selected={region} onChange={onRegionChange} />
            </div>

            <div className="space-y-2.5">
                <p id="origin-label" className="text-[13px] font-medium">
                    D&apos;où viennent les articles ?
                </p>
                <div
                    role="group"
                    aria-labelledby="origin-label"
                    className="bg-muted grid grid-cols-2 gap-1 rounded-lg p-1"
                >
                    {[
                        { label: "Tous les pays", limited: false },
                        { label: "Pays au choix", limited: true },
                    ].map((option) => (
                        <button
                            key={option.label}
                            type="button"
                            aria-pressed={isLimited === option.limited}
                            onClick={() => {
                                setIsChoosing(option.limited);
                                if (!option.limited) onOriginsChange([]);
                            }}
                            className={cn(
                                "focus-visible:ring-ring min-h-9 rounded-md px-3 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                                isLimited === option.limited
                                    ? "bg-card shadow-sm"
                                    : "text-muted-foreground hover:text-foreground",
                            )}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
                {isLimited ? (
                    <>
                        <CountryFilterPicker
                            selected={origins}
                            onChange={onOriginsChange}
                        />
                        <p className="text-muted-foreground text-[12px]">
                            {origins.length > 0
                                ? `Seulement les articles envoyés depuis : ${getRegionFlags(origins.join(",")).join(" ")}`
                                : "Choisis un ou plusieurs pays. Sans choix, tu reçois tout."}
                        </p>
                    </>
                ) : (
                    <p className="text-muted-foreground text-[12px]">
                        Tu reçois aussi les articles d&apos;autres pays que
                        Vinted propose sur ton site.
                    </p>
                )}
            </div>
        </fieldset>
    );
}
