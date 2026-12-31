import { LegalPage, LegalSection } from "@/components/marketing/legal-page";
import { readLegalContact } from "@/lib/legal";
import { buildMarketingMetadata } from "@/lib/seo";
import { connection } from "next/server";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "Mentions légales | SnipAlert",
        description: "Éditeur, hébergeur et contact du site SnipAlert.",
        path: "/mentions-legales",
    });
}

export default async function LegalNoticePage() {
    await connection();
    const { email, phone, vatNumber } = readLegalContact();

    return (
        <LegalPage title="Mentions légales">
            <LegalSection title="Éditeur du site">
                <p>
                    SnipAlert est un nom commercial de la société{" "}
                    <strong>FORMASTAR</strong>, société par actions simplifiée
                    unipersonnelle (SASU) au capital de 1&nbsp;€.
                </p>
                <ul>
                    <li>
                        Siège social : 26 rue Jules Lefebvre, RDC, 02130
                        Fère-en-Tardenois, France
                    </li>
                    <li>RCS Soissons 938&nbsp;147&nbsp;659</li>
                    <li>SIRET : 938&nbsp;147&nbsp;659&nbsp;00016</li>
                    <li>
                        {vatNumber
                            ? `TVA intracommunautaire : ${vatNumber}`
                            : "TVA : non facturée"}
                    </li>
                    {email && (
                        <li>
                            E-mail : <a href={`mailto:${email}`}>{email}</a>
                        </li>
                    )}
                    {phone && (
                        <li>
                            Téléphone :{" "}
                            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                                {phone}
                            </a>
                        </li>
                    )}
                </ul>
                <p>
                    Directeur de la publication : Aurélien Mikolajczyk,
                    président.
                </p>
            </LegalSection>

            <LegalSection title="Hébergeur">
                <p>
                    NVHCloud SAS, RDC, Le Bourg, 15320 Clavières, France. SIRET
                    : 932&nbsp;966&nbsp;187&nbsp;00019. Téléphone :
                    +33&nbsp;6&nbsp;14&nbsp;92&nbsp;51&nbsp;08.
                </p>
            </LegalSection>

            <LegalSection title="Indépendance vis-à-vis de Vinted">
                <p>
                    SnipAlert est un service indépendant, ni affilié à Vinted ni
                    approuvé par Vinted. Les marques citées sur le site
                    appartiennent à leurs propriétaires.
                </p>
            </LegalSection>

            <LegalSection title="Propriété intellectuelle">
                <p>
                    Le nom, le logo, les textes et les visuels de SnipAlert ne
                    peuvent pas être repris sans l&apos;accord de FORMASTAR.
                </p>
            </LegalSection>

            <LegalSection title="Cookies">
                <p>
                    SnipAlert utilise seulement les cookies nécessaires à la
                    connexion. Le site n&apos;a ni cookie publicitaire ni outil
                    de mesure d&apos;audience.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
