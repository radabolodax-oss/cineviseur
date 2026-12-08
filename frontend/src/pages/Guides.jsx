import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import AdSlot from "../components/AdSlot";
import { ADSENSE, SITE } from "../lib/site";
import useSeo from "../hooks/useSeo";

const GUIDES = [
  {
    slug: "quel-film-regarder-ce-soir",
    category: "Choix du soir",
    readTime: "4 min",
    date: "2026-12-07",
    title: "Quel film regarder ce soir : méthode simple pour choisir en 2 minutes",
    description:
      "Marre de scroller 40 minutes sur Netflix ou Prime Video ? Voici une méthode en 3 étapes pour trouver un film qui colle à votre soirée.",
    cta: { to: "/ce-soir", label: "Lancer la roulette du soir" },
    sections: [
      {
        heading: "Pourquoi on passe plus de temps à chercher qu'à regarder",
        paragraphs: [
          "On connaît tous la scène. Il est 21h15, le repas est prêt, et on fait défiler Netflix, Prime Video et Disney+ pendant 40 minutes sans rien lancer.",
          "Plus le catalogue est grand, moins on arrive à trancher. Au lieu de parcourir 200 jaquettes au hasard, posez 3 limites nettes avant d'allumer la télé : la durée max (ex. 1h45), votre niveau de fatigue et vos vrais abonnements.",
        ],
      },
      {
        heading: "La règle des 3 filtres rapides",
        paragraphs: [
          "Un mardi soir après le boulot ? Oubliez le drame de 2h50. Visez un thriller tendu ou une comédie de 95 à 110 minutes.",
          "Côté qualité, un filtre à 7/10 élimine d'office les remplissages de catalogue. Sur CineViseur, les pages Découvrir et Ce soir croisent note, genre et plateforme (Netflix, Canal+, Prime Video, Max, Disney+) tout en masquant les films que vous avez déjà vus.",
        ],
      },
      {
        heading: "Préparer sa liste avant d'avoir faim",
        paragraphs: [
          "Ne choisissez jamais à chaud à 21h. Dès qu'un proche cite un bon titre ou qu'une bande-annonce vous accroche, notez-le tout de suite dans Ma liste.",
          "Le soir venu, il ne reste plus qu'à piocher dans 5 à 10 titres déjà validés. Résultat : le film démarre en 2 minutes.",
        ],
      },
    ],
    faq: [
      {
        q: "Comment trouver un film disponible uniquement sur mes plateformes ?",
        a: "Ouvrez Mes plateformes dans Découvrir ou choisissez Netflix, Prime Video, Disney+, Canal+ ou Max directement sur la page Ce soir.",
      },
      {
        q: "Faut-il créer un compte pour garder sa liste de films à voir ?",
        a: "Non. Tout reste dans votre navigateur, sans inscription ni compte à gérer.",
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
      "Pathé, UGC, CGR, MK2 : les vraies différences d'image, de son et de prix entre IMAX, Dolby Cinema, 4DX et ICE avant de payer un supplément.",
    cta: { to: "/cinemas", label: "Voir les cinémas près de chez moi" },
    sections: [
      {
        heading: "IMAX : l'écran géant et le cadre agrandi",
        paragraphs: [
          "L'IMAX joue la carte de la démesure. L'écran monte du sol au plafond et les rangées sont plus proches pour remplir tout le champ de vision.",
          "Sur les films tournés en caméras certifiées IMAX (comme Dune ou Oppenheimer), vous gagnez jusqu'à 26 % d'image en plus en haut et en bas. Pour un blockbuster de science-fiction, le supplément de 5 à 7 € se voit vraiment.",
        ],
      },
      {
        heading: "Dolby Cinema : les meilleurs noirs et le son Atmos",
        paragraphs: [
          "Si vous voulez la plus belle image, c'est ici. Le double projecteur laser Dolby Vision donne des noirs profonds et des hautes lumières précises, sans voile gris dans les scènes de nuit.",
          "Ajoutez le son Dolby Atmos à 360 degrés et des fauteuils inclinables larges : pour un film sombre, un thriller ou un grand drame, le Dolby Cinema bat l'IMAX.",
        ],
      },
      {
        heading: "4DX et ICE : à réserver aux bons films",
        paragraphs: [
          "La 4DX secoue les sièges, souffle du vent et projette parfois de la brume. C'est fun sur un film d'action ou d'animation de 1h40, mais vite pénible sur un film bavard de 2h30.",
          "Les salles ICE (chez CGR) ajoutent des panneaux lumineux sur les murs latéraux qui prolongent les couleurs de l'écran. C'est plus discret que la 4DX, mais le gain reste surtout esthétique.",
        ],
      },
    ],
    faq: [
      {
        q: "Quelle est la meilleure salle entre IMAX et Dolby Cinema ?",
        a: "Prenez IMAX si le film a été tourné au format IMAX pour profiter du cadre élargi. Sinon, prenez Dolby Cinema pour le contraste, les couleurs et le confort.",
      },
      {
        q: "Comment repérer les salles IMAX ou Dolby autour de moi ?",
        a: "La page Cinémas liste les salles dans un rayon de 20 km avec leurs formats et un accès direct aux séances.",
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
      "Arrêtez les débats de 40 minutes sur le canapé : votez chacun sur votre téléphone avec le mode Soirée Duo et gardez le premier film qui matche.",
    cta: { to: "/swipe?duo=1", label: "Lancer une Soirée Duo" },
    sections: [
      {
        heading: "Pourquoi proposer des films à voix haute bloque vite",
        paragraphs: [
          "Vous lancez une idée. On vous répond « pas ce soir ». Vous en tentez cinq autres, même résultat.",
          "Au bout de 10 refus, plus personne n'a envie de chercher. Le vote séparé casse ce blocage : chacun dit oui ou non en silence, et seul le premier film aimé par les deux s'affiche.",
        ],
      },
      {
        heading: "Comment marche la Soirée Duo sur CineViseur",
        paragraphs: [
          "Ouvrez Soirée Duo, choisissez un genre ou une plateforme, puis envoyez le lien à votre partenaire. Chacun swipe sur son propre téléphone pendant 2 minutes.",
          "Dès qu'un même film obtient deux oui, le match tombe avec sa note et l'endroit où le lancer.",
        ],
      },
    ],
    faq: [
      {
        q: "Faut-il installer une app sur les deux téléphones ?",
        a: "Non. Le lien s'ouvre directement dans Safari ou Chrome, sans compte ni téléchargement.",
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
      "Tenez un vrai journal de séances, suivez vos épisodes de séries sans vous perdre et importez votre historique CSV Letterboxd ou IMDb en 10 secondes.",
    cta: { to: "/watchlist", label: "Ouvrir ma liste" },
    sections: [
      {
        heading: "Trois listes distinctes valent mieux qu'un gros tas",
        paragraphs: [
          "Mélanger films à voir, séries en cours et films déjà vus rend toute liste inutilisable passé 30 titres.",
          "Dans Ma liste, tout est séparé en 3 onglets : File d'attente pour les prochains soirs, Séries (Up Next) pour savoir quel épisode lancer, et Vus & Journal pour vos souvenirs. Chaque film vu génère aussi son billet rétro avec date et note.",
        ],
      },
      {
        heading: "Importer des années d'historique depuis Letterboxd ou IMDb",
        paragraphs: [
          "Vous avez déjà 300 films notés ailleurs ? Ne repartez pas de zéro.",
          "Exportez votre fichier CSV depuis Letterboxd ou IMDb, puis glissez-le dans Importer CSV sur Ma liste. L'import tourne en local dans votre navigateur : vos fichiers ne partent sur aucun serveur.",
        ],
      },
    ],
    faq: [
      {
        q: "Mes données importées sont-elles envoyées sur un serveur ?",
        a: "Non. Le CSV est lu localement dans votre navigateur et sauvé sur votre appareil.",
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
