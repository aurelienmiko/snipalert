import {
    getLandingPage,
    LANDING_PAGES,
    type LandingSection,
} from "@/lib/landing-pages";
import { absoluteMarketingUrl, buildMarketingMetadata } from "@/lib/seo";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

const heading = "font-brand font-extrabold tracking-[-0.035em] text-balance";

export async function generateMetadata({ params }: Props) {
    const page = getLandingPage((await params).slug);
    if (!page) return {};
    return buildMarketingMetadata({
        title: page.title,
        description: page.description,
        path: `/${page.slug}`,
    });
}

function Section({ section }: { section: LandingSection }) {
    return (
        <section>
            <h2 className={`${heading} text-3xl leading-tight`}>
                {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-lg leading-relaxed">
                    {paragraph}
                </p>
            ))}
            {section.steps && (
                <ol className="mt-6 space-y-4 text-lg leading-relaxed">
                    {section.steps.map((step, index) => (
                        <li key={step} className="flex gap-4">
                            <span className="font-brand text-primary w-6 shrink-0 text-2xl leading-snug font-extrabold">
                                {index + 1}
                            </span>
                            {step}
                        </li>
                    ))}
                </ol>
            )}
            {section.list && (
                <ul className="mt-5 space-y-3 text-lg leading-relaxed">
                    {section.list.map((item) => (
                        <li key={item} className="flex gap-3">
                            <Check
                                aria-hidden="true"
                                className="text-primary mt-1 size-5 shrink-0"
                            />
                            {item}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default async function LandingPageRoute({ params }: Props) {
    const page = getLandingPage((await params).slug);
    if (!page) notFound();

    const breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            ["Accueil", "/"],
            [page.label, `/${page.slug}`],
        ].map(([name, path], index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            item: absoluteMarketingUrl(path),
        })),
    };

    return (
        <main>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c"),
                }}
            />
            <section className="bg-muted px-4 py-14 sm:px-6 sm:py-20">
                <div className="mx-auto max-w-3xl">
                    <nav
                        aria-label="Fil d'Ariane"
                        className="text-muted-foreground text-[15px]"
                    >
                        <Link
                            href="/"
                            className="underline-offset-4 hover:underline"
                        >
                            Accueil
                        </Link>{" "}
                        / {page.label}
                    </nav>
                    <h1
                        className={`${heading} mt-5 text-4xl leading-[1.05] sm:text-5xl`}
                    >
                        {page.heading}
                    </h1>
                    <p className="text-muted-foreground mt-6 text-lg leading-relaxed sm:text-xl">
                        {page.intro}
                    </p>
                    <Link
                        href="/login"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 mt-8 inline-flex min-h-14 items-center rounded-full px-8 text-lg font-bold transition-colors"
                    >
                        Créer mon alerte gratuite
                    </Link>
                </div>
            </section>

            <div className="mx-auto max-w-3xl space-y-14 px-4 py-16 sm:px-6 sm:py-20">
                {page.sections.map((section) => (
                    <Section key={section.title} section={section} />
                ))}
                <section>
                    <h2 className={`${heading} text-3xl leading-tight`}>
                        Questions fréquentes
                    </h2>
                    <dl className="mt-6 divide-y border-y">
                        {page.questions.map(({ question, answer }) => (
                            <div key={question} className="py-5">
                                <dt className="text-lg font-semibold">
                                    {question}
                                </dt>
                                <dd className="text-muted-foreground mt-2 text-[17px] leading-relaxed">
                                    {answer}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
                <nav aria-labelledby="a-lire">
                    <h2
                        id="a-lire"
                        className={`${heading} text-3xl leading-tight`}
                    >
                        À lire aussi
                    </h2>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                        {LANDING_PAGES.filter(
                            (other) => other.slug !== page.slug,
                        ).map((other) => (
                            <li key={other.slug}>
                                <Link
                                    href={`/${other.slug}`}
                                    className="bg-card hover:border-foreground/40 flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-5 py-3 font-semibold transition-colors"
                                >
                                    {other.label}
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-5 shrink-0"
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </main>
    );
}
