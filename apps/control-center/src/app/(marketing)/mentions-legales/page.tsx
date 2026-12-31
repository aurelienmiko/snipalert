import { buildMarketingMetadata } from "@/lib/seo";
import { connection } from "next/server";
import type { ReactNode } from "react";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "Mentions légales | SnipAlert",
        description: "Éditeur, hébergeur et contact du site SnipAlert.",
        path: "/mentions-legales",
    });
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h2 className="font-brand text-2xl font-extrabold tracking-[-0.03em]">
                {title}
            </h2>
            <div className="mt-3 space-y-3 text-[17px] leading-relaxed">
                {children}
            </div>
        </section>
    );
}

export default async function LegalNoticePage() {
    await connection();
    // Kept out of the repository: the owner sets them on the server.
    const email = process.env.LEGAL_EMAIL?.trim();
    const phone = process.env.LEGAL_PHONE?.trim();
    const vatNumber = process.env.LEGAL_VAT_NUMBER?.trim();

    return (
        <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
            <h1 className="font-brand text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
                Mentions légales
            </h1>
            <div className="mt-10 space-y-10">
                <Section title="Éditeur du site">
                    <p>
                        SnipAlert est un nom commercial de la société{" "}
                        <strong>FORMASTAR</strong>, société par actions
                        simplifiée unipersonnelle (SASU) au capital de 1&nbsp;€.
                    </p>
                    <ul className="space-y-1">
                        <li>
                            Siège social : 26 rue Jules Lefebvre, RDC, 02130
                            Fère-en-Tardenois, France
                        </li>
                        <li>RCS Soissons 938&nbsp;147&nbsp;659</li>
                        <li>SIRET : 938&nbsp;147&nbsp;659&nbsp;00016</li>
                        {vatNumber && (
                            <li>TVA intracommunautaire : {vatNumber}</li>
                        )}
                        {email && (
                            <li>
                                E-mail :{" "}
                                <a
                                    href={`mailto:${email}`}
                                    className="underline underline-offset-4"
                                >
                                    {email}
                                </a>
                            </li>
                        )}
                        {phone && (
                            <li>
                                Téléphone :{" "}
                                <a
                                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                                    className="underline underline-offset-4"
                                >
                                    {phone}
                                </a>
                            </li>
                        )}
                    </ul>
                    <p>
                        Directeur de la publication : Aurélien Mikolajczyk,
                        président.
                    </p>
                </Section>

                <Section title="Hébergeur">
                    <p>
                        NVHCloud SAS, RDC, Le Bourg, 15320 Clavières, France.
                        SIRET : 932&nbsp;966&nbsp;187&nbsp;00019. Téléphone :
                        +33&nbsp;6&nbsp;14&nbsp;92&nbsp;51&nbsp;08.
                    </p>
                </Section>

                <Section title="Indépendance vis-à-vis de Vinted">
                    <p>
                        SnipAlert est un service indépendant, ni affilié à
                        Vinted ni approuvé par Vinted. Les marques citées sur le
                        site appartiennent à leurs propriétaires.
                    </p>
                </Section>

                <Section title="Propriété intellectuelle">
                    <p>
                        Le nom, le logo, les textes et les visuels de SnipAlert
                        ne peuvent pas être repris sans l&apos;accord de
                        FORMASTAR.
                    </p>
                </Section>

                <Section title="Cookies">
                    <p>
                        SnipAlert utilise seulement les cookies nécessaires à la
                        connexion. Le site n&apos;a ni cookie publicitaire ni
                        outil de mesure d&apos;audience.
                    </p>
                </Section>
            </div>
        </main>
    );
}
