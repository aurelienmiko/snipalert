"use client";

import { REGIONS } from "@/lib/regions";

/** The countries people pick most come first. */
const COMMON = ["fr", "be", "de", "it", "es"];
const common = COMMON.flatMap((code) =>
    REGIONS.filter((region) => region.code === code),
);
const others = REGIONS.filter((region) => !COMMON.includes(region.code)).sort(
    (a, b) => a.label.localeCompare(b.label, "fr"),
);

export const REGIONS_BY_USE = [...common, ...others];

export function RegionPicker({
    selected,
    onChange,
}: {
    selected: string;
    onChange: (code: string) => void;
}) {
    return (
        <select
            aria-label="Pays Vinted"
            data-testid="region-picker"
            value={selected}
            onChange={(event) => onChange(event.target.value)}
            className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
        >
            {[common, others].map((regions, index) => (
                <optgroup
                    key={index}
                    label={index === 0 ? "Les plus utilisés" : "Autres pays"}
                >
                    {regions.map((region) => (
                        <option key={region.code} value={region.code}>
                            {region.flag} {region.label}
                        </option>
                    ))}
                </optgroup>
            ))}
        </select>
    );
}
