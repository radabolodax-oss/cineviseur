import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import useSeo from "../hooks/useSeo";

const SAMPLE_CARDS = [
  "Dune : Deuxième Partie",
  "Interstellar",
  "Blade Runner 2049",
  "Parasite",
  "Anatomie d'une chute",
  "Spider-Verse",
];

function readDeviceCaps() {
  if (typeof window === "undefined") return {};
  return {
    viewport: `${window.innerWidth} × ${window.innerHeight} px`,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    hoverSupported: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    standalone: window.matchMedia("(display-mode: standalone)").matches,
    touchPoints: navigator.maxTouchPoints || 0,
  };
}

export default function TouchLab() {
  useSeo("Labo Tactile (DEV)", "Banc de test mobile et tactile local pour CineViseur.");
  const [caps, setCaps] = useState(readDeviceCaps);
  const [tapCount, setTapCount] = useState(0);
  const [lastPointer, setLastPointer] = useState("—");
  const [sampleInput, setSampleInput] = useState("");
  const [sampleSelect, setSampleSelect] = useState("7");
  const [activeChip, setActiveChip] = useState("Thriller");

  useEffect(() => {
    const update = () => setCaps(readDeviceCaps());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-24 space-y-8">
      <div>
        <p className="text-xs font-medium text-emerald-400 mb-2">Environnement local uniquement</p>
        <h1 className="page-title mb-2">Labo de test tactile</h1>
        <p className="text-sm sm:text-base text-white/65 max-w-2xl leading-relaxed">
          Vérifie ici chaque réglage mobile-native sans toucher à Vercel : feedback au toucher, anti-zoom iOS 16px, scroll horizontal natif, safe areas et accès rapide aux pages clés.
        </p>
      </div>

      {/* 1. Diagnostics matériels en direct */}
      <section className="p-5 sm:p-6 rounded-2xl surface">
        <h2 className="font-display font-semibold text-lg text-white mb-4">1. Capacités détectées par le navigateur</h2>
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Viewport</dt>
            <dd className="font-mono tabular-nums text-white">{caps.viewport}</dd>
          </div>
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Pointeur tactile (coarse)</dt>
            <dd className="font-mono text-emerald-400">{caps.coarsePointer ? "Oui" : "Non (souris)"}</dd>
          </div>
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Hover matériel</dt>
            <dd className="font-mono text-white">{caps.hoverSupported ? "Activé" : "Désactivé (anti-collage)"}</dd>
          </div>
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Points tactiles</dt>
            <dd className="font-mono tabular-nums text-white">{caps.touchPoints}</dd>
          </div>
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Mode PWA installée</dt>
            <dd className="font-mono text-white">{caps.standalone ? "Standalone" : "Navigateur"}</dd>
          </div>
          <div className="p-3 rounded-xl surface-quiet">
            <dt className="text-white/45 mb-1">Dernier pointeur</dt>
            <dd className="font-mono text-white">{lastPointer}</dd>
          </div>
        </dl>
      </section>

      {/* 2. Test réactivité tap, pas de flash gris, pas de sélection au long-press */}
      <section className="p-5 sm:p-6 rounded-2xl surface space-y-4">
        <div>
          <h2 className="font-display font-semibold text-lg text-white">2. Réactivité au tap et appui long</h2>
          <p className="text-xs text-white/55 mt-1">
            Tape rapidement ou maintiens appuyé : aucun flash gris, aucune sélection de texte, réponse dès <code>pointerdown</code>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onPointerDown={(e) => {
              setTapCount((c) => c + 1);
              setLastPointer(e.pointerType || "unknown");
            }}
            className="btn-primary min-h-[44px]"
          >
            <Icon name="play" className="w-4 h-4" />
            <span>Taper ici ({tapCount})</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => setLastPointer(e.pointerType || "unknown")}
            onClick={() => setTapCount(0)}
            className="btn-ghost min-h-[44px]"
          >
            Réinitialiser
          </button>
        </div>
      </section>

      {/* 3. Test anti-zoom iOS (16px minimum) */}
      <section className="p-5 sm:p-6 rounded-2xl surface space-y-4">
        <div>
          <h2 className="font-display font-semibold text-lg text-white">3. Champs texte et sélecteurs (anti-zoom iOS)</h2>
          <p className="text-xs text-white/55 mt-1">
            Sur écran tactile (<code>pointer: coarse</code>), la police passe automatiquement à 16px pour empêcher Safari iOS de zoomer la page.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="search"
            enterKeyHint="search"
            value={sampleInput}
            onChange={(e) => setSampleInput(e.target.value)}
            placeholder="Tester le clavier mobile..."
            className="input min-h-[44px]"
          />
          <select
            value={sampleSelect}
            onChange={(e) => setSampleSelect(e.target.value)}
            className="input min-h-[44px] cursor-pointer"
          >
            <option value="" className="bg-[#111116]">Toutes les notes</option>
            <option value="7" className="bg-[#111116]">7+ étoiles</option>
            <option value="8" className="bg-[#111116]">8+ étoiles</option>
          </select>
        </div>
      </section>

      {/* 4. Test puces 40px + scroll snap horizontal */}
      <section className="p-5 sm:p-6 rounded-2xl surface space-y-4">
        <div>
          <h2 className="font-display font-semibold text-lg text-white">4. Puces tactiles (≥ 40px) et rail horizontal</h2>
          <p className="text-xs text-white/55 mt-1">
            Glisse horizontalement sans déclencher de saut vertical (<code>snap-x</code> + <code>touch-pan-x</code>).
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar">
          {["Action", "Thriller", "Comédie", "Science-Fiction", "Horreur", "Animation", "Drame"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActiveChip(g)}
              aria-pressed={activeChip === g}
              className="btn-chip shrink-0 snap-start min-h-[40px]"
            >
              {g}
            </button>
          ))}
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 touch-pan-x">
          {SAMPLE_CARDS.map((title) => (
            <div
              key={title}
              className="shrink-0 snap-start w-40 aspect-[2/3] rounded-xl surface-quiet p-3 flex items-end"
            >
              <span className="font-display font-medium text-sm text-white/90 leading-snug">{title}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Raccourcis vers les pages réelles à tester */}
      <section className="p-5 sm:p-6 rounded-2xl surface">
        <h2 className="font-display font-semibold text-lg text-white mb-4">5. Tester les pages CineViseur en local</h2>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/ce-soir" className="btn-primary min-h-[44px]">Ce soir ? (Orbe + Filtres)</Link>
          <Link to="/discover" className="btn-ghost min-h-[44px]">Découvrir</Link>
          <Link to="/watchlist" className="btn-ghost min-h-[44px]">Ma liste</Link>
          <Link to="/swipe" className="btn-ghost min-h-[44px]">Swipe / Duo</Link>
          <Link to="/cinemas" className="btn-ghost min-h-[44px]">Cinémas</Link>
          <Link to="/labo" className="btn-ghost min-h-[44px]">Labo Portant 3D</Link>
        </div>
      </section>
    </div>
  );
}
