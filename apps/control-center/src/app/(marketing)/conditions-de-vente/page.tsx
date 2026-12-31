import {
    ContactLine,
    LegalPage,
    LegalSection,
} from "@/components/marketing/legal-page";
import { readLegalContact } from "@/lib/legal";
import { PLANS, PREMIUM_PRICE_LABEL, WITHDRAWAL_DAYS } from "@/lib/plans";
import { buildMarketingMetadata } from "@/lib/seo";
import { connection } from "next/server";
import Link from "next/link";

export function generateMetadata() {
    return buildMarketingMetadata({
        title: "Conditions générales de vente | SnipAlert",
        description:
            "Prix, paiement, résiliation, rétractation et garanties de SnipAlert.",
        path: "/conditions-de-vente",
    });
}

export default async function TermsPage() {
    await connection();
    const { email, phone, mediator } = readLegalContact();

    return (
        <LegalPage
            title="Conditions générales de vente et d'utilisation"
            updated="31 décembre 2026"
        >
            <LegalSection title="1. Qui vend le service">
                <p>
                    SnipAlert est proposé par FORMASTAR, SASU au capital de
                    1&nbsp;€, 26 rue Jules Lefebvre, RDC, 02130
                    Fère-en-Tardenois, RCS Soissons 938&nbsp;147&nbsp;659.
                    Contact : <ContactLine email={email} />
                    {phone && `, ${phone}`}.
                </p>
                <p>
                    Ces conditions s&apos;appliquent à toute personne qui crée
                    un compte ou s&apos;abonne.
                </p>
            </LegalSection>

            <LegalSection title="2. Le service">
                <p>
                    SnipAlert surveille les annonces publiques de Vinted selon
                    tes critères et t&apos;envoie une notification. Le service
                    n&apos;achète rien et n&apos;envoie aucun message à ta
                    place.
                </p>
                <ul>
                    <li>
                        <strong>Free :</strong> {PLANS.free.alerts} alerte
                        active, vérifiée toutes les 5 minutes.
                    </li>
                    <li>
                        <strong>Premium :</strong> {PLANS.premium.alerts}{" "}
                        alertes actives, vérifiées toutes les 30 secondes, prix
                        du marché, signaux d&apos;arnaque, suivi des baisses de
                        prix, suivi des achats et des ventes.
                    </li>
                </ul>
                <p>
                    Ces fréquences sont celles de nos vérifications. Une annonce
                    peut arriver plus tard si Vinted, le réseau ou ton appareil
                    est lent ou indisponible.
                </p>
                <p>
                    Il te faut un navigateur récent et une connexion internet.
                    Sur iPhone, les notifications demandent d&apos;ajouter
                    SnipAlert à l&apos;écran d&apos;accueil.
                </p>
            </LegalSection>

            <LegalSection title="3. Un service indépendant de Vinted">
                <p>
                    SnipAlert n&apos;est ni affilié à Vinted ni approuvé par
                    Vinted. Le service dépend de l&apos;accès aux annonces
                    publiques de Vinted. Si cet accès devient impossible, nous
                    pouvons arrêter le service et nous remboursons la période
                    payée et non utilisée.
                </p>
                <p>
                    Les estimations de prix et les signaux d&apos;arnaque sont
                    des indices calculés automatiquement. Ils ne garantissent ni
                    l&apos;authenticité d&apos;un article, ni un bénéfice à la
                    revente. La vente se fait entre toi et le vendeur, sur
                    Vinted.
                </p>
            </LegalSection>

            <LegalSection title="4. Prix et paiement">
                <p>
                    Premium coûte {PREMIUM_PRICE_LABEL} par mois. C&apos;est le
                    prix total que tu paies. FORMASTAR ne facture pas de TVA.
                </p>
                <p>
                    Le paiement se fait par carte, sur la page sécurisée de
                    Stripe. SnipAlert ne voit pas ton numéro de carte. Le
                    premier mois est payé à la commande et Premium est activé
                    dès que le paiement est confirmé. L&apos;abonnement se
                    renouvelle ensuite chaque mois, à la même date, jusqu&apos;à
                    ce que tu le résilies.
                </p>
                <p>
                    Si un paiement échoue, Stripe peut le présenter à nouveau.
                    Sans paiement, ton compte repasse en Free.
                </p>
                <p>
                    Si le prix change, nous te prévenons par e-mail au moins 30
                    jours avant. Tu peux résilier avant qu&apos;il
                    s&apos;applique.
                </p>
            </LegalSection>

            <LegalSection title="5. Résilier">
                <p>
                    Tu peux résilier à tout moment, sans frais et sans raison,
                    dans{" "}
                    <Link href="/login?returnTo=/abonnement">
                        Abonnement, « Résilier ou gérer mon contrat »
                    </Link>
                    . Tu gardes Premium jusqu&apos;à la fin du mois payé, puis
                    ton compte repasse en Free. Une seule alerte reste alors
                    active, les autres sont mises en pause.
                </p>
            </LegalSection>

            <LegalSection title="6. Droit de rétractation">
                <p>
                    Si tu es un consommateur, tu as {WITHDRAWAL_DAYS} jours
                    après la date de ton abonnement pour changer d&apos;avis,
                    sans donner de raison. Tu es remboursé en entier, même si tu
                    as déjà utilisé Premium.
                </p>
                <p>
                    Va dans{" "}
                    <Link href="/login?returnTo=/abonnement">
                        Abonnement, « Renoncer au contrat ici »
                    </Link>
                    , ou envoie une déclaration claire à{" "}
                    <ContactLine email={email} />, par exemple : « Je vous
                    notifie ma rétractation du contrat SnipAlert Premium
                    souscrit le [date]. Nom, adresse e-mail du compte, date. »
                </p>
                <p>
                    Le remboursement est fait au plus tard {WITHDRAWAL_DAYS}{" "}
                    jours après ta demande, sur le moyen de paiement utilisé.
                </p>
            </LegalSection>

            <LegalSection title="7. Garanties légales">
                <div className="space-y-3 rounded-2xl border-2 p-5 text-base">
                    <p>
                        Le consommateur a droit à la mise en œuvre de la
                        garantie légale de conformité en cas d&apos;apparition
                        d&apos;un défaut de conformité durant toute la durée de
                        l&apos;abonnement à compter de la fourniture du service
                        numérique. Durant ce délai légal, le consommateur
                        n&apos;est tenu d&apos;établir que l&apos;existence du
                        défaut de conformité et non la date d&apos;apparition de
                        celui-ci.
                    </p>
                    <p>
                        La garantie légale de conformité emporte obligation de
                        fournir toutes les mises à jour nécessaires au maintien
                        de la conformité du service numérique durant toute la
                        durée de l&apos;abonnement.
                    </p>
                    <p>
                        La garantie légale de conformité donne au consommateur
                        droit à la mise en conformité du service numérique sans
                        retard injustifié suivant sa demande, sans frais et sans
                        inconvénient majeur pour lui.
                    </p>
                    <p>
                        Le consommateur peut obtenir une réduction du prix en
                        conservant le service numérique, ou il peut mettre fin
                        au contrat en se faisant rembourser intégralement contre
                        renoncement au service numérique, si :
                    </p>
                    <p>
                        1° Le professionnel refuse de mettre le service
                        numérique en conformité ;
                        <br />
                        2° La mise en conformité du service numérique est
                        retardée de manière injustifiée ;
                        <br />
                        3° La mise en conformité du service numérique ne peut
                        intervenir sans frais imposés au consommateur ;
                        <br />
                        4° La mise en conformité du service numérique occasionne
                        un inconvénient majeur pour le consommateur ;
                        <br />
                        5° La non-conformité du service numérique persiste en
                        dépit de la tentative de mise en conformité du
                        professionnel restée infructueuse.
                    </p>
                    <p>
                        Le consommateur a également droit à une réduction du
                        prix ou à la résolution du contrat lorsque le défaut de
                        conformité est si grave qu&apos;il justifie que la
                        réduction du prix ou la résolution du contrat soit
                        immédiate. Le consommateur n&apos;est alors pas tenu de
                        demander la mise en conformité du service numérique au
                        préalable.
                    </p>
                    <p>
                        Dans les cas où le défaut de conformité est mineur, le
                        consommateur n&apos;a droit à l&apos;annulation du
                        contrat que si le contrat ne prévoit pas le paiement
                        d&apos;un prix.
                    </p>
                    <p>
                        Toute période d&apos;indisponibilité du service
                        numérique en vue de sa remise en conformité suspend la
                        garantie qui restait à courir jusqu&apos;à la fourniture
                        du service numérique de nouveau conforme.
                    </p>
                    <p>
                        Ces droits résultent de l&apos;application des articles
                        L. 224-25-1 à L. 224-25-31 du code de la consommation.
                    </p>
                    <p>
                        Le professionnel qui fait obstacle de mauvaise foi à la
                        mise en œuvre de la garantie légale de conformité
                        encourt une amende civile d&apos;un montant maximal de
                        300&nbsp;000 euros, qui peut être porté jusqu&apos;à
                        10&nbsp;% du chiffre d&apos;affaires moyen annuel
                        (article L. 242-18-1 du code de la consommation).
                    </p>
                    <p>
                        Le consommateur bénéficie également de la garantie
                        légale des vices cachés en application des articles 1641
                        à 1649 du code civil, pendant une durée de deux ans à
                        compter de la découverte du défaut. Cette garantie donne
                        droit à une réduction de prix si le service numérique
                        est conservé ou à un remboursement intégral contre
                        renoncement au service numérique.
                    </p>
                </div>
                <p>
                    Pour utiliser une garantie, écris à{" "}
                    <ContactLine email={email} />.
                </p>
            </LegalSection>

            <LegalSection title="8. Ton compte">
                <p>
                    Donne une adresse e-mail valable et garde ton mot de passe
                    pour toi. Un compte sert à une seule personne : ne le
                    revends pas et ne republie pas nos alertes sous forme de
                    service.
                </p>
                <p>
                    Il est interdit d&apos;utiliser SnipAlert pour harceler un
                    vendeur, contourner les limites de ton abonnement ou
                    perturber le service. En cas d&apos;abus, nous pouvons
                    suspendre le compte après t&apos;avoir prévenu, sauf
                    urgence.
                </p>
            </LegalSection>

            <LegalSection title="9. Un problème ?">
                <p>
                    Écris d&apos;abord à <ContactLine email={email} />. On
                    cherche une solution avec toi.
                </p>
                {mediator && (
                    <p>
                        Si le problème n&apos;est pas réglé, un consommateur
                        peut saisir gratuitement le médiateur de la consommation
                        : {mediator}.
                    </p>
                )}
                <p>
                    Le droit français s&apos;applique. Si tu es un consommateur
                    et que tu vis dans un autre pays de l&apos;Union européenne,
                    tu gardes la protection des règles de ton pays. Tu peux
                    saisir le tribunal de ton domicile.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
