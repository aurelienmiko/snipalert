"use client";

import { useState } from "react";

const euros = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
});

/** Simple arithmetic on the visitor's own numbers, not an earnings claim. */
export function MarginCalculator() {
    const [sales, setSales] = useState(6);
    const [margin, setMargin] = useState(40);

    return (
        <div className="grid gap-8 rounded-3xl bg-[#14161f] p-7 text-white sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div className="space-y-8">
                <label className="block">
                    <span className="flex items-baseline justify-between gap-4 text-[17px]">
                        Reventes par mois
                        <strong className="font-brand text-2xl font-extrabold">
                            {sales}
                        </strong>
                    </span>
                    <input
                        type="range"
                        min={1}
                        max={40}
                        value={sales}
                        onChange={(event) =>
                            setSales(event.target.valueAsNumber)
                        }
                        className="mt-3 h-11 w-full accent-[#ff6a2b]"
                    />
                </label>
                <label className="block">
                    <span className="flex items-baseline justify-between gap-4 text-[17px]">
                        Marge moyenne par revente
                        <strong className="font-brand text-2xl font-extrabold">
                            {euros.format(margin)}
                        </strong>
                    </span>
                    <input
                        type="range"
                        min={5}
                        max={150}
                        step={5}
                        value={margin}
                        onChange={(event) =>
                            setMargin(event.target.valueAsNumber)
                        }
                        className="mt-3 h-11 w-full accent-[#ff6a2b]"
                    />
                </label>
            </div>
            <div aria-live="polite">
                <p className="text-[17px] text-[#d3d6e0]">
                    Ta marge sur un mois
                </p>
                <p className="font-brand text-6xl leading-tight font-extrabold tracking-[-0.04em] text-[#ff6a2b] sm:text-7xl">
                    {euros.format(sales * margin)}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#d3d6e0]">
                    Calcul simple à partir de tes chiffres, avant frais et
                    impôts. Ce n&apos;est pas une promesse de gain.
                </p>
            </div>
        </div>
    );
}
