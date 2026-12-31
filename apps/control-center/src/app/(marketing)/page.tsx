import { auth } from "@/auth";
import { absoluteMarketingUrl, buildMarketingMetadata } from "@/lib/seo";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { readBillingConfig } from "@/lib/billing.server";
import { PLANS, PREMIUM_PRICE_LABEL } from "@/lib/plans";
import { MarginCalculator } from "@/components/marketing/margin-calculator";
import { PhoneNotifications } from "@/components/marketing/phone-notifications";
import {
    Bell,
    BellRing,
    Check,
    Footprints,
    Gamepad2,
    Globe,
    Plus,
    Search,
    Shirt,
    SlidersHorizontal,
    Star,
    TrendingDown,
    TriangleAlert,
    Wallet,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "Alerte Vinted et bot de surveillance des annonces | SnipAlert",
        description:
            "Crée une alerte Vinted gratuite et trouve les bonnes affaires avant les autres. Notifications sur téléphone, Telegram et Discord, sans connecter ton compte.",
        path: "/",
    });
}

const alerts = [
    { name: "Veste Carhartt", limit: "taille L, moins de 60 €" },
    { name: "Dunk Low 42", limit: "moins de 80 €" },
    { name: "Switch OLED", limit: "moins de 170 €" },
];

const listings = [
    {
        title: "Veste Carhartt Detroit, taille L",
        condition: "Très bon état",
        price: "45 €",
        time: "à l'instant",
        badge: "30 % sous le marché",
        tone: "bg-emerald-600/12 text-emerald-800 dark:text-emerald-300",
        icon: Shirt,
        tile: "bg-[#f1dcc0] text-[#7a4b1c]",
    },
    {
        title: "Nike Dunk Low, pointure 42",
        condition: "Bon état",
        price: "62 €",
        time: "il y a 2 min",
        badge: "Similaires : 55 à 80 €",
        tone: "bg-muted text-muted-foreground",
        icon: Footprints,
        tile: "bg-[#d3e4f7] text-[#28558c]",
    },
    {
        title: "Switch OLED blanche",
        condition: "Neuf avec étiquette",
        price: "40 €",
        time: "il y a 6 min",
        badge: "À vérifier",
        tone: "bg-amber-500/18 text-amber-900 dark:text-amber-300",
        icon: Gamepad2,
        tile: "bg-[#d2ecdf] text-[#22664d]",
    },
];

const categories = [
    "Vêtements",
    "Sneakers",
    "Sacs et accessoires",
    "Enfants",
    "Jeux vidéo",
    "Téléphones",
    "Livres",
    "Maison",
];

const steps = [
    {
        title: "Dis ce que tu cherches",
        copy: "Une marque, ta taille, un prix maximum. Tu peux même coller le lien d'une recherche Vinted.",
    },
    {
        title: "Laisse tourner",
        copy: "SnipAlert vérifie les nouvelles annonces jour et nuit, même quand ton téléphone est verrouillé.",
    },
    {
        title: "Achète le premier",
        copy: "L'alerte arrive avec le prix et l'état. Tu la touches, l'annonce s'ouvre, tu décides.",
    },
];

const comparison = [
    ["Quand ça cherche", "Quand tu y penses", "Jour et nuit"],
    ["Vitesse", "Quand tu actualises", "Toutes les 10 s en Premium"],
    ["Prix du marché", "À comparer toi-même", "Estimé pour toi"],
    ["Annonces douteuses", "À repérer toi-même", "Signalées"],
    ["Tes marges", "Dans un tableur", "Calculées pour toi"],
] as const;

const classics = [
    {
        icon: BellRing,
        title: "Des alertes quasi instantanées",
        copy: "Avec Premium, Vinted est vérifié toutes les 10 secondes. Tu es prévenu sur ton téléphone, ton ordinateur, Telegram ou Discord.",
        tone: "bg-[#ff6a2b] text-[#14161f]",
    },
    {
        icon: SlidersHorizontal,
        title: "Tous les filtres",
        copy: "Marque, taille, couleur, état, catégorie, prix. Et les mots que tu ne veux pas voir.",
    },
    {
        icon: Search,
        title: "Ta recherche en un lien",
        copy: "Copie le lien de ta recherche Vinted : les filtres se remplissent tout seuls.",
    },
    {
        icon: Star,
        title: "Des vendeurs fiables",
        copy: "Choisis une note minimum et masque les vendeurs que tu ne veux plus voir.",
    },
    {
        icon: TrendingDown,
        title: "Les baisses de prix",
        copy: "Un article trop cher ? Mets-le en suivi, tu es prévenu quand il baisse.",
    },
    {
        icon: Globe,
        title: "Pas seulement la France",
        copy: "Vinted France, mais aussi Belgique, Italie, Espagne, Allemagne et 17 autres pays.",
    },
    {
        icon: Bell,
        title: "Tranquille la nuit",
        copy: "Coupe les notifications aux heures où tu dors. Elles reprennent toutes seules.",
    },
    {
        icon: Wallet,
        title: "Tes ventes au clair",
        copy: "Achats, stock, ventes et bénéfice de chaque article, au même endroit.",
        tone: "bg-[#14161f] text-white",
    },
];

const questions = [
    {
        question: "C'est quoi un bot Vinted ?",
        answer: "C'est un programme qui fait une tâche répétitive à ta place sur Vinted. SnipAlert est un bot d'alerte : il surveille les nouvelles annonces et te prévient. Il n'achète rien et n'envoie aucun message à ta place.",
    },
    {
        question: "L'alerte Vinted est-elle gratuite ?",
        answer: "Oui. L'offre Free te donne une alerte active, sans carte bancaire. Premium permet d'en avoir 20, vérifiées plus souvent.",
    },
    {
        question: "Dois-je connecter mon compte Vinted ?",
        answer: "Non. Les alertes fonctionnent sans accès à ton compte, et on ne te demande jamais ton mot de passe Vinted.",
    },
    {
        question: "Est-ce que SnipAlert achète à ma place ?",
        answer: "Non. Tu reçois l'alerte, tu regardes l'annonce et tu achètes toi-même sur Vinted. Tu ne te retrouves jamais avec un article que tu n'as pas choisi.",
    },
    {
        question: "Comment est calculé le prix du marché ?",
        answer: "On compare l'annonce au prix médian demandé pour le même produit, en tenant compte de l'état. S'il n'y a pas assez d'annonces comparables, on ne donne pas de pourcentage plutôt que d'en inventer un.",
    },
    {
        question: "Les faux et les arnaques sont-ils tous détectés ?",
        answer: "Non, personne ne peut le promettre. SnipAlert signale les cas suspects, par exemple un prix anormalement bas ou un vendeur tout neuf. Regarde toujours les photos et les avis avant de payer.",
    },
    {
        question: "Ça marche sur iPhone et Android ?",
        answer: "Oui, et aussi sur ordinateur. Tu ajoutes SnipAlert à ton écran d'accueil en une minute, sans passer par l'App Store.",
    },
    {
        question: "Je ne suis pas revendeur, ça me sert ?",
        answer: "Oui. Une robe dans ta taille, un jeu introuvable, une poussette pas chère : tu dis ce que tu cherches et tu es prévenu quand l'annonce sort.",
    },
    {
        question: "SnipAlert est-il lié à Vinted ?",
        answer: "Non. C'est un service indépendant, ni affilié à Vinted ni approuvé par Vinted, dont les conditions d'utilisation limitent les outils automatisés.",
    },
];

const plans = [
    {
        name: "Free",
        price: "0 €",
        copy: "Pour essayer, sans carte bancaire.",
        items: [
            "1 alerte active",
            "Vérification toutes les 5 minutes",
            "Notifications sur téléphone et ordinateur",
            "Messages sur Telegram et Discord",
        ],
        action: "Commencer gratuitement",
        href: "/login",
    },
    {
        name: "Premium",
        price: PREMIUM_PRICE_LABEL,
        copy: "Pour ne rien rater et arriver avant les autres.",
        items: [
            `${PLANS.premium.alerts} alertes actives`,
            "Alertes quasi instantanées, toutes les 10 secondes",
            "Prix du marché et signaux d'arnaque",
            "Suivi des baisses de prix",
            "Achats, ventes et marges",
        ],
        action: "Choisir Premium",
        href: "/login?returnTo=/abonnement",
    },
];

const heading = "font-brand font-extrabold tracking-[-0.04em] text-balance";
const sectionTitle = `${heading} max-w-3xl text-4xl leading-[1.05] sm:text-5xl`;
const cta =
    "bg-primary text-primary-foreground hover:bg-primary/90 inline-flex min-h-14 items-center rounded-full px-9 text-lg font-bold transition-colors sm:text-xl";

function DashboardExample() {
    return (
        <div className="bg-card mx-auto mt-14 max-w-5xl overflow-hidden rounded-t-2xl border border-b-0 text-left">
            <div className="flex items-center gap-2 border-b px-4 py-3">
                <span className="bg-border size-3 rounded-full" />
                <span className="bg-border size-3 rounded-full" />
                <span className="bg-border size-3 rounded-full" />
                <span className="bg-muted text-muted-foreground mx-auto rounded-md px-8 py-1 text-sm">
                    snipalert.app
                </span>
            </div>
            <div className="flex flex-col md:flex-row">
                <div className="space-y-3 bg-[#14161f] p-5 text-white md:w-60 md:shrink-0 md:p-6">
                    <p className="font-brand text-lg font-extrabold">
                        Mes alertes
                    </p>
                    {alerts.map((alert, index) => (
                        <div
                            key={alert.name}
                            className={
                                index === 0
                                    ? "rounded-xl bg-[#ff6a2b] px-3.5 py-3 text-[15px] leading-snug text-[#14161f]"
                                    : "rounded-xl bg-[#262936] px-3.5 py-3 text-[15px] leading-snug max-md:hidden"
                            }
                        >
                            <strong className="block">{alert.name}</strong>
                            {alert.limit}
                        </div>
                    ))}
                </div>
                <div className="min-w-0 flex-1 space-y-3 p-5 md:p-7">
                    <div className="flex items-baseline justify-between gap-3">
                        <p className="font-brand text-xl font-extrabold tracking-tight">
                            Annonces trouvées
                        </p>
                        <span className="text-muted-foreground text-sm">
                            Exemple
                        </span>
                    </div>
                    {listings.map((listing) => (
                        <div
                            key={listing.title}
                            className="flex items-center gap-3 rounded-2xl border p-3 sm:gap-4 sm:p-4"
                        >
                            <div
                                className={`${listing.tile} flex size-12 shrink-0 items-center justify-center rounded-xl sm:size-14`}
                            >
                                <listing.icon
                                    aria-hidden="true"
                                    className="size-7"
                                />
                            </div>
                            <div className="min-w-0 flex-1 leading-snug">
                                <p className="font-semibold">{listing.title}</p>
                                <p className="text-muted-foreground text-sm">
                                    {listing.condition}
                                </p>
                                <p
                                    className={`${listing.tone} mt-2 inline-block rounded-full px-2.5 py-1 text-[13px] leading-none font-semibold`}
                                >
                                    {listing.badge}
                                </p>
                            </div>
                            <div className="shrink-0 text-right leading-snug">
                                <p className="font-brand text-lg font-extrabold sm:text-xl">
                                    {listing.price}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    {listing.time}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function PriceScale() {
    return (
        <div className="bg-card rounded-3xl border p-7 sm:p-9">
            <p className="text-lg font-semibold">
                Nike Dunk Low, pointure 42, très bon état
            </p>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
                <p className="font-brand text-6xl leading-none font-extrabold tracking-[-0.04em]">
                    54 €
                </p>
                <p className="rounded-full bg-emerald-600/12 px-4 py-2 font-bold text-emerald-800 dark:text-emerald-300">
                    32 % sous le marché
                </p>
            </div>
            <div className="relative mt-14 mb-9" aria-hidden="true">
                <div className="bg-muted h-3 rounded-full" />
                <div className="absolute inset-y-0 left-[45%] w-[45%] rounded-full bg-[#ffb08c]" />
                <div className="border-card absolute top-1/2 left-[20%] size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 bg-emerald-600" />
                <div className="bg-foreground absolute top-1/2 left-[70%] h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full" />
                <p className="absolute -top-9 left-[20%] -translate-x-1/2 text-[15px] font-semibold whitespace-nowrap">
                    Cette annonce
                </p>
                <p className="text-muted-foreground absolute top-7 left-[70%] -translate-x-1/2 text-[15px] whitespace-nowrap">
                    Prix médian : 80 €
                </p>
            </div>
            <p className="text-muted-foreground pt-3 text-[15px] leading-relaxed">
                Exemple. L&apos;estimation compare les prix demandés pour le
                même produit et s&apos;affiche quand il y a assez
                d&apos;annonces semblables.
            </p>
        </div>
    );
}

export default async function Home() {
    const session = await auth();

    if (session?.user) {
        redirect("/dashboard");
    }

    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                name: "SnipAlert",
                url: absoluteMarketingUrl("/"),
                inLanguage: "fr",
            },
            {
                "@type": "SoftwareApplication",
                name: "SnipAlert",
                url: absoluteMarketingUrl("/"),
                applicationCategory: "ShoppingApplication",
                operatingSystem: "Web, iOS, Android",
                description:
                    "Alertes pour les nouvelles annonces Vinted, sur téléphone, Telegram et Discord.",
                offers: [
                    { "@type": "Offer", name: "Free", price: "0" },
                    { "@type": "Offer", name: "Premium", price: "19.90" },
                ].map((offer) => ({ ...offer, priceCurrency: "EUR" })),
            },
        ],
    };

    return (
        <main className="overflow-x-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData).replace(
                        /</g,
                        "\\u003c",
                    ),
                }}
            />

            <section className="bg-muted px-4 pt-16 text-center sm:px-6 sm:pt-24">
                <h1
                    className={`${heading} mx-auto max-w-4xl text-[2.65rem] leading-none sm:text-6xl lg:text-7xl`}
                >
                    Alertes Vinted&nbsp;: les bonnes affaires avant tout le
                    monde.
                </h1>
                <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty sm:text-xl">
                    Dis ce que tu cherches. Notre bot surveille les nouvelles
                    annonces Vinted jour et nuit et t&apos;envoie une
                    notification, pour toi ou pour l&apos;achat-revente.
                </p>
                <Link href="/login" className={`${cta} mt-8`}>
                    Créer mon alerte
                </Link>
                <p className="text-muted-foreground mt-4 text-[15px]">
                    Alertes quasi instantanées avec Premium. Sans connecter ton
                    compte Vinted.
                </p>
                <DashboardExample />
            </section>

            <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-16">
                <h2 className="text-center text-lg font-semibold">
                    Tout ce qui se vend sur Vinted
                </h2>
                <ul className="mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-2.5">
                    {categories.map((category) => (
                        <li
                            key={category}
                            className="bg-card rounded-full border px-4 py-2 text-[15px] font-medium sm:px-5 sm:text-base"
                        >
                            {category}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-28 lg:grid-cols-2 lg:items-center lg:gap-16">
                <div>
                    <h2 className={sectionTitle}>
                        Une notification pour chaque nouvelle annonce Vinted.
                    </h2>
                    <p className="text-muted-foreground mt-5 text-lg leading-relaxed">
                        La notification te donne déjà le prix et l&apos;état. Tu
                        la touches, l&apos;annonce s&apos;ouvre sur Vinted, et
                        tu décides.
                    </p>
                    <ul className="mt-7 flex flex-wrap gap-2.5 text-[15px] font-semibold text-white">
                        <li className="rounded-full bg-[#1f7a3f] px-4 py-2">
                            Téléphone et ordinateur
                        </li>
                        <li className="rounded-full bg-[#17759f] px-4 py-2">
                            Telegram
                        </li>
                        <li className="rounded-full bg-[#5865f2] px-4 py-2">
                            Discord
                        </li>
                    </ul>
                </div>
                <PhoneNotifications />
            </section>

            <section id="fonctions" className="bg-muted scroll-mt-16">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-28">
                    <h2 className={sectionTitle}>
                        Tout ce que tu attends d&apos;un bon bot Vinted.
                    </h2>
                    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {classics.map(
                            ({ icon: Icon, title, copy, tone = "bg-card" }) => (
                                <div
                                    key={title}
                                    className={`${tone} rounded-3xl p-5 max-sm:grid max-sm:grid-cols-[2rem_1fr] max-sm:gap-x-4 sm:p-7`}
                                >
                                    <Icon
                                        aria-hidden="true"
                                        className="size-8 max-sm:row-span-2 max-sm:size-7"
                                        strokeWidth={2.2}
                                    />
                                    <h3 className="font-brand text-xl leading-tight font-extrabold tracking-[-0.03em] text-balance sm:mt-5 sm:text-[1.4rem]">
                                        {title}
                                    </h3>
                                    <p className="mt-1.5 text-[16px] leading-relaxed sm:mt-2.5">
                                        {copy}
                                    </p>
                                </div>
                            ),
                        )}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-28">
                <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
                    <div>
                        <h2 className={sectionTitle}>
                            Sache tout de suite si le prix Vinted est bon.
                        </h2>
                        <p className="text-muted-foreground mt-5 text-lg leading-relaxed">
                            Recevoir cent annonces ne sert à rien si tu dois
                            vérifier chaque prix. SnipAlert compare
                            l&apos;annonce au même produit, dans le même état,
                            et te donne l&apos;écart.
                        </p>
                        <p className="mt-4 text-lg leading-relaxed font-semibold">
                            Tu peux même ne recevoir que les annonces nettement
                            moins chères que le marché.
                        </p>
                    </div>
                    <PriceScale />
                </div>
            </section>

            <section className="bg-[#14161f] text-white">
                <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <h2 className={sectionTitle}>
                            Un prix trop beau ? On te dit de te méfier.
                        </h2>
                        <p className="mt-5 text-lg leading-relaxed text-[#d3d6e0]">
                            Une copie ou une arnaque, ça gâche tout. SnipAlert
                            affiche «&nbsp;À vérifier&nbsp;» quand quelque chose
                            cloche.
                        </p>
                    </div>
                    <ul className="divide-y divide-white/15 text-lg">
                        {[
                            "Prix anormalement bas pour cet article",
                            "Mots qui trahissent une copie dans le titre",
                            "Vendeur tout neuf avec un prix trop beau",
                            "Produit souvent contrefait ou utilisé pour des arnaques",
                        ].map((hint) => (
                            <li
                                key={hint}
                                className="flex items-start gap-4 py-5 first:pt-0 last:pb-0"
                            >
                                <TriangleAlert
                                    aria-hidden="true"
                                    className="mt-0.5 size-6 shrink-0 text-[#ff6a2b]"
                                />
                                {hint}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-28">
                <h2 className={sectionTitle}>
                    Prêt en quelques minutes. Ensuite, tu attends l&apos;alerte.
                </h2>
                <ol className="mt-12 grid gap-10 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <li key={step.title}>
                            <span className="font-brand text-primary text-5xl font-extrabold tracking-[-0.04em]">
                                {index + 1}
                            </span>
                            <h3 className="font-brand mt-3 text-2xl font-extrabold tracking-[-0.03em]">
                                {step.title}
                            </h3>
                            <p className="text-muted-foreground mt-2 text-[17px] leading-relaxed">
                                {step.copy}
                            </p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="bg-muted">
                <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-28">
                    <h2 className={sectionTitle}>
                        Pendant que tu actualises, un autre achète.
                    </h2>
                    <div className="bg-card mt-10 overflow-hidden rounded-3xl border">
                        <table className="w-full text-left text-[15px] sm:text-[17px]">
                            <thead>
                                <tr className="border-b">
                                    <td className="p-4 max-sm:hidden sm:px-6" />
                                    <th
                                        scope="col"
                                        className="text-muted-foreground p-4 font-semibold sm:px-6"
                                    >
                                        À la main
                                    </th>
                                    <th
                                        scope="col"
                                        className="bg-[#ff6a2b] p-4 font-bold text-[#14161f] sm:px-6"
                                    >
                                        Avec SnipAlert
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparison.map(
                                    ([label, manual, automatic]) => (
                                        <tr
                                            key={label}
                                            className="border-b last:border-0"
                                        >
                                            <th
                                                scope="row"
                                                className="p-4 font-semibold max-sm:hidden sm:px-6"
                                            >
                                                {label}
                                            </th>
                                            <td className="text-muted-foreground p-4 align-top sm:px-6">
                                                <span className="text-foreground block font-semibold sm:hidden">
                                                    {label}
                                                </span>
                                                {manual}
                                            </td>
                                            <td className="bg-sidebar-accent p-4 align-bottom font-semibold sm:px-6 sm:align-top">
                                                {automatic}
                                            </td>
                                        </tr>
                                    ),
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-28">
                <h2 className={`${sectionTitle} mb-10`}>
                    Achat-revente sur Vinted : vois ce que tu peux gagner.
                </h2>
                <MarginCalculator />
            </section>

            {readBillingConfig() && (
                <section
                    id="tarifs"
                    className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-14 sm:px-6 sm:pb-28"
                >
                    <h2 className={sectionTitle}>
                        Commence gratuitement. Passe en Premium quand tu veux
                        aller plus vite.
                    </h2>
                    <div className="mt-10 grid gap-5 md:grid-cols-2">
                        {plans.map((plan) => {
                            const premium = plan.name === "Premium";
                            return (
                                <div
                                    key={plan.name}
                                    className={`flex flex-col rounded-3xl p-7 sm:p-10 ${premium ? "bg-[#14161f] text-white" : "bg-muted"}`}
                                >
                                    <h3 className="font-brand text-2xl font-extrabold">
                                        {plan.name}
                                    </h3>
                                    <p className="font-brand mt-4 text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl">
                                        {plan.price}
                                        <span className="text-lg font-medium tracking-normal opacity-75">
                                            {" "}
                                            par mois
                                        </span>
                                    </p>
                                    <p className="mt-3 text-lg opacity-80">
                                        {plan.copy}
                                    </p>
                                    <ul className="mt-7 mb-9 space-y-3 text-[17px] leading-snug">
                                        {plan.items.map((item) => (
                                            <li
                                                key={item}
                                                className="flex gap-2.5"
                                            >
                                                <Check
                                                    aria-hidden="true"
                                                    className="mt-0.5 size-5 shrink-0 text-[#ff6a2b]"
                                                />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href={plan.href}
                                        className={`mt-auto inline-flex min-h-14 items-center justify-center rounded-full px-7 text-lg font-bold transition-colors ${premium ? "bg-[#ff6a2b] text-[#14161f] hover:bg-[#ff8552]" : "bg-foreground text-background hover:bg-foreground/85"}`}
                                    >
                                        {plan.action}
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-muted-foreground mt-5">
                        Premium se renouvelle chaque mois et se résilie en ligne
                        à tout moment.
                    </p>
                </section>
            )}

            <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-28">
                <h2 className={sectionTitle}>
                    Bien chercher, acheter et revendre sur Vinted
                </h2>
                <ul className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {LANDING_PAGES.map((page) => (
                        <li key={page.slug}>
                            <Link
                                href={`/${page.slug}`}
                                className="bg-card hover:border-foreground/40 block h-full rounded-3xl border p-5 transition-colors sm:p-6"
                            >
                                <span className="font-brand block text-xl leading-tight font-extrabold tracking-[-0.02em]">
                                    {page.label}
                                </span>
                                <span className="text-muted-foreground mt-2 text-[16px] leading-relaxed max-sm:hidden sm:block">
                                    {page.description}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="bg-muted">
                <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-28">
                    <h2 className={sectionTitle}>Tes questions</h2>
                    <div className="mt-8 divide-y border-y">
                        {questions.map(({ question, answer }) => (
                            <details key={question} className="group">
                                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                                    {question}
                                    <Plus
                                        aria-hidden="true"
                                        className="size-5 shrink-0 transition-transform group-open:rotate-45"
                                    />
                                </summary>
                                <p className="text-muted-foreground pb-6 text-[17px] leading-relaxed">
                                    {answer}
                                </p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-[#ff6a2b] px-4 py-14 text-center text-[#14161f] sm:px-6 sm:py-28">
                <h2
                    className={`${heading} mx-auto max-w-3xl text-4xl leading-[1.02] sm:text-6xl`}
                >
                    La prochaine pépite sort peut-être ce soir.
                </h2>
                <Link
                    href="/login"
                    className="mt-9 inline-flex min-h-14 items-center rounded-full bg-[#14161f] px-9 text-lg font-bold text-white transition-colors hover:bg-[#262936] sm:text-xl"
                >
                    Créer mon alerte
                </Link>
            </section>
        </main>
    );
}
