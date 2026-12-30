import { auth } from "@/auth";
import { absoluteMarketingUrl, buildMarketingMetadata } from "@/lib/seo";
import { Smartphone } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "SnipAlert, les bonnes affaires Vinted avant les autres",
        description:
            "Reçois une alerte sur ton téléphone dès qu'une nouvelle annonce Vinted correspond à tes critères. iPhone, consoles, sneakers et plus.",
        path: "/",
    });
}

const alerts = [
    { name: "iPhone 13", limit: "moins de 200 €" },
    { name: "Switch OLED", limit: "moins de 170 €" },
    { name: "AirPods Pro", limit: "moins de 90 €" },
];

const listings = [
    {
        title: "iPhone 13, 128 Go, minuit",
        condition: "Très bon état",
        price: "180 €",
        time: "à l'instant",
    },
    {
        title: "iPhone 13, 128 Go, bleu",
        condition: "Bon état",
        price: "165 €",
        time: "il y a 2 min",
    },
    {
        title: "iPhone 13, 256 Go, rose",
        condition: "Bon état",
        price: "195 €",
        time: "il y a 6 min",
    },
];

const heading = "font-brand font-extrabold tracking-[-0.04em] text-balance";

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
                            <div className="bg-sidebar-accent flex size-12 shrink-0 items-center justify-center rounded-xl sm:size-14">
                                <Smartphone
                                    aria-hidden="true"
                                    className="size-7"
                                />
                            </div>
                            <div className="min-w-0 flex-1 leading-snug">
                                <p className="font-semibold">{listing.title}</p>
                                <p className="text-muted-foreground text-sm">
                                    {listing.condition}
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

function Feature({
    title,
    children,
    className = "bg-muted",
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`${className} rounded-3xl p-7 sm:p-8`}>
            <h3 className="font-brand text-2xl leading-tight font-extrabold tracking-[-0.03em]">
                {title}
            </h3>
            <p className="mt-3 text-[17px] leading-relaxed">{children}</p>
        </div>
    );
}

export default async function Home() {
    const session = await auth();

    if (session?.user) {
        redirect("/dashboard");
    }

    const websiteJsonLd = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "SnipAlert",
        url: absoluteMarketingUrl("/"),
    };

    return (
        <main className="overflow-x-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(websiteJsonLd).replace(
                        /</g,
                        "\\u003c",
                    ),
                }}
            />

            <section className="bg-muted px-4 pt-16 text-center sm:px-6 sm:pt-24">
                <h1
                    className={`${heading} mx-auto max-w-4xl text-[2.65rem] leading-none sm:text-6xl lg:text-7xl`}
                >
                    Les bonnes affaires Vinted, avant les autres revendeurs.
                </h1>
                <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty sm:text-xl">
                    SnipAlert surveille les nouvelles annonces à ta place. Dès
                    qu&apos;un iPhone, une console ou une paire correspond à tes
                    critères, tu reçois une alerte sur ton téléphone.
                </p>
                <Link
                    href="/login"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 mt-8 inline-flex min-h-14 items-center rounded-full px-9 text-lg font-bold transition-colors sm:text-xl"
                >
                    Créer mon alerte
                </Link>
                <DashboardExample />
            </section>

            <section
                id="fonctions"
                className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
            >
                <h2
                    className={`${heading} max-w-3xl text-4xl leading-[1.05] sm:text-5xl`}
                >
                    Tu règles une fois. SnipAlert cherche en continu.
                </h2>
                <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    <div className="flex flex-col rounded-3xl bg-[#14161f] p-7 text-white sm:p-8 md:row-span-2">
                        <h3 className="font-brand text-3xl leading-tight font-extrabold tracking-[-0.03em]">
                            Une alerte sur ton téléphone
                        </h3>
                        <p className="mt-3 text-[17px] leading-relaxed text-[#d3d6e0]">
                            Ajoute SnipAlert à ton écran d&apos;accueil et
                            reçois chaque nouvelle annonce avec son prix. Touche
                            l&apos;alerte, tu arrives dessus.
                        </p>
                        <div className="mt-auto space-y-3 pt-8 text-[15px] leading-snug text-[#14161f]">
                            <p className="rounded-2xl bg-white px-4 py-3">
                                <strong className="block">
                                    Nouvelle annonce : 180 €
                                </strong>
                                iPhone 13, 128 Go, très bon état
                            </p>
                            <p className="rounded-2xl bg-white px-4 py-3">
                                <strong className="block">
                                    Nouvelle annonce : 145 €
                                </strong>
                                Switch OLED blanche, bon état
                            </p>
                        </div>
                    </div>
                    <Feature
                        title="Des filtres précis"
                        className="bg-sidebar-accent"
                    >
                        Mots-clés, prix, marque, état, pays du vendeur. Et des
                        mots à exclure, comme «&nbsp;coque&nbsp;» ou
                        «&nbsp;pour&nbsp;pièces&nbsp;».
                    </Feature>
                    <Feature title="Tes marges au clair">
                        Note tes achats, ton stock et tes ventes. Tu vois ce que
                        chaque revente te rapporte vraiment.
                    </Feature>
                    <Feature title="Plusieurs pays">
                        Surveille la France, la Belgique, l&apos;Allemagne ou
                        l&apos;Italie, chaque marché avec ses propres annonces.
                    </Feature>
                    <Feature
                        title="Tu gardes la main"
                        className="bg-[#ff6a2b] text-[#14161f]"
                    >
                        SnipAlert te prévient, c&apos;est toi qui achètes,
                        directement sur Vinted. Pas besoin de donner ton mot de
                        passe Vinted.
                    </Feature>
                </div>
            </section>
        </main>
    );
}
