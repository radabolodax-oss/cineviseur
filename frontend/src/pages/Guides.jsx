import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import AdSlot from "../components/AdSlot";
import { ADSENSE, SITE } from "../lib/site";
import useSeo from "../hooks/useSeo";

export const GUIDES = [
  {
    slug: "quel-film-regarder-ce-soir",
    category: "Choix du soir",
    readTime: "4 min",
    date: "2026-12-07",
    title: "Quel film regarder ce soir : méthode simple pour choisir en 2 minutes",
    description:
      "Marre de scroller 40 minutes sur Netflix ou Prime Video ? Voici une méthode concrète en trois étapes pour choisir le bon film selon votre humeur et vos plateformes.",
    cta: { to: "/ce-soir", label: "Lancer la roulette du soir" },
    sections: [
      {
        heading: "Pourquoi on passe plus de temps à chercher qu'à regarder",
        paragraphs: [
          "Face à plusieurs milliers de titres répartis sur Netflix, Prime Video, Disney+, Canal+ et Max, le cerveau subit le paradoxe du choix : plus il y a d'options, plus la peur de rater un meilleur film paralyse la décision.",
          "La solution n'est pas de parcourir encore plus de listes, mais de réduire l'entonnoir à trois critères simples avant même d'allumer la télévision : la durée disponible, l'énergie du moment et les plateformes réellement incluses dans vos abonnements.",
        ],
      },
      {
        heading: "La règle des 3 filtres rapides",
        paragraphs: [
          "Commencez par fixer votre niveau d'attention. Après une longue journée, une comédie rythmée ou un thriller efficace de moins de 1 h 50 fonctionne mieux qu'un drame contemplatif de 2 h 45.",
          "Filtrez ensuite par note moyenne (7/10 et plus) et par plateforme disponible. Sur CineViseur, la page Découvrir et l'outil Ce soir appliquent ces filtres en un clic pour ne conserver que les films que vous n'avez pas encore vus.",
        ],
      },
      {
        heading: "Garder une file d'attente prête à l'avance",
        paragraphs: [
          "Le meilleur moment pour choisir un film n'est jamais à 21 h 15 quand tout le monde a faim. Dès qu'un ami vous recommande un titre ou qu'une bande-annonce vous intrigue, ajoutez-le dans votre liste locale.",
          "Le soir venu, vous n'aurez plus qu'à piocher dans 5 à 10 titres déjà validés par vos soins.",
        ],
      },
    ],
    faq: [
      {
        q: "Comment trouver un film disponible uniquement sur mes plateformes ?",
        a: "Sur CineViseur, ouvrez « Mes plateformes » dans Découvrir ou filtrez directement par Netflix, Prime Video, Disney+, Canal+ ou Max dans la page Ce soir.",
      },
      {
        q: "Faut-il créer un compte pour garder sa liste de films à voir ?",
        a: "Non. CineViseur enregistre votre watchlist, vos notes et vos séries directement dans le stockage local de votre navigateur, sans inscription ni revente de données.",
      },
    ],
  },
  {
    slug: "formats-cinema-imax-dolby-cinema-4dx",
    category: "Salles de cinéma",
    readTime: "5 min",
    date: "2026-12-07",
    title: "IMAX, Dolby Cinema, 4DX ou ICE : quel format choisir au cinéma ?",
    description:
      "Guide clair des salles premium en France (Pathé, UGC, CGR, MK2) : différences d'image, de son et de confort pour savoir quand le supplément vaut vraiment le coup.",
    cta: { to: "/cinemas", label: "Voir les cinémas près de chez moi" },
    sections: [
      {
        heading: "IMAX : l'écran géant et le ratio d'image étendu",
        paragraphs: [
          "L'IMAX mise avant tout sur la taille monumentale de l'écran et une géométrie de salle conçue pour remplir tout votre champ de vision. Pour les films tournés avec des caméras certifiées IMAX, jusqu'à 26 % d'image supplémentaire est visible en haut et en bas.",
          "C'est le format idéal pour les grands spectacles de science-fiction, les blockbusters tournés en pellicule large format et les scènes d'action panoramiques.",
        ],
      },
      {
        heading: "Dolby Cinema : le meilleur contraste et le son Dolby Atmos",
        paragraphs: [
          "Le Dolby Cinema combine une double projection laser Dolby Vision (des noirs profonds et une luminosité supérieure) avec un système audio Dolby Atmos où chaque son est positionné en trois dimensions dans la salle.",
          "Si vous privilégiez la fidélité des couleurs, les scènes sombres lisibles et des fauteuils inclinables très confortables, le Dolby Cinema reste la référence cinéphile.",
        ],
      },
      {
        heading: "4DX et ICE : sensations physiques ou immersion latérale",
        paragraphs: [
          "La 4DX ajoute des sièges dynamiques synchronisés avec l'action, du vent, de la fumée et parfois de légers effets d'eau. C'est ludique sur un film d'action ou d'animation, mais fatigant sur un drame dialogué.",
          "Les salles ICE (chez CGR) ajoutent des panneaux LED latéraux qui prolongent les teintes de l'image dans votre vision périphérique, pour une immersion plus douce que la 4DX.",
        ],
      },
    ],
    faq: [
      {
        q: "Quelle est la meilleure salle entre IMAX et Dolby Cinema ?",
        a: "Choisissez IMAX pour les films tournés au format IMAX avec un ratio étendu, et Dolby Cinema pour la meilleure qualité de noirs, le HDR Dolby Vision et le son Dolby Atmos.",
      },
      {
        q: "Comment repérer les salles IMAX ou Dolby autour de moi ?",
        a: "La page Cinémas de CineViseur liste les salles dans un rayon de 20 km avec leurs équipements et un lien direct vers l'itinéraire et la programmation.",
      },
    ],
  },
  {
    slug: "choisir-un-film-en-couple-soiree-duo",
    category: "Soirée Duo",
    readTime: "3 min",
    date: "2026-12-07",
    title: "Comment choisir un film en couple ou entre amis sans débattre",
    description:
      "Fini les négociations interminables sur le canapé : utilisez le principe du vote à l'aveugle (mode Soirée Duo) pour trouver un film qui plaît aux deux en quelques swipes.",
    cta: { to: "/swipe?duo=1", label: "Lancer une Soirée Duo" },
    sections: [
      {
        heading: "Pourquoi les propositions à voix haute échouent souvent",
        paragraphs: [
          "Quand une personne propose un film et que l'autre répond « bof, pas ce soir », la conversation tourne vite à la liste de refus. Au bout de dix titres rejetés, plus personne n'a envie de proposer quoi que ce soit.",
          "Le vote simultané et indépendant supprime cette friction : chacun indique en silence les films qui le tentent vraiment, et seul le premier film validé par les deux apparaît.",
        ],
      },
      {
        heading: "Comment fonctionne le mode Soirée Duo de CineViseur",
        paragraphs: [
          "Créez un salon en un clic depuis la page Soirée Duo ou partagez simplement le lien de votre liste à votre partenaire. Chaque personne swipe sur son propre téléphone parmi une sélection filtrée par genre ou plateforme.",
          "Dès que vous aimez le même film, un écran de match s'affiche avec le résumé, la note et les plateformes de streaming disponibles pour lancer la séance immédiatement.",
        ],
      },
    ],
    faq: [
      {
        q: "Faut-il installer une application sur les deux téléphones pour la Soirée Duo ?",
        a: "Non, un simple lien partagé dans le navigateur suffit pour rejoindre le même salon ou comparer vos deux listes.",
      },
    ],
  },
  {
    slug: "organiser-sa-watchlist-importer-letterboxd-trakt",
    category: "Organisation",
    readTime: "4 min",
    date: "2026-12-07",
    title: "Organiser sa watchlist films et séries (et importer Letterboxd ou IMDb)",
    description:
      "Comment tenir un journal de séances clair, suivre ses épisodes de séries sans oublier où l'on s'est arrêté et rapatrier son historique CSV en quelques secondes.",
    cta: { to: "/watchlist", label: "Ouvrir ma liste" },
    sections: [
      {
        heading: "Séparer la file d'attente, les séries en cours et le journal",
        paragraphs: [
          "Une liste unique où se mélangent films à voir, séries en cours et films déjà vus devient vite illisible. Diviser votre bibliothèque en trois vues — File d'attente, Séries (Up Next) et Vus & Journal — permet d'agir vite selon votre besoin.",
          "Sur CineViseur, chaque film marqué comme vu alimente votre journal chronologique et génère un billet de cinéma rétro téléchargeable avec la date et votre note.",
        ],
      },
      {
        heading: "Importer des années d'historique depuis Letterboxd ou IMDb",
        paragraphs: [
          "Si vous avez déjà noté des centaines de films ailleurs, vous n'avez pas à tout ressaisir. Exportez votre fichier CSV depuis les paramètres de Letterboxd ou IMDb, puis déposez-le dans la fenêtre d'import de Ma liste.",
          "L'import associe automatiquement chaque titre à sa fiche complète, ses affiches et son statut, tout en gardant vos données strictement sur votre appareil.",
        ],
      },
    ],
    faq: [
      {
        q: "Mes données importées sont-elles envoyées sur un serveur ?",
        a: "Non. Le fichier CSV est lu localement dans votre navigateur et enregistré dans votre stockage local CineViseur.",
      },
    ],
  },
];

function GuideIndex() {
  useSeo(
    "Guides cinéma et streaming",
    "Guides pratiques pour choisir un film ce soir, comparer les formats IMAX et Dolby Cinema, organiser votre watchlist et profiter du mode Soirée Duo."
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 pt-12 pb-20">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-emerald-400 mb-2">Guides et conseils</p>
        <h1 className="page-title mb-3">Guides cinéma et streaming</h1>
        <p className="text-white/65 text-base leading-relaxed">
          Des guides courts et pratiques pour mieux choisir vos films, comprendre les formats de salle et organiser vos séances.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            to={`/guides/${g.slug}`}
            className="p-6 sm:p-8 rounded-2xl surface hover:border-white/[0.18] transition-colors flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center gap-3 text-xs text-white/50 mb-3">
                <span className="text-emerald-400 font-medium">{g.category}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{g.readTime}</span>
              </div>
              <h2 className="font-display font-semibold text-xl sm:text-2xl text-white group-hover:text-emerald-400 transition-colors leading-snug mb-3">
                {g.title}
              </h2>
              <p className="text-sm text-white/65 leading-relaxed mb-6">{g.description}</p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
              <span>Lire le guide</span>
              <Icon name="arrowRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function GuideArticle({ guide }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: guide.date,
        dateModified: guide.date,
        inLanguage: "fr-FR",
        author: { "@type": "Organization", name: SITE.name },
        publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
      },
      ...(guide.faq?.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: guide.faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ]
        : []),
    ],
  };

  useSeo(guide.title, guide.description, jsonLd);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-20">
      <Link to="/guides" className="inline-flex items-center gap-2 text-xs text-white/55 hover:text-white transition-colors mb-6">
        <Icon name="back" className="w-3.5 h-3.5" />
        <span>Tous les guides</span>
      </Link>

      <div className="flex items-center gap-3 text-xs text-white/50 mb-3">
        <span className="text-emerald-400 font-medium">{guide.category}</span>
        <span>·</span>
        <span className="font-mono tabular-nums">{guide.readTime} de lecture</span>
      </div>

      <h1 className="page-title !text-3xl sm:!text-4xl mb-4 leading-tight">{guide.title}</h1>
      <p className="text-white/70 text-base sm:text-lg leading-relaxed mb-10">{guide.description}</p>

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display font-semibold text-xl sm:text-2xl text-white mb-3">{section.heading}</h2>
            <div className="space-y-3 text-sm sm:text-base text-white/75 leading-relaxed">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      {guide.faq?.length > 0 && (
        <section className="mt-12 pt-8 border-t border-white/[0.08]">
          <h2 className="font-display font-semibold text-xl text-white mb-5">Questions fréquentes</h2>
          <div className="space-y-4">
            {guide.faq.map((item) => (
              <div key={item.q} className="p-5 rounded-xl surface-quiet">
                <h3 className="font-medium text-base text-white mb-1.5">{item.q}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <AdSlot slotId={ADSENSE.slots?.guide} />

      <div className="mt-12 p-6 rounded-2xl surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-semibold text-lg text-white">Prêt pour votre prochaine séance ?</p>
          <p className="text-xs sm:text-sm text-white/60 mt-1">Testez directement l'outil CineViseur associé à ce guide.</p>
        </div>
        <Link to={guide.cta.to} className="btn-primary shrink-0">
          <span>{guide.cta.label}</span>
          <Icon name="arrowRight" className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}

export default function Guides() {
  const { slug } = useParams();
  if (!slug) return <GuideIndex />;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return <GuideIndex />;
  return <GuideArticle guide={guide} />;
}
