import {
    ContactLine,
    LegalPage,
    LegalSection,
} from "@/components/marketing/legal-page";
import { readLegalContact } from "@/lib/legal";
import { buildMarketingMetadata } from "@/lib/seo";
import { connection } from "next/server";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "Politique de confidentialité | SnipAlert",
        description:
            "Les données que SnipAlert utilise, pourquoi, combien de temps et comment les faire supprimer.",
        path: "/confidentialite",
    });
}

export default async function PrivacyPage() {
    await connection();
    const { email } = readLegalContact();

    return (
        <LegalPage
            title="Politique de confidentialité"
            updated="31 décembre 2026"
        >
            <LegalSection title="Qui est responsable de tes données">
                <p>
                    FORMASTAR, SASU, 26 rue Jules Lefebvre, RDC, 02130
                    Fère-en-Tardenois. Pour toute question ou demande :{" "}
                    <ContactLine email={email} />.
                </p>
            </LegalSection>

            <LegalSection title="Les données que nous utilisons">
                <ul>
                    <li>
                        <strong>Ton compte :</strong> adresse e-mail, nom
                        affiché, image de profil si elle existe, date de
                        création et dernière visite.
                    </li>
                    <li>
                        <strong>Ton utilisation :</strong> alertes, filtres,
                        annonces trouvées, réglages et journal des actions
                        importantes du compte.
                    </li>
                    <li>
                        <strong>Tes notifications :</strong> identifiant de ta
                        discussion Telegram, lien de ton webhook Discord ou
                        identifiant technique de ton appareil, seulement si tu
                        actives ces options.
                    </li>
                    <li>
                        <strong>Ton suivi de revente :</strong> achats, ventes
                        et frais que tu saisis toi-même.
                    </li>
                    <li>
                        <strong>Ton abonnement :</strong> état, dates et numéros
                        de client et d&apos;abonnement Stripe. Nous ne recevons
                        jamais ton numéro de carte complet.
                    </li>
                </ul>
                <p>
                    Nous ne demandons pas ton mot de passe Vinted.
                    L&apos;adresse e-mail est nécessaire pour créer un compte.
                    Le reste dépend des fonctions que tu utilises.
                </p>
            </LegalSection>

            <LegalSection title="Pourquoi nous les utilisons">
                <ul>
                    <li>
                        Fournir le service, envoyer tes alertes et gérer ton
                        abonnement. C&apos;est nécessaire au contrat.
                    </li>
                    <li>
                        Protéger le service contre les abus et corriger les
                        pannes. C&apos;est notre intérêt légitime.
                    </li>
                    <li>
                        Tenir notre comptabilité. C&apos;est une obligation
                        légale.
                    </li>
                    <li>
                        Envoyer des notifications sur ton appareil. C&apos;est
                        avec ton accord, que tu peux retirer dans les réglages.
                    </li>
                </ul>
                <p>
                    Nous ne vendons pas tes données et nous n&apos;affichons pas
                    de publicité.
                </p>
            </LegalSection>

            <LegalSection title="Les données des vendeurs Vinted">
                <p>
                    Pour afficher une annonce, SnipAlert utilise des
                    informations publiques de Vinted : pseudo et numéro du
                    vendeur, pays, note, nombre d&apos;avis, texte et photos de
                    l&apos;annonce. Elles servent à informer nos membres et à
                    repérer les annonces suspectes, ce qui relève de notre
                    intérêt légitime. Un vendeur peut s&apos;y opposer en
                    écrivant à <ContactLine email={email} />.
                </p>
            </LegalSection>

            <LegalSection title="Qui y a accès">
                <ul>
                    <li>NVHCloud, qui héberge le site ;</li>
                    <li>Auth0 (Okta), pour la connexion ;</li>
                    <li>Stripe, pour le paiement ;</li>
                    <li>
                        Telegram, Discord, Apple, Google, Mozilla ou Microsoft,
                        selon les notifications que tu actives.
                    </li>
                </ul>
                <p>
                    Certains de ces prestataires sont américains et peuvent
                    traiter des données hors de l&apos;Union européenne. Ces
                    transferts s&apos;appuient sur les garanties prévues par le
                    RGPD, comme les clauses contractuelles types ou le cadre de
                    protection des données UE et États-Unis.
                </p>
            </LegalSection>

            <LegalSection title="Combien de temps nous les gardons">
                <ul>
                    <li>
                        Compte, alertes et suivi de revente : tant que ton
                        compte existe, puis suppression sous un mois après ta
                        demande.
                    </li>
                    <li>
                        Factures et paiements : dix ans, comme la loi
                        l&apos;exige.
                    </li>
                    <li>
                        Appareils et discussions de notification : jusqu&apos;à
                        ce que tu les retires ou qu&apos;ils ne répondent plus.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection title="Tes droits">
                <p>
                    Tu peux demander une copie de tes données, les faire
                    corriger ou supprimer, limiter leur utilisation, t&apos;y
                    opposer ou les récupérer dans un format courant. Écris à{" "}
                    <ContactLine email={email} />. Nous répondons sous un mois.
                </p>
                <p>
                    Si la réponse ne te convient pas, tu peux déposer une
                    plainte auprès de la <a href="https://www.cnil.fr">CNIL</a>.
                </p>
            </LegalSection>

            <LegalSection title="Cookies et stockage sur ton appareil">
                <p>
                    Nous utilisons seulement les cookies nécessaires à la
                    connexion et le stockage de quelques réglages
                    d&apos;affichage dans ton navigateur. Il n&apos;y a ni
                    cookie publicitaire ni mesure d&apos;audience.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
