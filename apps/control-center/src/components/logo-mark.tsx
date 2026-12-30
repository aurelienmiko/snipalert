import { cn } from "@/lib/utils";

/** The SnipAlert mark: a bell inside a viewfinder, on an ink tile. */
export function LogoMark({ className }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-lg bg-[#14161f] dark:bg-[#262936]",
                className,
            )}
        >
            <svg viewBox="0 0 64 64" fill="none" className="size-[78%]">
                <circle
                    cx="32"
                    cy="32"
                    r="24"
                    stroke="#ff6a2b"
                    strokeWidth="5"
                    strokeDasharray="27.7 10"
                    strokeDashoffset="-5"
                />
                <path
                    d="M32 2v11M32 51v11M2 32h11M51 32h11"
                    stroke="#ff6a2b"
                    strokeWidth="5"
                    strokeLinecap="round"
                />
                <path
                    d="M32 19.5c-5.4 0-8.4 4-8.4 8.8v5.6l-2.6 4.3h22l-2.6-4.3v-5.6c0-4.8-3-8.8-8.4-8.8Z"
                    fill="#fff"
                />
                <path d="M28.3 40.6a3.7 3.7 0 0 0 7.4 0Z" fill="#fff" />
            </svg>
        </span>
    );
}

/** The SnipAlert wordmark. Set the size with a text-* class. */
export function BrandName({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                "font-brand inline-flex items-center gap-[0.14em] leading-none font-extrabold tracking-[-0.045em]",
                className,
            )}
        >
            Snip
            <span className="rounded-[0.3em] bg-[#ff6a2b] px-[0.28em] pt-[0.1em] pb-[0.2em] text-[#14161f]">
                Alert
            </span>
        </span>
    );
}
