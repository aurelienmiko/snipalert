import { BrandName, LogoMark } from "@/components/logo-mark";
import { Button } from "@/components/ui/button";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { readBillingConfig } from "@/lib/billing.server";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function MarketingHeader() {
    return (
        <header className="border-border bg-card/85 sticky top-0 z-50 border-b backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                <Link
                    href="/"
                    className="flex items-center gap-2"
                    aria-label="SnipAlert, accueil"
                >
                    <LogoMark className="size-8" />
                    <BrandName className="text-lg min-[360px]:text-xl" />
                </Link>
                <div className="flex items-center gap-3 sm:gap-6">
                    <Link
                        href="/#fonctions"
                        className="hover:text-primary hidden text-[15px] font-semibold transition-colors sm:inline"
                    >
                        Fonctionnalités
                    </Link>
                    {readBillingConfig() && (
                        <Link
                            href="/#tarifs"
                            className="hover:text-primary py-2.5 text-[15px] font-semibold transition-colors"
                        >
                            Tarifs
                        </Link>
                    )}
                    <Button asChild className="font-semibold max-[359px]:px-3">
                        <Link href="/login">Connexion</Link>
                    </Button>
                </div>
            </div>
        </header>
    );
}

export function ActionLink({
    href,
    children,
    ...props
}: { href: string; children: ReactNode } & Omit<ComponentProps<"a">, "href">) {
    if (href.startsWith("http")) {
        return (
            <a href={href} target="_blank" rel="noreferrer" {...props}>
                {children}
            </a>
        );
    }

    return (
        <Link href={href} {...props}>
            {children}
        </Link>
    );
}

export function MarketingCta({
    title,
    copy,
    primary,
    secondary,
}: {
    title: string;
    copy: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
}) {
    return (
        <section className="border-border bg-muted/18 border-t px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
                <div className="border-border bg-card flex size-11 items-center justify-center rounded-md border">
                    <ArrowRight className="size-5" />
                </div>
                <div className="max-w-2xl">
                    <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">
                        {title}
                    </h2>
                    <p className="text-muted-foreground mt-4 text-sm leading-7 sm:text-base">
                        {copy}
                    </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <Button asChild size="lg">
                        <ActionLink href={primary.href}>
                            {primary.label}
                            <ArrowRight />
                        </ActionLink>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                        <ActionLink href={secondary.href}>
                            {secondary.label}
                        </ActionLink>
                    </Button>
                </div>
            </div>
        </section>
    );
}

export function MarketingFooter() {
    return (
        <footer className="bg-[#14161f] py-12 text-[#d3d6e0]">
            <div className="mx-auto grid max-w-6xl gap-9 px-4 sm:px-6 md:grid-cols-2">
                <div>
                    <BrandName className="text-2xl text-white" />
                    <p className="mt-5 max-w-sm text-[15px] leading-relaxed">
                        Service indépendant, non affilié à Vinted. Vinted est
                        une marque de son propriétaire.
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-x-6 text-[15px]">
                        {[
                            ["Mentions légales", "/mentions-legales"],
                            ["Conditions de vente", "/conditions-de-vente"],
                            ["Confidentialité", "/confidentialite"],
                            [
                                "Résilier mon contrat",
                                "/login?returnTo=/abonnement",
                            ],
                        ].map(([label, href]) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    className="inline-block py-1.5 underline underline-offset-4 hover:text-white"
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                <nav aria-label="Guides">
                    <ul className="grid gap-x-8 gap-y-1 text-[15px] sm:grid-cols-2">
                        {LANDING_PAGES.map((page) => (
                            <li key={page.slug}>
                                <Link
                                    href={`/${page.slug}`}
                                    className="inline-block py-1.5 underline-offset-4 hover:text-white hover:underline"
                                >
                                    {page.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </footer>
    );
}
