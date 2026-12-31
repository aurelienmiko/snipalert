import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({
    title,
    updated,
    children,
}: {
    title: string;
    updated?: string;
    children: ReactNode;
}) {
    return (
        <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
            <h1 className="font-brand text-4xl font-extrabold tracking-[-0.04em] text-balance sm:text-5xl">
                {title}
            </h1>
            {updated && (
                <p className="text-muted-foreground mt-4">
                    Version du {updated}
                </p>
            )}
            <div className="mt-10 space-y-10">{children}</div>
        </main>
    );
}

export function LegalSection({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section>
            <h2 className="font-brand text-2xl font-extrabold tracking-[-0.03em]">
                {title}
            </h2>
            <div className="mt-3 space-y-3 text-[17px] leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                {children}
            </div>
        </section>
    );
}

export function ContactLine({ email }: { email: string | null }) {
    return email ? (
        <a href={`mailto:${email}`}>{email}</a>
    ) : (
        <Link href="/mentions-legales">
            l&apos;adresse des mentions légales
        </Link>
    );
}
