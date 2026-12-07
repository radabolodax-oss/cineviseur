import { AFFILIATE } from "../lib/site";
import Icon from "./Icon";

export default function CinemaGiftsCard() {
  const tag = AFFILIATE.amazonTag || "cineviseur-21";
  const boxUrl = `https://www.amazon.fr/s?k=coffret+cinema+places+cultur+in+the+city+wonderbox&tag=${encodeURIComponent(tag)}`;

  return (
    <section className="mt-12 overflow-hidden rounded-2xl p-6 sm:p-8 surface" aria-label="Coffrets et places de cinéma">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-emerald-400 mb-2">
            Idée cadeau cinéphile · Valable partout en France
          </p>

          <h3 className="font-display font-semibold text-xl sm:text-2xl text-white tracking-tight">
            Offrir ou s'offrir une séance : coffrets et box cinéma
          </h3>

          <p className="mt-2 text-sm text-white/70 leading-relaxed">
            Profitez de places de cinéma à tarif préférentiel valables dans plus de 1 800 salles partenaires en France (Pathé, UGC, CGR, MK2 et cinémas indépendants d'art et essai).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <Icon name="check" className="w-3.5 h-3.5 text-emerald-400" /> 1 à 2 ans de validité
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="check" className="w-3.5 h-3.5 text-emerald-400" /> Choix libre du film et de la séance
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="check" className="w-3.5 h-3.5 text-emerald-400" /> Réservation en ligne ou en caisse
            </span>
          </div>
        </div>

        <div className="shrink-0 flex items-center">
          <a
            href={boxUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="btn-ghost w-full sm:w-auto !px-5 !py-3 text-sm"
          >
            <Icon name="popcorn" className="w-4 h-4 text-white/70" />
            <span>Découvrir les coffrets cinéma</span>
            <Icon name="arrowRight" className="w-3.5 h-3.5 text-white/50" />
          </a>
        </div>
      </div>
    </section>
  );
}
