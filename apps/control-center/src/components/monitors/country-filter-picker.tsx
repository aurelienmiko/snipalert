"use client";

import { REGIONS_BY_USE } from "@/components/monitors/region-picker";

interface CountryFilterPickerProps {
    selected: string[];
    onChange: (selected: string[]) => void;
}

export function CountryFilterPicker({
    selected,
    onChange,
}: CountryFilterPickerProps) {
    const toggleRegion = (code: string) => {
        if (selected.includes(code)) {
            onChange(selected.filter((c) => c !== code));
        } else {
            onChange([...selected, code]);
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            {REGIONS_BY_USE.map((region) => {
                const isSelected = selected.includes(region.code);
                return (
                    <button
                        type="button"
                        key={region.code}
                        aria-pressed={isSelected}
                        className={`focus-visible:ring-ring inline-flex min-h-9 max-w-full min-w-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none sm:min-h-0 ${
                            isSelected
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background text-muted-foreground border-input hover:bg-muted"
                        }`}
                        onClick={() => toggleRegion(region.code)}
                    >
                        <span className="shrink-0">{region.flag}</span>
                        <span className="min-w-0 break-words">
                            {region.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
