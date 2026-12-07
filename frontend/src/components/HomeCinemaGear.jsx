import { AFFILIATE } from "../lib/site";
import { Reveal } from "./motion";
import SectionTitle from "./SectionTitle";
import Icon from "./Icon";

export default function HomeCinemaGear() {
  const tag = AFFILIATE.amazonTag || "cineviseur-21";
  const makeUrl = (query) =>
    `https://www.amazon.fr/s?k=${encodeURIComponent(query)}&tag=${encodeURIComponent(tag)}`;

  const gearItems = [
    {
      title: "Vidéoprojecteurs portables 4K",
      desc: "Transformez n'importe quel mur blanc ou plafond en écran géant de 120 pouces.",
      badge: "Immersion",
      icon: "film",
      query: "videoprojecteur portable cinema maison 4k",
      cta: "Voir les projecteurs",
    },
    {
      title: "Fire TV Stick 4K Max et boîtiers",
      desc: "Toutes vos plateformes (Netflix, Prime, Canal+, Disney+) en 4K Dolby Vision avec télécommande vocale.",
      badge: "Streaming",
      icon: "tv",
      query: "fire tv stick 4k max boitier streaming",
      cta: "Découvrir les boîtiers",
    },
    {
      title: "Barres de son Dolby Atmos",
      desc: "L'acoustique enveloppante de la salle obscure sans encombrer votre salon de câbles.",
      badge: "Son cinéma",
      icon: "play",
      query: "barre de son dolby atmos home cinema",
      cta: "Explorer le son",
    },
    {
      title: "Casques TV et audio spatial",
      desc: "Vivez vos séances nocturnes à plein volume sans réveiller personne autour de vous.",
      badge: "Séance nocturne",
      icon: "star",
      query: "casque sans fil home cinema tv audio spatial",
      cta: "Choisir un casque",
    },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 my-16" aria-label="Équipement cinéma à domicile">
      <Reveal y={16}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-medium text-emerald-400 mb-1.5">
              Confort canapé · Home-cinéma
            </p>
            <SectionTitle>Le coin salon cinéphile</SectionTitle>
            <p className="mt-1 text-xs sm:text-sm text-white/60 max-w-2xl leading-relaxed">
              Pour profiter de vos séances comme en salle : vidéoprojecteurs, son immersif et boîtiers de streaming recommandés.
            </p>
          </div>
          <span className="text-[11px] font-mono text-white/40">Sélection partenaire Amazon</span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {gearItems.map((item, idx) => (
          <Reveal key={item.title} y={16} delay={idx * 0.04}>
            <a
              href={makeUrl(item.query)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex flex-col justify-between h-full p-5 sm:p-6 rounded-2xl surface hover:border-white/[0.16] transition-colors group"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/70">
                    <Icon name={item.icon} className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-white/45">
                    {item.badge}
                  </span>
                </div>
                <h4 className="font-semibold text-base text-white group-hover:text-emerald-400 transition-colors leading-snug">
                  {item.title}
                </h4>
                <p className="mt-2 text-xs text-white/60 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs font-medium text-white/80 group-hover:text-white">
                <span>{item.cta}</span>
                <Icon name="arrowRight" className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          </Reveal>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-white/40 text-right">
        Lien affilié Amazon : CineViseur perçoit une commission sur les achats éligibles.
      </p>
    </section>
  );
}
