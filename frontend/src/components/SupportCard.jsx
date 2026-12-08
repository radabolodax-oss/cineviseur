import { AFFILIATE } from "../lib/site";
import Icon from "./Icon";

export default function SupportCard() {
  const kofiUrl = AFFILIATE.kofiUrl || "https://ko-fi.com/cineviseur";

  return (
    <article className="p-6 sm:p-7 rounded-2xl surface mt-8" aria-label="Soutenir CineViseur">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-emerald-400 mb-2">
            Projet indépendant · Don libre
          </p>

          <h3 className="font-display font-semibold text-lg sm:text-xl text-white">
            Vous aimez CineViseur ? Soutenez le projet
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-white/65 leading-relaxed">
            CineViseur est développé de manière indépendante, sans revente de données et avec un stockage local dans votre navigateur. Vous pouvez soutenir l'hébergement avec un don libre.
          </p>
        </div>

        <div className="shrink-0">
          <a
            href={kofiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost !px-5 !py-2.5 text-sm !border-amber-500/35 !text-amber-200 hover:!bg-amber-500/15"
          >
            <Icon name="coffee" className="w-4 h-4 text-amber-300" />
            <span>Offrir un café</span>
          </a>
        </div>
      </div>
    </article>
  );
}
