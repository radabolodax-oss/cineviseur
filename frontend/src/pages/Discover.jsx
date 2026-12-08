import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CarouselRow from "../components/CarouselRow";
import { AnimatePresence, motion } from "motion/react";
import Icon from "../components/Icon";
import SegmentedControl from "../components/SegmentedControl";
import PrimeBanner from "../components/PrimeBanner";
import SponsorSlot from "../components/SponsorSlot";
import { SPRING, riseItem, stagger } from "../lib/motionTokens";
import { POPULAR_PROVIDERS } from "../lib/providers";
import useSeo from "../hooks/useSeo";

const CATEGORIES = [
  { label: "Action", movie: 28 },
  { label: "Animation", movie: 16 },
  { label: "Comédie", movie: 35 },
  { label: "Crime", movie: 80 },
  { label: "Documentaire", movie: 99 },
  { label: "Drame", movie: 18 },
  { label: "Familial", movie: 10751 },
  { label: "Fantastique", movie: 14 },
  { label: "Horreur", movie: 27 },
  { label: "Mystère", movie: 9648 },
  { label: "Romance", movie: 10749 },
  { label: "Science-Fiction", movie: 878 },
  { label: "Thriller", movie: 53 },
  { label: "Guerre", movie: 10752 },
  { label: "Western", movie: 37 },
];

function GenreTagRow({ items, onSelect, activeLabel }) {
  return (
    <div className="px-4 sm:px-6 md:px-10 flex flex-wrap gap-2 py-1.5">
      {items.map((cat) => (
        <button
          key={cat.label}
          type="button"
          onClick={() => onSelect(cat.label)}
          aria-pressed={activeLabel === cat.label}
          className="btn-chip"
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}

const SORTS = [
  { value: "popularity", label: "Popularité" },
  { value: "rating", label: "Mieux notés" },
  { value: "date", label: "Récents" },
  { value: "title", label: "A-Z" },
];

const MIN_RATINGS = [
  { value: "", label: "Toutes les notes" },
  { value: "6", label: "6+" },
  { value: "7", label: "7+" },
  { value: "8", label: "8+" },
  { value: "9", label: "9+" },
];

const DURATIONS = [
  { value: "", label: "Toutes durées" },
  { value: "90", label: "< 1h30" },
  { value: "105", label: "< 1h45 (soir de semaine)" },
  { value: "120", label: "< 2h" },
];

const QUICK_PROVIDERS = POPULAR_PROVIDERS.slice(0, 10);

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 45 }, (_, i) => CURRENT_YEAR + 1 - i);

const BATCH_SIZE = 4;
const INITIAL_COUNT = 6;

function slug(label) {
  return `cat-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function FilterSelect({ icon, label, value, onChange, options }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={onChange}
        className="bg-white/[0.04] ring-1 ring-inset ring-white/[0.09] hover:ring-white/20 focus:ring-2 focus:ring-emerald-400/60 text-xs sm:text-sm text-white/85 rounded-xl pl-9 pr-4 py-2 outline-none transition-colors cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#111116] text-white">
            {o.label}
          </option>
        ))}
      </select>
      <Icon name={icon} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/45" />
    </label>
  );
}

export default function Discover() {
  useSeo("Découvrir", "Films à l'affiche, sorties en streaming, prochaines sorties et tout le catalogue par genre.");
  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState("popularity");
  const [minRating, setMinRating] = useState("");
  const [year, setYear] = useState("");
  const [provider, setProvider] = useState("");
  const [maxRuntime, setMaxRuntime] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [activeCategory, setActiveCategory] = useState(null);
  const isFiltered = Boolean(sort !== "popularity" || minRating || year || provider || maxRuntime);
  const sentinelRef = useRef(null);

  const rows = useMemo(() => {
    const base = [
      { id: "now-playing", title: "En ce moment au cinéma", mediaType: "movie", listKind: "now_playing" },
      { id: "streaming", title: "Nouveautés Streaming & VOD", mediaType: "movie", listKind: "streaming" },
      { id: "upcoming", title: "Prochaines sorties cinéma", mediaType: "movie", listKind: "upcoming" },
      { id: "pop-movies", title: "Films populaires", mediaType: "movie" },
      { id: "pop-tv", title: "Séries populaires", mediaType: "tv" },
    ];
    const genreRows = CATEGORIES.map((cat) => ({
      id: slug(cat.label),
      title: cat.label,
      mediaType: "movie",
      genre: cat.movie,
    }));
    return [...base, ...genreRows];
  }, []);

  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_COUNT);
  }, [sort, minRating, year, provider, maxRuntime]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => Math.min(c + BATCH_SIZE, rows.length));
        }
      },
      { rootMargin: "800px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rows.length]);

  function jumpTo(label) {
    setActiveCategory(label);
    const id = slug(label);
    const index = rows.findIndex((r) => r.id === id);
    if (index >= 0 && index >= visibleCount) {
      setVisibleCount(Math.min(index + BATCH_SIZE, rows.length));
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  useEffect(() => {
    const requested = searchParams.get("genre");
    if (!requested) return;
    const match = CATEGORIES.find((c) => c.label.toLowerCase() === requested.toLowerCase());
    if (match) jumpTo(match.label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="pt-10 pb-16">
      <motion.div className="px-4 sm:px-6 md:px-10 mb-8" initial="hidden" animate="show" variants={stagger(0.08)}>
        <motion.div variants={riseItem} className="flex items-center gap-2 mb-3">
          <span className="text-xs font-medium text-emerald-400">
            Exploration et catalogue
          </span>
        </motion.div>

        <motion.h1 variants={riseItem} className="page-title mb-3">
          Découvrir
        </motion.h1>
        <motion.p variants={riseItem} className="text-white/65 max-w-[55ch] text-base leading-relaxed">
          Ce qui sort au cinéma, ce qui arrive en streaming, et tout le catalogue mondial classé par genre.
        </motion.p>
        <motion.div variants={riseItem} className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link to="/ce-soir" className="btn-ghost">
            <Icon name="aperture" weight="bold" /> Ce soir, je regarde quoi ?
          </Link>
          <Link to="/swipe" className="link text-sm font-medium">Trier en swipant (Soirée Duo)</Link>
        </motion.div>
      </motion.div>

      {/* Rangée de genres */}
      <div className="mb-6">
        <GenreTagRow items={CATEGORIES} onSelect={jumpTo} activeLabel={activeCategory} />
      </div>

      {/* Barre rapide Mes plateformes (Top 10 FR en 1 tap) */}
      <div className="px-4 sm:px-6 md:px-10 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory pb-1.5 no-scrollbar" role="group" aria-label="Filtrer par plateforme">
          <button
            type="button"
            onClick={() => setProvider("")}
            aria-pressed={!provider}
            className="btn-chip shrink-0 snap-start min-h-[38px]"
          >
            Toutes plateformes
          </button>
          {QUICK_PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProvider(String(provider) === String(p.id) ? "" : String(p.id))}
              aria-pressed={String(provider) === String(p.id)}
              className="btn-chip shrink-0 snap-start min-h-[38px]"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Barre de filtres interactive (SegmentedControl + Selects) */}
      <div className="px-4 sm:px-6 md:px-10 flex flex-wrap items-center justify-between gap-4 mb-12 pb-8 border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            options={SORTS}
            value={sort}
            onChange={setSort}
            size="sm"
            layoutId="discover-sort-pill"
          />

          <FilterSelect icon="star" label="Note minimale" value={minRating} onChange={(e) => setMinRating(e.target.value)} options={MIN_RATINGS} />
          <FilterSelect icon="clock" label="Durée" value={maxRuntime} onChange={(e) => setMaxRuntime(e.target.value)} options={DURATIONS} />
          <FilterSelect
            icon="calendar"
            label="Année"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            options={[{ value: "", label: "Toutes les années" }, ...YEARS.map((y) => ({ value: y, label: y }))]}
          />

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("cv:open-providers"))}
            className="btn-ghost !px-3.5 !py-2 text-xs flex items-center gap-2"
          >
            <Icon name="tv" className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mes abonnements</span>
          </button>
        </div>

        <AnimatePresence>
          {isFiltered && (
            <motion.button
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={SPRING}
              onClick={() => {
                setSort("popularity");
                setMinRating("");
                setYear("");
                setProvider("");
                setMaxRuntime("");
              }}
              className="btn-chip !text-xs !py-1.5 text-white/60 hover:text-white"
            >
              <Icon name="x" className="w-3.5 h-3.5" /> Réinitialiser les filtres
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {rows.slice(0, visibleCount).map((row, index) => (
        <div id={row.id} key={row.id} className="scroll-mt-20">
          <CarouselRow
            sectionIndex={String(index + 1).padStart(2, "0")}
            title={row.title}
            mediaType={row.mediaType}
            genre={row.genre}
            sort={sort}
            minRating={minRating}
            year={year}
            provider={provider}
            maxRuntime={maxRuntime}
            listKind={provider || maxRuntime ? undefined : row.listKind}
          />
          {index === 1 && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 my-8">
              <PrimeBanner />
            </div>
          )}
          {index === 4 && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 my-8">
              <SponsorSlot placement="discover" />
            </div>
          )}
        </div>
      ))}

      {visibleCount < rows.length && (
        <div ref={sentinelRef} aria-hidden="true" className="px-4 sm:px-6 md:px-10">
          <div className="h-6 w-48 rounded-full skeleton mb-4" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="shrink-0 w-32 sm:w-36 md:w-40 lg:w-44 aspect-[2/3] rounded-2xl skeleton" />
            ))}
          </div>
        </div>
      )}

      {/* Bouton flottant (flèche seule) placé au-dessus du bouton « Installer l'application » */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.85 }}
            transition={SPRING}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Remonter en haut de la page"
            title="Remonter en haut"
            className="fixed bottom-20 sm:bottom-6 right-5 z-40 w-10 h-10 rounded-full border border-white/15 bg-[#15141c]/95 text-white/85 flex items-center justify-center backdrop-blur-md hover:bg-white/10 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="M5 12l7-7 7 7" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
