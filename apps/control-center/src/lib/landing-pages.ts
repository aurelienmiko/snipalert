export type LandingSection = {
    title: string;
    paragraphs?: string[];
    list?: string[];
    steps?: string[];
};

export type LandingPage = {
    slug: string;
    /** Short name for links and breadcrumbs. */
    label: string;
    title: string;
    description: string;
    heading: string;
    intro: string;
    sections: LandingSection[];
    questions: { question: string; answer: string }[];
};

/** Public pages that each answer one search people make on Google. */
export const LANDING_PAGES: LandingPage[] = [
    {
        slug: "alerte-vinted",
        label: "Alerte Vinted",
        title: "Alerte Vinted : notification quasi instantanée | SnipAlert",
        description:
            "Crée une alerte Vinted gratuite avec ta marque, ta taille et ton prix. Tu reçois une notification sur ton téléphone, Telegram ou Discord.",
        heading:
            "Crée une alerte Vinted et sois prévenu des nouvelles annonces",
        intro: "Tu cherches un article précis sur Vinted et il part toujours avant toi ? Une alerte Vinted fait la recherche à ta place et t'envoie une notification quand une annonce correspond.",
        sections: [
            {
                title: "Comment créer une alerte Vinted",
                steps: [
                    "Donne un nom à ton alerte, par exemple « Veste Carhartt L ».",
                    "Ajoute tes mots-clés, ou colle le lien d'une recherche Vinted : les filtres se remplissent tout seuls.",
                    "Fixe un prix maximum, puis la marque, la taille ou l'état si tu veux être plus précis.",
                    "Choisis où recevoir tes notifications Vinted : téléphone, ordinateur, Telegram ou Discord.",
                ],
            },
            {
                title: "Une bonne alerte est une alerte précise",
                paragraphs: [
                    "Avec « nike », tu recevras des centaines d'annonces. Avec « nike dunk low », une pointure et un prix maximum, tu ne reçois que ce que tu pourrais vraiment acheter.",
                    "Pense aux mots à exclure. Pour un téléphone, retire « coque » et « pièces ». Pour un vêtement, retire « taché » ou « troué ».",
                ],
            },
            {
                title: "À quelle vitesse arrive l'alerte ?",
                paragraphs: [
                    "Avec l'offre gratuite, SnipAlert vérifie Vinted toutes les 5 minutes. Avec Premium, c'est toutes les 10 secondes, pour 20 alertes en même temps : l'alerte est quasi instantanée.",
                    "La notification affiche le prix et l'état. Tu la touches, l'annonce s'ouvre sur Vinted et tu décides.",
                ],
            },
        ],
        questions: [
            {
                question: "L'alerte Vinted est-elle gratuite ?",
                answer: "Oui, l'offre Free comprend une alerte active, sans carte bancaire. Premium permet d'en avoir 20 et de les vérifier plus souvent.",
            },
            {
                question: "Dois-je donner mon mot de passe Vinted ?",
                answer: "Non. SnipAlert ne se connecte pas à ton compte Vinted et ne te demande jamais tes identifiants.",
            },
            {
                question: "Ça marche sur iPhone ?",
                answer: "Oui, sur iPhone, Android et ordinateur. Sur iPhone, ajoute SnipAlert à ton écran d'accueil pour recevoir les notifications.",
            },
        ],
    },
    {
        slug: "bot-vinted",
        label: "Bot Vinted",
        title: "Bot Vinted d'alerte, sans donner ton mot de passe | SnipAlert",
        description:
            "Bot Vinted de surveillance : il repère les nouvelles annonces et te prévient. Pas d'achat automatique, pas de mot de passe Vinted à donner.",
        heading:
            "Un bot Vinted qui surveille les annonces et te laisse acheter",
        intro: "Un bot Vinted est un programme qui fait à ta place une tâche répétitive sur Vinted. SnipAlert fait une seule chose : surveiller les nouvelles annonces et te prévenir.",
        sections: [
            {
                title: "Les différents types de bot Vinted",
                list: [
                    "Le bot d'alerte, ou « monitor » : il surveille les nouvelles annonces et envoie une notification. C'est ce que fait SnipAlert.",
                    "Le bot d'achat automatique, ou « autobuy » : il achète tout seul avec ton compte, y compris un article que tu aurais refusé en voyant les photos.",
                    "Le bot de vente : il republie tes annonces ou envoie des messages depuis ton compte.",
                ],
            },
            {
                title: "Pourquoi SnipAlert n'achète pas à ta place",
                paragraphs: [
                    "Une photo floue, un défaut dans la description, un vendeur sans avis : c'est toi qui le vois le mieux. SnipAlert te donne l'information vite, tu gardes la décision.",
                    "Tu n'as donc ni mot de passe ni compte Vinted à connecter.",
                ],
            },
            {
                title: "Un bot Vinted est-il autorisé ?",
                paragraphs: [
                    "Les conditions d'utilisation de Vinted limitent les outils automatisés. Les bots qui agissent avec ton compte t'exposent le plus, car c'est ton compte qui fait l'action.",
                    "SnipAlert n'utilise pas ton compte. C'est un service indépendant, ni affilié à Vinted ni approuvé par Vinted.",
                ],
            },
        ],
        questions: [
            {
                question: "Existe-t-il un bot Vinted gratuit ?",
                answer: "Oui. L'offre Free de SnipAlert surveille une recherche Vinted toutes les 5 minutes, sans carte bancaire.",
            },
            {
                question: "Faut-il installer quelque chose ?",
                answer: "Non. Tout se passe sur le site. Ton ordinateur peut être éteint, la surveillance continue.",
            },
            {
                question: "Le bot fonctionne-t-il sur Telegram et Discord ?",
                answer: "Oui, tu peux recevoir tes alertes sur Telegram, sur Discord ou directement en notification sur ton téléphone.",
            },
        ],
    },
    {
        slug: "bot-vinted-discord",
        label: "Bot Vinted Discord et Telegram",
        title: "Bot Vinted Discord et Telegram : alertes en direct | SnipAlert",
        description:
            "Reçois les nouvelles annonces Vinted sur Discord ou Telegram, avec la photo, le prix, l'état et le lien. Rien à installer ni à coder.",
        heading: "Reçois tes alertes Vinted sur Discord ou Telegram",
        intro: "Tu veux un bot Vinted sur Discord ou Telegram sans installer de programme ? Crée ta recherche sur SnipAlert et choisis où envoyer les annonces.",
        sections: [
            {
                title: "Recevoir les annonces Vinted sur Discord",
                steps: [
                    "Dans ton serveur Discord, ouvre les paramètres d'un salon, puis Intégrations et Webhooks.",
                    "Crée un webhook et copie son lien.",
                    "Colle ce lien dans ton alerte SnipAlert et envoie un message de test.",
                ],
            },
            {
                title: "Recevoir les annonces Vinted sur Telegram",
                paragraphs: [
                    "Dans les réglages de SnipAlert, clique sur « Connecter Telegram » et envoie au bot la commande affichée. Tes alertes arrivent ensuite dans ta discussion.",
                ],
            },
            {
                title: "Discord, Telegram ou notification sur le téléphone ?",
                list: [
                    "La notification sur le téléphone est la plus simple si tu es seul.",
                    "Telegram garde un historique clair de toutes tes annonces.",
                    "Discord est pratique à plusieurs, avec un salon par recherche : sneakers, vêtements, jeux vidéo.",
                ],
            },
        ],
        questions: [
            {
                question: "Puis-je avoir un salon Discord par alerte ?",
                answer: "Oui. Chaque alerte peut utiliser son propre webhook, donc son propre salon.",
            },
            {
                question: "Que contient le message ?",
                answer: "La photo, le prix, la taille, l'état, les informations sur le vendeur quand elles sont disponibles et le lien vers l'annonce Vinted.",
            },
            {
                question: "Est-ce inclus dans l'offre gratuite ?",
                answer: "Oui, Discord et Telegram sont compris dans Free comme dans Premium.",
            },
        ],
    },
    {
        slug: "bonnes-affaires-vinted",
        label: "Bonnes affaires Vinted",
        title: "Bonnes affaires Vinted : comment les trouver | SnipAlert",
        description:
            "Trouve les bonnes affaires sur Vinted : recherches à créer, bon prix, vendeurs fiables et arnaques à éviter. Avec une alerte pour arriver à temps.",
        heading: "Trouver les bonnes affaires sur Vinted avant les autres",
        intro: "Les articles bien placés en prix partent vite. Pour les avoir, il faut savoir quoi chercher, reconnaître un bon prix et arriver à temps.",
        sections: [
            {
                title: "Cherche comme un vendeur écrit",
                paragraphs: [
                    "Beaucoup de vendeurs ne mettent pas le nom exact du modèle. Essaie plusieurs façons de le dire : « veste carhartt », « blouson carhartt », « carhartt detroit ». Dans SnipAlert, sépare-les par des virgules dans la même alerte.",
                    "Regarde aussi les autres pays. Un même article peut être moins cher sur Vinted Italie ou Espagne. Vérifie simplement que le vendeur envoie chez toi.",
                ],
            },
            {
                title: "Reconnais un bon prix",
                paragraphs: [
                    "Compare avec plusieurs annonces du même article, dans le même état. Un prix demandé n'est pas un prix de vente, donc ne te fie pas à une seule annonce.",
                    "Avec Premium, SnipAlert fait cette comparaison et affiche l'écart avec le marché quand il y a assez d'annonces semblables.",
                ],
            },
            {
                title: "Méfie-toi des prix trop beaux",
                list: [
                    "Un prix très bas sur un article de marque peut cacher une copie.",
                    "Un compte tout neuf, sans avis, mérite plus de prudence.",
                    "Demande des photos de l'étiquette, des coutures ou du numéro de série.",
                    "Paie toujours sur Vinted, jamais par un lien reçu en message.",
                ],
            },
        ],
        questions: [
            {
                question: "Quand sortent les meilleures affaires sur Vinted ?",
                answer: "À toute heure, puisque chacun publie quand il veut. C'est pour cela qu'une alerte est plus efficace que de rafraîchir l'application.",
            },
            {
                question: "Peut-on recevoir seulement les bons prix ?",
                answer: "Oui, avec Premium. Tu choisis une réduction minimum par rapport au marché, par exemple 30 %, et SnipAlert ne te prévient que pour ces annonces.",
            },
        ],
    },
    {
        slug: "achat-revente-vinted",
        label: "Achat-revente Vinted",
        title: "Achat-revente Vinted : trouver et suivre ses marges | SnipAlert",
        description:
            "Achat-revente sur Vinted : choisir une niche, trouver des articles sous le prix du marché, calculer sa marge et rester en règle.",
        heading:
            "Achat-revente sur Vinted : achète au bon prix, suis tes marges",
        intro: "En achat-revente, tu gagnes de l'argent à l'achat. Plus tu repères tôt un article sous son prix, plus il te reste de marge à la revente.",
        sections: [
            {
                title: "Commence par une niche que tu connais",
                paragraphs: [
                    "Vestes de travail, sneakers, jeans Levi's, jeux Switch, sacs en cuir : choisis un type d'article dont tu connais les prix et les défauts. Tu décideras plus vite et tu te tromperas moins.",
                    "Crée ensuite une alerte par modèle plutôt qu'une grande recherche. Tu verras rapidement lesquelles te rapportent.",
                ],
            },
            {
                title: "Calcule ta marge avant d'acheter",
                list: [
                    "Prix d'achat, protection acheteurs et livraison compris.",
                    "Emballage, nettoyage ou réparation.",
                    "Prix de vente réaliste, en gardant de la place pour une négociation.",
                    "Cotisations et impôts selon ton statut.",
                ],
            },
            {
                title: "Garde tes comptes au même endroit",
                paragraphs: [
                    "SnipAlert Premium note tes achats, ton stock, tes ventes et tes frais. Tu vois ce que chaque article t'a vraiment rapporté et ce qui dort en stock.",
                ],
            },
            {
                title: "Reste en règle",
                paragraphs: [
                    "Vendre ses propres affaires et acheter pour revendre sont deux choses différentes. En France, acheter régulièrement pour revendre est une activité commerciale, à déclarer. Le site service-public.fr explique les démarches.",
                ],
            },
        ],
        questions: [
            {
                question: "Quel outil pour l'achat-revente sur Vinted ?",
                answer: "Il te faut de quoi repérer les annonces, estimer le prix et suivre tes marges. SnipAlert Premium réunit les trois.",
            },
            {
                question: "Combien d'alertes faut-il pour commencer ?",
                answer: "Une seule suffit pour tester une niche avec l'offre gratuite. Passe à Premium quand tu veux en suivre plusieurs en même temps.",
            },
            {
                question: "Est-ce que SnipAlert garantit des bénéfices ?",
                answer: "Non. L'outil t'aide à trouver des annonces et à comparer les prix. Le résultat dépend de tes choix d'achat et de vente.",
            },
        ],
    },
    {
        slug: "prix-vinted",
        label: "Estimer un prix Vinted",
        title: "Prix Vinted : estimer un article et suivre sa baisse | SnipAlert",
        description:
            "Combien vaut un article sur Vinted ? Compare-le aux annonces semblables et reçois une notification quand son prix baisse.",
        heading: "Estime un prix sur Vinted et suis les baisses",
        intro: "180 €, est-ce une bonne affaire ou le prix habituel ? Pour le savoir, il faut comparer avec les autres annonces du même article.",
        sections: [
            {
                title: "Comment estimer le prix d'un article Vinted",
                steps: [
                    "Cherche exactement le même modèle, dans la même taille ou capacité.",
                    "Compare des articles dans le même état.",
                    "Retire les prix les plus bas et les plus hauts, souvent des erreurs, des copies ou des vendeurs trop gourmands.",
                    "Regarde le prix du milieu : c'est le prix médian.",
                ],
            },
            {
                title: "SnipAlert fait la comparaison pour toi",
                paragraphs: [
                    "Avec Premium, chaque nouvelle annonce est comparée aux annonces semblables que SnipAlert a vues. Tu lis directement « 32 % sous le marché » ou « Au prix du marché ».",
                    "S'il n'y a pas assez d'annonces comparables, SnipAlert ne donne pas de pourcentage. Ce sont des prix demandés, pas des prix de vente.",
                ],
            },
            {
                title: "Être prévenu quand un prix baisse sur Vinted",
                paragraphs: [
                    "L'article te plaît mais il est trop cher ? Mets-le en suivi de prix. Quand le vendeur baisse son prix, tu reçois une notification.",
                ],
            },
        ],
        questions: [
            {
                question: "L'estimation fonctionne-t-elle pour les vêtements ?",
                answer: "Oui, quand il y a assez d'annonces du même modèle, par exemple une paire de sneakers ou une veste connue. Pour une pièce rare, il n'y a souvent rien à comparer.",
            },
            {
                question: "Le suivi des baisses de prix est-il gratuit ?",
                answer: "Il fait partie de l'offre Premium.",
            },
        ],
    },
];

export const LANDING_PATHS = LANDING_PAGES.map(({ slug }) => `/${slug}`);

export function getLandingPage(slug: string) {
    return LANDING_PAGES.find((page) => page.slug === slug) ?? null;
}
