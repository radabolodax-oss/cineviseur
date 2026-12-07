import { useState, useEffect } from "react";
import { AFFILIATE } from "../lib/site";
import Icon from "./Icon";

export default function PrimeBanner({ className = "" }) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("cv_dismiss_prime_banner") === "1") {
        setDismissed(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("cv_dismiss_prime_banner", "1");
    } catch {
      // ignore
    }
  };

  if (dismissed) return null;

  const affiliateUrl = `https://www.amazon.fr/tryprimefree?tag=${encodeURIComponent(AFFILIATE.amazonTag || "cineviseur-21")}`;

  return (
    <aside
      aria-label="Offre partenaire Prime Video"
      className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 surface ${className}`}
    >
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-3.5 right-3.5 w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-white/50 hover:text-white transition-colors"
        title="Fermer cette bannière"
        aria-label="Fermer"
      >
        <Icon name="x" className="w-3.5 h-3.5" />
      </button>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 pr-8 md:pr-0">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-white/50 mb-1.5">
            Offre partenaire · 30 jours offerts
          </p>

          <h3 className="font-display font-semibold text-lg sm:text-xl text-white tracking-tight leading-snug">
            30 jours offerts sur Prime Video pour regarder vos films depuis le canapé
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-white/65 leading-relaxed">
            Accédez au catalogue de films, séries et créations originales sans engagement, résiliable en un clic.
          </p>

          <p className="mt-2 text-[11px] text-white/40">
            Lien affilié Amazon : CineViseur perçoit une commission sur les inscriptions éligibles.
          </p>
        </div>

        <div className="shrink-0 flex items-center">
          <a
            href={affiliateUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="btn-ghost w-full sm:w-auto !px-5 !py-2.5 text-xs sm:text-sm"
          >
            <span>Activer mes 30 jours gratuits</span>
            <Icon name="arrowRight" className="w-3.5 h-3.5 text-white/60" />
          </a>
        </div>
      </div>
    </aside>
  );
}
