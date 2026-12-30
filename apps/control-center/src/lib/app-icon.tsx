import { ImageResponse } from "next/og";

const BACKGROUND = "#14161f";
const FOREGROUND = "#ffffff";

/**
 * Renders the Vintrack mark as a square PNG. Maskable icons fill the
 * whole canvas so launchers can crop them; the mark already sits inside the
 * maskable safe zone.
 */
export function renderAppIcon(size: number, { maskable = false } = {}) {
    return new ImageResponse(
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            width={size}
            height={size}
        >
            <rect
                width="64"
                height="64"
                rx={maskable ? 0 : 14}
                fill={BACKGROUND}
            />
            <g transform="translate(9.6 9.6) scale(0.7)">
                <circle
                    cx="32"
                    cy="32"
                    r="24"
                    fill="none"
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
                    fill={FOREGROUND}
                />
                <path d="M28.3 40.6a3.7 3.7 0 0 0 7.4 0Z" fill={FOREGROUND} />
            </g>
        </svg>,
        { width: size, height: size },
    );
}
