import { BrandName, LogoMark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "404 – Page introuvable | SnipAlert",
    description: "Cette page n'existe pas.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function NotFound() {
    return (
        <div className="auth-background text-foreground relative min-h-screen overflow-hidden">
            {/* Header */}
            <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-8">
                <Link href="/" className="flex items-center gap-3">
                    <LogoMark className="size-8" />
                    <BrandName className="text-xl" />
                </Link>

                <ThemeToggle compact />
            </header>

            {/* Main */}
            <main className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-7xl flex-col items-center justify-center gap-8 px-6 pb-20 text-center sm:px-8">
                <div className="flex max-w-sm flex-col items-center gap-4">
                    <PackageSearch className="bg-primary/10 text-primary size-14 rounded-2xl p-3" />
                    <p className="eyebrow">404</p>
                    <div className="space-y-2">
                        <h1 className="text-foreground text-3xl font-semibold tracking-tight">
                            Page introuvable
                        </h1>
                        <p className="text-muted-foreground text-sm leading-6">
                            Cette page n&apos;existe pas ou a été déplacée
                        </p>
                    </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button
                        asChild
                        size="lg"
                        className="h-10 rounded-lg px-5 font-medium"
                    >
                        <Link href="/dashboard">
                            <Home className="h-4 w-4" />
                            Aller au tableau de bord
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-10 rounded-lg px-5 font-medium"
                    >
                        <Link href="javascript:history.back()">
                            <ArrowLeft className="h-4 w-4" />
                            Retour
                        </Link>
                    </Button>
                </div>

                {/* Quick links */}
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                    {[
                        { href: "/feed", label: "En direct" },
                        { href: "/account", label: "Compte" },
                        { href: "/proxies", label: "Proxies" },
                        { href: "/guide", label: "Guide" },
                    ].map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
}
