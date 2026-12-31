import {
    Footprints,
    Gamepad2,
    Shirt,
    type LucideIcon,
    ShoppingBag,
} from "lucide-react";
import { LogoMark } from "@/components/logo-mark";

const notifications: {
    alert: string;
    text: string;
    detail: string;
    time: string;
    icon: LucideIcon;
    tile: string;
}[] = [
    {
        alert: "Veste Carhartt",
        text: "45 €, taille L",
        detail: "30 % sous le marché",
        time: "maintenant",
        icon: Shirt,
        tile: "from-[#d8a867] to-[#94602b]",
    },
    {
        alert: "Dunk Low 42",
        text: "62 €, très bon état",
        detail: "Vendeur 4,9 sur 5",
        time: "il y a 2 min",
        icon: Footprints,
        tile: "from-[#7fb3e8] to-[#3568a8]",
    },
    {
        alert: "Sac à main cuir",
        text: "28 €, bon état",
        detail: "Nouvelle annonce",
        time: "il y a 5 min",
        icon: ShoppingBag,
        tile: "from-[#e59aa8] to-[#a64861]",
    },
    {
        alert: "Switch OLED",
        text: "145 €, bon état",
        detail: "24 % sous le marché",
        time: "il y a 9 min",
        icon: Gamepad2,
        tile: "from-[#8fd0b4] to-[#2f7f62]",
    },
];

/** A phone lock screen with example alerts. */
export function PhoneNotifications() {
    return (
        <figure className="mx-auto w-full max-w-[22rem]">
            <div className="rounded-[3.25rem] bg-[#0b0c10] p-2.5 shadow-[0_30px_60px_-25px_rgba(20,22,31,0.55)]">
                <div className="relative overflow-hidden rounded-[2.65rem] bg-[linear-gradient(165deg,#ffb184_0%,#e8647a_38%,#7a4fc0_72%,#27357f_100%)] px-3 pt-4 pb-9 text-white">
                    <div
                        aria-hidden="true"
                        className="mx-auto h-6 w-24 rounded-full bg-[#0b0c10]"
                    />
                    <p className="mt-7 text-center text-[15px] font-semibold">
                        jeudi 14 mai
                    </p>
                    <p className="text-center text-7xl leading-none font-semibold tracking-tight tabular-nums">
                        18:42
                    </p>
                    <ul className="mt-9 space-y-2">
                        {notifications.map(
                            ({
                                alert,
                                text,
                                detail,
                                time,
                                icon: Icon,
                                tile,
                            }) => (
                                <li
                                    key={alert}
                                    className="flex items-center gap-2.5 rounded-[1.35rem] bg-white/85 p-3 text-[#14161f] backdrop-blur-xl"
                                >
                                    <LogoMark className="size-10 rounded-[0.7rem] dark:bg-[#14161f]" />
                                    <div className="min-w-0 flex-1 text-[14px] leading-[1.3]">
                                        <p className="flex items-baseline justify-between gap-2">
                                            <strong className="truncate font-semibold">
                                                {alert}
                                            </strong>
                                            <span className="shrink-0 text-[12px] text-[#4b4e5c]">
                                                {time}
                                            </span>
                                        </p>
                                        <p className="truncate">{text}</p>
                                        <p className="truncate">{detail}</p>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${tile}`}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                </li>
                            ),
                        )}
                    </ul>
                </div>
            </div>
            <figcaption className="text-muted-foreground mt-4 text-center text-sm">
                Exemples d&apos;alertes
            </figcaption>
        </figure>
    );
}
