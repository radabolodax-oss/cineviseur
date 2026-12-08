import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { api } from "../lib/api";
import { tmdbImage, tmdbSrcSet } from "../lib/tmdb";
import Toast from "../components/Toast";
import Icon from "../components/Icon";
import SectionTitle from "../components/SectionTitle";
import useSeo from "../hooks/useSeo";
import { isSubscribed, getProviderDirectUrl, sanitizeProviders } from "../lib/providers";
import { AFFILIATE } from "../lib/site";
import { setLibraryStatus } from "../lib/library";
import RatingDial from "../components/RatingDial";
import CastCarousel from "../components/CastCarousel";
import CinemaFinder from "../components/CinemaFinder";
import CinemaSessionTracker from "../components/CinemaSessionTracker";
import CollectorTicketModal from "../components/CollectorTicketModal";
import TvEpisodeTracker from "../components/TvEpisodeTracker";
import SponsorSlot from "../components/SponsorSlot";
import PosterRack from "../components/PosterRack";
import CollectorShop from "../components/CollectorShop";
import VpnCallout from "../components/VpnCallout";
import { KineticTitle, Reveal, TiltCard } from "../components/motion";
import { EASE_OUT, SPRING, riseItem, stagger } from "../lib/motionTokens";

function DetailSkeleton({ poster }) {
  return (
    // Mêmes dimensions que la page chargée, pour que rien ne saute à l'arrivée du contenu.
    // Si l'on vient d'une affiche, elle est déjà là : c'est elle qui « vole » jusqu'ici.
    <div className="pb-16 min-h-[100dvh]" aria-hidden="true">
      <div className="-mt-16 h-[50dvh] md:h-[65dvh] w-full skeleton" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 -mt-48 md:-mt-64 relative flex flex-col md:flex-row gap-8 md:gap-12">
        {poster ? (
          <img
            data-vt-target
            src={tmdbImage(poster, "poster")}
            alt=""
            className="w-40 sm:w-48 md:w-64 shrink-0 aspect-[2/3] object-cover rounded-2xl ring-1 ring-white/15"
            style={{ viewTransitionName: "poster-hero" }}
          />
        ) : (
          <div className="w-40 sm:w-48 md:w-64 shrink-0 aspect-[2/3] rounded-2xl skeleton" />
        )}
        <div className="flex-1 md:pt-28 space-y-4">
          <div className="h-12 w-2/3 rounded skeleton" />
          <div className="h-4 w-1/2 rounded skeleton" />
          <div className="h-4 w-full max-w-2xl rounded skeleton" />
          <div className="h-4 w-full max-w-xl rounded skeleton" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-44 rounded-full skeleton" />
            <div className="h-12 w-56 rounded-full skeleton" />
          </div>
        </div>
      </div>
    </div>
  );
}

const PROVIDER_GROUPS = [
  { key: "flatrate", label: "Inclus dans l'abonnement" },
  { key: "free", label: "Gratuit" },
  { key: "ads", label: "Gratuit avec publicités" },
  { key: "rent", label: "À la location" },
  { key: "buy", label: "À l'achat" },
];

// TMDB : 2 = sortie limitée en salle, 3 = sortie en salle (4 = numérique, 6 = TV).
const THEATRICAL = [2, 3];

/**
 * En salle : une sortie cinéma (en France de préférence) entre il y a 4 mois et dans une semaine.
 * Un film sorti directement sur une plateforme (Netflix, Prime...) n'a pas de sortie de type 2 ou 3.
 */
function isInTheaters(item) {
  const countries = item.release_dates?.results || [];
  const fr = countries.find((c) => c.iso_3166_1 === "FR");
  const pool = fr ? [fr] : countries;
  const dates = pool
    .flatMap((c) => c.release_dates || [])
    .filter((r) => THEATRICAL.includes(r.type))
    .map((r) => new Date(r.release_date));
  return dates.some((d) => {
    const days = (Date.now() - d) / 86400000;
    return days > -7 && days < 120;
  });
}

function findTrailers(videos) {
  const results = (videos?.results || []).filter(
    (v) => v.site === "YouTube" && /^[\w-]{6,20}$/.test(v.key || "")
  );
  const score = (v) => (v.type === "Trailer" ? 2 : 1);
  const sorted = [...results].sort((a, b) => score(b) - score(a));
  const vf = sorted.find((v) => v.iso_639_1 === "fr" || /\bvf\b|français/i.test(v.name || ""));
  const vostfr = sorted.find(
    (v) => v.key !== vf?.key && (v.iso_639_1 === "en" || /\bvo(st|stfr)?\b/i.test(v.name || ""))
  );
  const fallback = vf || vostfr || sorted[0] || null;
  return { primary: fallback, vf: vf || null, vostfr: vostfr || null };
}

function TrailerModal({ trailers, onClose }) {
  const defaultLang = trailers?.vf ? "vf" : trailers?.vostfr ? "vostfr" : "default";
  const [lang, setLang] = useState(defaultLang);
  const current =
    lang === "vf" && trailers?.vf
      ? trailers.vf
      : lang === "vostfr" && trailers?.vostfr
      ? trailers.vostfr
      : trailers?.primary;

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!current) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-cine-ink/92 backdrop-blur-md flex flex-col items-center justify-center px-4 gap-4"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Bande-annonce"
    >
      {(trailers?.vf || trailers?.vostfr) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/[0.1]"
        >
          {trailers.vf && (
            <button
              type="button"
              onClick={() => setLang("vf")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                lang === "vf" ? "bg-emerald-400 text-[#08120e]" : "text-white/70 hover:text-white"
              }`}
            >
              VF
            </button>
          )}
          {trailers.vostfr && (
            <button
              type="button"
              onClick={() => setLang("vostfr")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                lang === "vostfr" ? "bg-emerald-400 text-[#08120e]" : "text-white/70 hover:text-white"
              }`}
            >
              VO / VOSTFR
            </button>
          )}
        </div>
      )}
      <motion.div
        className="w-full max-w-5xl aspect-video"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.92, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={SPRING}
      >
        <iframe
          key={current.key}
          className="w-full h-full rounded-2xl ring-1 ring-white/10 shadow-2xl"
          src={`https://www.youtube-nocookie.com/embed/${current.key}?autoplay=1`}
          title="Bande-annonce"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      </motion.div>
      <button onClick={onClose} className="btn-icon absolute top-6 right-6 !w-11 !h-11" aria-label="Fermer">
        <Icon name="x" className="w-5 h-5" />
      </button>
    </motion.div>
  );
}

function Score({ value, count }) {
  return (
    <div className="flex items-center gap-3">
      <Icon name="star" weight="fill" className="w-6 h-6 text-cine-soft" />
      <p className="font-display font-semibold text-3xl tabular-nums leading-none">
        {value.toFixed(1)}
        <span className="text-base text-white/55 font-normal">/10</span>
      </p>
      <p className="text-xs leading-tight text-white/50">
        Note du public
        {count ? (
          <>
            <br />
            {count.toLocaleString("fr-FR")} votes
          </>
        ) : null}
      </p>
    </div>
  );
}

/** Un seul contrôle pour l'état dans ma liste : À voir ou Vu. Recliquer sur l'état actif retire le titre. */
function ListStatus({ status, busy, onChange }) {
  const options = [
    { value: "to_watch", label: "À voir", icon: "plus" },
    { value: "watched", label: "Vu", icon: "eye" },
  ];
  return (
    <div role="group" aria-label="Ma liste" className="inline-flex p-1 rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/10 backdrop-blur-md">
      {options.map((opt) => {
        const active = status === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(active ? null : opt.value)}
            disabled={busy}
            aria-pressed={active}
            title={active ? "Retirer de ma liste" : undefined}
            className={`relative btn px-5 py-2.5 ${active ? "text-white" : "text-white/70 hover:text-white"}`}
          >
            {active && <motion.span layoutId="list-status" transition={SPRING} className="absolute inset-0 rounded-full bg-cine-violet" />}
            <span className="relative inline-flex items-center gap-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={active ? "check" : opt.icon}
                  initial={{ scale: 0, rotate: -60 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 60 }}
                  transition={SPRING}
                  className="inline-flex"
                >
                  <Icon name={active ? "check" : opt.icon} className="w-4 h-4" weight="bold" />
                </motion.span>
              </AnimatePresence>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function formatRuntime(item) {
  const minutes = item.runtime || item.episode_run_time?.[0];
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`;
}

export default function MediaDetail() {
  const { mediaType, id } = useParams();
  const location = useLocation();
  const heroRef = useRef(null);

  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [watchlistItem, setWatchlistItem] = useState(null);
  const [alert, setAlert] = useState(null);
  const [busy, setBusy] = useState(false);

  const [toast, setToast] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [myRating, setMyRating] = useState(null);

  // Le fond descend plus lentement que la page et s'assombrit.
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const backdropY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const backdropOpacity = useTransform(scrollYProgress, [0, 1], [0.55, 0.15]);

  const seoJsonLd = item
    ? {
        "@context": "https://schema.org",
        "@type": mediaType === "tv" ? "TVSeries" : "Movie",
        name: item.title || item.name,
        description: item.overview || undefined,
        image: item.poster_path ? tmdbImage(item.poster_path, "posterLarge") : undefined,
        datePublished: item.release_date || item.first_air_date || undefined,
        genre: item.genres?.map((g) => g.name),
        ...(item.vote_average && item.vote_count
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: Number(item.vote_average.toFixed(1)),
                bestRating: 10,
                worstRating: 1,
                ratingCount: item.vote_count,
              },
            }
          : {}),
      }
    : null;

  useSeo(
    item ? item.title || item.name : null,
    item?.overview ? `${item.overview.slice(0, 150).trim()}${item.overview.length > 150 ? "..." : ""}` : undefined,
    seoJsonLd
  );

  useEffect(() => {
    api
      .ratings()
      .then((list) => {
        const found = list.find((r) => r.media_id === Number(id) && r.media_type === mediaType);
        if (found) setMyRating(found);
      })
      .catch(() => {});
  }, [id, mediaType]);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .details(mediaType, id, "fr")
      .then(setItem)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mediaType, id]);

  useEffect(() => {
    api
      .libraryStatus(mediaType, id)
      .then((data) => {
        setWatchlistItem(data.watchlist_item);
        setAlert(data.alert);
      })
      .catch(() => {});
  }, [mediaType, id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (loading) return <DetailSkeleton poster={location.state?.poster} />;
  if (error)
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 pt-10 pb-16">
        <div role="alert" className="bg-rose-500/10 ring-1 ring-inset ring-rose-500/30 text-rose-200 rounded-2xl px-5 py-4 max-w-xl">
          Impossible de charger ce titre. {error}
        </div>
      </div>
    );
  if (!item) return null;

  const title = item.title || item.name;
  const releaseDate = item.release_date || item.first_air_date;
  const isReleased = releaseDate ? new Date(releaseDate) <= new Date() : false;
  const releaseLabel = releaseDate
    ? new Date(releaseDate).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" })
    : "Date inconnue";
  const runtime = formatRuntime(item);
  const inTheaters = mediaType === "movie" && isInTheaters(item);
  const frProviders = item["watch/providers"]?.results?.FR;
  const sanitized = sanitizeProviders(item, frProviders, mediaType);
  const providers = sanitized && PROVIDER_GROUPS.some((g) => sanitized[g.key]?.length) ? sanitized : null;

  const allProvidersList = providers
    ? [...(providers.flatrate || []), ...(providers.rent || []), ...(providers.buy || []), ...(providers.free || [])]
    : [];

  const hasPrime = allProvidersList.some(
    (p) =>
      Number(p.provider_id) === 119 ||
      Number(p.provider_id) === 9 ||
      (p.provider_name || "").toLowerCase().includes("prime") ||
      (p.provider_name || "").toLowerCase().includes("amazon")
  );

  const hasApple = allProvidersList.some(
    (p) =>
      Number(p.provider_id) === 2 ||
      Number(p.provider_id) === 350 ||
      (p.provider_name || "").toLowerCase().includes("apple")
  );

  const cast = (item.credits?.cast || []).slice(0, 15);
  const trailers = findTrailers(item.videos);
  const trailer = trailers.primary;
  const bestStreamProvider =
    providers?.flatrate?.find((p) => isSubscribed(p.provider_id)) ||
    providers?.flatrate?.[0] ||
    providers?.free?.[0] ||
    null;
  const similar = (item.similar?.results || []).filter((s) => s.poster_path).slice(0, 12);

  async function handleStatus(nextStatus) {
    setBusy(true);
    try {
      const result = await setLibraryStatus({ item, mediaType, existing: watchlistItem }, nextStatus);
      setWatchlistItem(result);
      if (!nextStatus) setToast("Retiré de ta liste");
      else if (nextStatus === "to_watch") setToast("Ajouté à ta liste");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleAlert() {
    setBusy(true);
    try {
      if (alert) {
        await api.removeAlert(alert.id);
        setAlert(null);
        setToast("Alerte désactivée");
      } else {
        const result = await api.createAlert(
          { media_id: item.id, media_type: mediaType, title, poster_path: item.poster_path, release_date: releaseDate }
        );
        setAlert(result);
        setToast("On t'alertera à la sortie");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-16">
      <div ref={heroRef} className="relative -mt-16 h-[50dvh] md:h-[65dvh] w-full overflow-hidden" aria-hidden="true">
        {item.backdrop_path && (
          <motion.img
            src={tmdbImage(item.backdrop_path, "backdrop")} srcSet={tmdbSrcSet(item.backdrop_path, "backdrop")} sizes="100vw" decoding="async"
            alt=""
            fetchPriority="high"
            style={{ y: backdropY, opacity: backdropOpacity }}
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: EASE_OUT }}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-cine-ink via-cine-ink/40 to-cine-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-cine-ink/80 via-transparent to-transparent" />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 -mt-48 md:-mt-64 relative flex flex-col md:flex-row gap-8 md:gap-12">
        <motion.div
          className="relative w-40 sm:w-48 md:w-64 shrink-0"
          initial={{ opacity: 0, y: 40, rotate: -3, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
          transition={{ ...SPRING, stiffness: 160, damping: 20, delay: 0.1 }}
        >
          {item.poster_path ? (
            <>
              {/* Mode ambiant : l'affiche floutée diffuse ses couleurs autour d'elle. */}
              <motion.img
                src={tmdbImage(item.poster_path, "thumb")}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover rounded-2xl blur-3xl saturate-150 pointer-events-none"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 0.7, scale: 1.25 }}
                transition={{ duration: 1.8, delay: 0.4, ease: EASE_OUT }}
              />
              <TiltCard className="relative aspect-[2/3] rounded-2xl overflow-hidden ring-1 ring-white/15 bg-white/[0.05] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]" max={10}>
                <img src={tmdbImage(item.poster_path, "posterLarge")} srcSet={tmdbSrcSet(item.poster_path, "poster")} sizes="(min-width: 768px) 256px, 192px" decoding="async" alt={`Affiche de ${title}`} className="w-full h-full object-cover block" data-vt-target style={{ viewTransitionName: "poster-hero" }} />
              </TiltCard>
            </>
          ) : (
            <div className="w-full aspect-[2/3] rounded-2xl bg-white/10 grid place-items-center text-white/55">
              <Icon name={mediaType === "tv" ? "tv" : "film"} className="w-10 h-10" weight="light" />
            </div>
          )}
        </motion.div>

        <motion.div className="flex-1 md:pt-28" initial="hidden" animate="show" variants={stagger(0.07, 0.2)}>
          <motion.p variants={riseItem} className="text-sm font-medium text-cine-soft mb-3">
            {mediaType === "tv" ? "Série" : "Film"}
          </motion.p>
          <KineticTitle
            key={title}
            text={title}
            delay={0.25}
            className="font-display font-semibold text-4xl md:text-6xl leading-[1.04] tracking-tighter mb-3"
          />
          {item.tagline && (
            <motion.p variants={riseItem} className="text-white/55 italic leading-[1.4] mb-5 max-w-2xl">
              « {item.tagline} »
            </motion.p>
          )}

          <motion.div variants={riseItem} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/65 mb-3 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" className="w-4 h-4 text-white/55" /> {releaseLabel}
            </span>
            {runtime && (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="clock" className="w-4 h-4 text-white/55" /> {runtime}
              </span>
            )}
            {item.number_of_seasons && (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="tv" className="w-4 h-4 text-white/55" />
                {item.number_of_seasons} saison{item.number_of_seasons > 1 ? "s" : ""}
              </span>
            )}
            {!isReleased && <span className="chip !bg-cine-violet/25 !ring-cine-violet/50 !text-white">Pas encore sorti</span>}
            {item.adult && <span className="chip !bg-rose-500/25 !ring-rose-500/50 !text-rose-200 font-bold">-18</span>}
          </motion.div>
          {item.genres?.length > 0 && (
            <motion.p variants={riseItem} className="text-sm text-white/50 mb-7">
              {item.genres.map((g) => g.name).join(", ")}
            </motion.p>
          )}

          <motion.div variants={riseItem} className="mb-7 flex flex-wrap items-center gap-x-10 gap-y-5">
            {item.vote_average ? (
              <Score value={item.vote_average} count={item.vote_count} />
            ) : (
              <span className="text-sm text-white/55">Pas encore noté</span>
            )}
            {isReleased && <RatingDial mediaId={item.id} mediaType={mediaType} />}
          </motion.div>

          <motion.p variants={riseItem} className="text-white/75 text-[15px] md:text-base max-w-[65ch] leading-relaxed mb-8">
            {item.overview || "Pas de synopsis disponible."}
          </motion.p>

          <motion.div variants={riseItem} className="flex flex-wrap items-center gap-3">
            {bestStreamProvider && (
              <a
                href={getProviderDirectUrl(bestStreamProvider, title)}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="btn-primary"
              >
                <Icon name="play" weight="fill" className="w-4 h-4" />
                <span>Regarder sur {bestStreamProvider.provider_name}</span>
              </a>
            )}

            {trailer && (
              <motion.button onClick={() => setShowTrailer(true)} className={bestStreamProvider ? "btn-ghost" : "btn-light"}>
                <Icon name="play" weight="fill" className="w-4 h-4" />
                <span>
                  Bande-annonce{trailers.vf && trailers.vostfr ? " (VF / VOST)" : trailers.vf ? " (VF)" : trailers.vostfr ? " (VO)" : ""}
                </span>
              </motion.button>
            )}

            <ListStatus status={watchlistItem?.status || null} busy={busy} onChange={handleStatus} />

            {watchlistItem?.status === "watched" && (
              <motion.button
                onClick={() => setShowTicket(true)}
                className="btn-ghost !border-amber-400/35 !text-amber-200"
              >
                <Icon name="ticket" className="w-4 h-4 text-amber-300" />
                <span>Mon billet collector</span>
              </motion.button>
            )}

            {inTheaters && (
              <a href="#seances" className="btn-ghost">
                <Icon name="pin" className="w-4 h-4 text-emerald-400" /> Trouver une séance
              </a>
            )}

            {!isReleased && (
              <motion.button onClick={handleToggleAlert} disabled={busy} className={alert ? "btn-primary" : "btn-ghost"}>
                <Icon name="bell" className="w-4 h-4" weight={alert ? "fill" : "regular"} />
                {alert ? "Alerte activée" : "M'alerter à la sortie"}
              </motion.button>
            )}
          </motion.div>


        </motion.div>
      </div>

      {mediaType === "tv" && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 mb-14">
          <TvEpisodeTracker tvId={item.id} seasons={item.seasons || []} totalEpisodes={item.number_of_episodes || 0} />
        </section>
      )}

      {inTheaters && (
        <section id="seances" className="scroll-mt-24 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 mt-16">
          <Reveal y={16}>
            <SectionTitle>Où le voir au cinéma</SectionTitle>
            <p className="-mt-2 mb-6 text-white/60 max-w-[60ch]">
              {title} est {isReleased ? "à l'affiche" : "bientôt en salle"}. Trouve les cinémas autour de toi, leurs formats (Dolby, IMAX, 4DX, 3D...) et leurs séances.
              {providers && ` Tu peux aussi le regarder en ligne sur ${providers.flatrate?.length ? providers.flatrate.map(p => p.provider_name).join(", ") : "les plateformes proposées"}.`}
            </p>
          </Reveal>
          <CinemaFinder filmTitle={title} />
          <CinemaSessionTracker defaultFilmTitle={title} defaultMediaId={item.id} defaultPosterPath={item.poster_path} />
        </section>
      )}

      {providers && (
        <section id="plateformes" className="scroll-mt-24 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 mt-16 section-glow">
          <Reveal y={16}>
            <SectionTitle>Où le regarder</SectionTitle>
          </Reveal>

          {/* Encart Partenaire Affiliation Spécial (Prime Video / Apple TV) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {hasPrime && (
              <a
                href={`https://www.amazon.fr/s?k=${encodeURIComponent(title)}&i=instant-video${AFFILIATE.amazonTag ? `&tag=${encodeURIComponent(AFFILIATE.amazonTag)}` : ""}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[#00A8E1]/20 via-[#00A8E1]/05 to-white/[0.02] border border-[#00A8E1]/30 hover:border-[#00A8E1]/60 transition-all group shadow-sm hover:shadow-[0_8px_24px_rgba(0,168,225,0.15)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00A8E1]/20 border border-[#00A8E1]/30 flex items-center justify-center text-lg shrink-0">
                    🎬
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#00A8E1] font-semibold block">
                      Prime Video Partenaire
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-[#00A8E1] transition-colors truncate block">
                      Voir sur Prime Video
                    </span>
                    <span className="text-[10px] text-white/50 block">Essai 30 jours gratuit disponible</span>
                  </div>
                </div>
                <span className="text-xs text-white/50 group-hover:text-white transition-colors shrink-0 ml-2">
                  Ouvrir ↗
                </span>
              </a>
            )}

            {hasApple && (
              <a
                href={`https://tv.apple.com/fr/search?term=${encodeURIComponent(title)}${AFFILIATE.appleToken ? `&at=${encodeURIComponent(AFFILIATE.appleToken)}` : ""}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-white/10 via-white/5 to-white/[0.02] border border-transparent hover:border-white/35 transition-all group shadow-sm hover:shadow-[0_8px_24px_rgba(255,255,255,0.08)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-lg shrink-0">
                    🍎
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-white/70 font-semibold block">
                      Apple TV
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-cine-emerald transition-colors truncate block">
                      Louer ou acheter en 4K HDR
                    </span>
                    <span className="text-[10px] text-white/50 block">Accès direct sur Apple TV</span>
                  </div>
                </div>
                <span className="text-xs text-white/50 group-hover:text-white transition-colors shrink-0 ml-2">
                  Ouvrir ↗
                </span>
              </a>
            )}
          </div>

          <div className="flex flex-col gap-6">
            {PROVIDER_GROUPS.filter((g) => providers[g.key]?.length).map((g) => (
              <div key={g.key}>
                <p className="mb-3 text-sm text-white/60">{g.label}</p>
                <div className="flex flex-wrap gap-3">
                  {providers[g.key].map((p) => {
                    const subscribed = isSubscribed(p.provider_id);
                    const directUrl = getProviderDirectUrl(p, title);
                    return (
                      <a
                        key={p.provider_id}
                        href={directUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className={`flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4 border transition-all ${
                          subscribed
                            ? "bg-emerald-500/15 border-emerald-500/40 text-white shadow-sm"
                            : "bg-[#161423]/90 border-white/[0.07] text-white/85 hover:bg-[#1c192c] hover:border-white/[0.14]"
                        }`}
                      >
                        <img src={`https://image.tmdb.org/t/p/w92${p.logo_path}`} alt="" loading="lazy" className="h-10 w-10 rounded-xl" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium block text-white">{p.provider_name}</span>
                            <span className="text-[10px] text-white/40">↗</span>
                          </div>
                          {subscribed ? (
                            <span className="text-[10px] font-mono text-emerald-400 font-semibold flex items-center gap-1">
                              ✓ Inclus dans vos abonnements
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/50 block">
                              Accéder au programme
                            </span>
                          )}
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <VpnCallout />

          <div className="mt-5 pt-3 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-white/50">
            <p>Disponibilités de streaming en France certifiées par JustWatch.</p>
            <p className="text-[11px] text-white/40">* Liens directs vers les plateformes officielles sans surcoût.</p>
          </div>
        </section>
      )}

      {cast.length > 0 && (
        <section className="max-w-[1440px] mx-auto mt-16">
          <Reveal y={16}>
            <SectionTitle className="px-4 sm:px-6 md:px-10">Casting</SectionTitle>
          </Reveal>
          <CastCarousel cast={cast} />
        </section>
      )}

      <CollectorShop title={title} mediaType={mediaType} />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10">
        <SponsorSlot placement="detail" />
      </div>

      {similar.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 mt-14">
          <PosterRack
            sectionIndex="SIM"
            sectionLabel="RECOMMANDATIONS"
            sectionTitle="Titres similaires"
            accent="indigo"
            mediaType={mediaType}
            items={similar.filter((s) => s.poster_path).slice(0, 16)}
          />
        </section>
      )}

      <AnimatePresence>
        {showTrailer && trailer && <TrailerModal trailers={trailers} onClose={() => setShowTrailer(false)} />}
        {showTicket && (
          <CollectorTicketModal
            item={{
              ...item,
              watched_at: watchlistItem?.watched_at || new Date().toISOString(),
              viewing_tag: watchlistItem?.viewing_tag,
            }}
            rating={myRating}
            onClose={() => setShowTicket(false)}
          />
        )}
      </AnimatePresence>
      <Toast message={toast} />
    </div>
  );
}
