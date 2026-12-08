import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { api } from "../lib/api";
import { bearing, cachedPosition, locate } from "../lib/geo";
import { play } from "../lib/feedback";
import Icon from "./Icon";
import { TextShimmer } from "./backgrounds";
import { EASE_OUT, SPRING } from "../lib/motionTokens";

const RADIUS_KM = 20;
const FAV_CINEMAS_KEY = "cv_favorite_cinemas";

function readFavoriteCinemas() {
  try {
    const raw = localStorage.getItem(FAV_CINEMAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFavoriteCinemas(ids) {
  try {
    localStorage.setItem(FAV_CINEMAS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}
// Ordre d'affichage des filtres : les formats premium d'abord.
const FORMAT_ORDER = ["Dolby Cinema", "IMAX", "4DX", "ScreenX", "Laser ULTRA", "ICE", "Dolby Atmos", "3D", "VO"];

/** Radar : toi au centre, chaque salle placée selon sa direction et sa distance. */
function Radar({ cinemas, origin, active, onActive, maxKm }) {
  const reduce = useReducedMotion();
  const size = 300;
  const c = size / 2;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px]" aria-hidden="true">
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full">
        {[0.33, 0.66, 1].map((r) => (
          <circle key={r} cx={c} cy={c} r={(c - 8) * r} fill="none" stroke="rgba(171,152,242,0.18)" strokeDasharray="2 4" />
        ))}
        <line x1={c} y1={8} x2={c} y2={size - 8} stroke="rgba(255,255,255,0.05)" />
        <line x1={8} y1={c} x2={size - 8} y2={c} stroke="rgba(255,255,255,0.05)" />
        <text x={c} y={18} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.4)">N</text>
      </svg>
      {/* Balayage du radar */}
      {!reduce && (
        <motion.div
          className="absolute inset-2 rounded-full bg-[conic-gradient(from_0deg,rgba(171,152,242,0.35),transparent_25%)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      )}
      <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_6px_rgba(255,255,255,0.15)]" />
      {cinemas.map((cin, i) => {
        const angle = (bearing(origin, cin) - 90) * (Math.PI / 180);
        const dist = Math.min(1, cin.distance_km / maxKm) * (c - 16);
        const isActive = active === cin.id;
        return (
          <motion.button
            key={cin.id}
            type="button"
            tabIndex={-1}
            onMouseEnter={() => onActive(cin.id)}
            onMouseLeave={() => onActive(null)}
            className="absolute -ml-2 -mt-2 h-4 w-4 rounded-full"
            style={{ left: `${((c + Math.cos(angle) * dist) / size) * 100}%`, top: `${((c + Math.sin(angle) * dist) / size) * 100}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: isActive ? 1.8 : 1, opacity: 1 }}
            transition={{ ...SPRING, delay: isActive ? 0 : 0.3 + i * 0.05 }}
          >
            <span className={`block h-full w-full rounded-full ${cin.formats.length ? "bg-cine-soft" : "bg-white/60"} ${isActive ? "shadow-[0_0_16px_4px_rgba(171,152,242,0.8)]" : ""}`} />
          </motion.button>
        );
      })}
    </div>
  );
}

function directionsUrl(origin, cin) {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origin.lat}%2C${origin.lon}%3B${cin.lat}%2C${cin.lon}`;
}

function getShowtimesUrl(cin, filmTitle) {
  if (filmTitle) {
    return `https://www.google.com/search?q=${encodeURIComponent(`${filmTitle} ${cin.name} séances horaires`.trim())}`;
  }
  return cin.showtimes_url || `https://www.google.com/search?q=${encodeURIComponent(`${cin.name} séances horaires`.trim())}`;
}

function getAllocineUrl(cin, filmTitle) {
  const query = filmTitle ? `${cin.name} ${filmTitle}` : cin.name;
  return `https://www.allocine.fr/recherche/?q=${encodeURIComponent(query.trim())}`;
}

/**
 * Où voir ce film en salle : cinémas proches, formats (Dolby Cinema, IMAX, 4DX, 3D...),
 * lien vers les séances du cinéma et itinéraire.
 */
export default function CinemaFinder({ filmTitle }) {
  const [origin, setOrigin] = useState(cachedPosition);
  const [cinemas, setCinemas] = useState(null);
  const [status, setStatus] = useState(origin ? "loading" : "idle");
  const [error, setError] = useState("");
  const [format, setFormat] = useState(null);
  const [active, setActive] = useState(null);
  const [favorites, setFavorites] = useState(readFavoriteCinemas);

  function toggleFavorite(id) {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev].slice(0, 5);
      writeFavoriteCinemas(next);
      return next;
    });
  }

  useEffect(() => {
    if (!origin) return;
    setStatus("loading");
    api
      .nearbyCinemas(origin.lat, origin.lon, RADIUS_KM)
      .then((data) => {
        setCinemas(data.cinemas);
        setStatus("done");
        play("projector");
      })
      .catch((e) => {
        setError(e.message);
        setStatus("error");
      });
  }, [origin]);

  async function start() {
    setStatus("locating");
    setError("");
    try {
      setOrigin(await locate());
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }

  const formats = useMemo(() => {
    const all = new Set((cinemas || []).flatMap((c) => c.formats));
    return FORMAT_ORDER.filter((f) => all.has(f));
  }, [cinemas]);

  const shown = (cinemas || []).filter((c) => !format || c.formats.includes(format));
  const maxKm = Math.max(5, ...shown.map((c) => c.distance_km));

  return (
    <div>
      {(status === "idle" || status === "locating" || status === "error") && (
        <div className="flex flex-col items-start gap-4">
          <button onClick={start} disabled={status === "locating"} className="btn-primary">
            <Icon name="pin" weight="bold" /> {filmTitle ? "Trouver un cinéma autour de moi" : "Utiliser ma position"}
          </button>
          <p className="mt-2 text-[11px] text-white/45">
            Protection vie privée : coordonnées floutées à ~1 km, non conservées sur nos serveurs.
          </p>
          {status === "locating" && <TextShimmer as="p" className="text-sm">On cherche ta position...</TextShimmer>}
          {status === "error" && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        </div>
      )}

      {status === "loading" && <TextShimmer as="p" className="text-sm">On interroge les salles autour de toi...</TextShimmer>}

      {status === "done" && cinemas && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT }}>
          {cinemas.length === 0 ? (
            <p className="text-white/65">Aucun cinéma trouvé dans un rayon de {RADIUS_KM} km.</p>
          ) : (
            <>
              {formats.length > 0 && (
                <div className="mb-6 flex gap-3 overflow-x-auto px-1 pt-1 pb-3 -mx-1 [scrollbar-width:none]" role="group" aria-label="Filtrer par format">
                  {[null, ...formats].map((f) => (
                    <button
                      key={f || "all"}
                      onClick={() => setFormat(f)}
                      aria-pressed={format === f}
                      className="btn-chip"
                    >
                      {f || "Tous les cinémas"}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-start">
                <div className="hidden sm:block lg:sticky lg:top-24">
                  <Radar cinemas={shown} origin={origin} active={active} onActive={setActive} maxKm={maxKm} />
                  <p className="mt-3 text-center text-xs text-white/55">Rayon de {Math.round(maxKm)} km autour de toi</p>
                </div>

                <ol className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {[...shown]
                      .sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)))
                      .map((cin, i) => {
                      const isFav = favorites.includes(cin.id);
                      return (
                      <motion.li
                        key={cin.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04, ease: EASE_OUT }}
                        onMouseEnter={() => setActive(cin.id)}
                        onMouseLeave={() => setActive(null)}
                        className={`rounded-2xl p-5 transition-colors ${
                          isFav
                            ? "surface border-emerald-400/35"
                            : active === cin.id
                            ? "bg-white/[0.10]"
                            : "surface-quiet"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-base text-white">{cin.name}</p>
                              {isFav && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                                  Favori
                                </span>
                              )}
                            </div>
                            {cin.address && <p className="text-sm text-white/55 mt-0.5">{cin.address}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-sm tabular-nums text-emerald-400 font-semibold">{cin.distance_km} km</span>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(cin.id)}
                              aria-pressed={isFav}
                              aria-label={isFav ? "Retirer des cinémas favoris" : "Épingler ce cinéma en favori"}
                              title={isFav ? "Retirer des favoris" : "Épingler en favori (sans compte)"}
                              className={`btn-icon !w-8 !h-8 ${isFav ? "!text-amber-300 !border-amber-400/40 !bg-amber-400/10" : ""}`}
                            >
                              <Icon name="star" weight={isFav ? "fill" : "regular"} className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {cin.formats.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            {FORMAT_ORDER.filter((f) => cin.formats.includes(f)).map((f) => (
                              <span
                                key={f}
                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                  ["Dolby Cinema", "IMAX", "4DX", "ScreenX", "Laser ULTRA", "ICE"].includes(f)
                                    ? "bg-cine-violet/25 text-white ring-1 ring-inset ring-cine-violet/50"
                                    : "bg-white/[0.07] text-white/80"
                                }`}
                              >
                                {f}
                              </span>
                            ))}
                            {cin.formats_source === "reseau" && <span className="text-[11px] text-white/50">selon le réseau {cin.brand}</span>}
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium pt-3 border-t border-white/[0.06]">
                          <a
                            href={getShowtimesUrl(cin, filmTitle)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cine-emerald/15 border border-cine-emerald/30 text-cine-emerald hover:bg-cine-emerald/25 transition-all font-semibold"
                          >
                            <Icon name="calendar" className="w-3.5 h-3.5" />
                            <span>{filmTitle ? `Séances de ${filmTitle}` : "Planning des séances"}</span>
                            <span>↗</span>
                          </a>

                          <button
                            type="button"
                            onClick={() =>
                              window.dispatchEvent(
                                new CustomEvent("cv:start-session", {
                                  detail: {
                                    filmTitle: filmTitle || "",
                                    cinemaName: cin.name,
                                    lat: cin.lat,
                                    lon: cin.lon,
                                  },
                                })
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white/85 hover:bg-white/[0.1] transition-colors font-medium"
                          >
                            <Icon name="film" className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Suivre ma séance</span>
                          </button>

                          <a
                            href={getAllocineUrl(cin, filmTitle)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-white/65 hover:text-white hover:bg-white/[0.05] transition-all"
                            title="Voir la grille complète sur Allociné"
                          >
                            <span>Fiche Allociné ↗</span>
                          </a>

                          <a
                            href={directionsUrl(origin, cin)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-white/50 hover:text-white hover:bg-white/[0.05] transition-all ml-auto"
                          >
                            <Icon name="compass" className="w-3.5 h-3.5" />
                            <span>Itinéraire</span>
                          </a>
                        </div>
                      </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ol>
              </div>

              <p className="mt-6 text-xs text-white/50 max-w-[70ch]">
                Les horaires et réservations s'ouvrent directement avec la grille du cinéma. Les formats marqués
                « selon le réseau » sont ceux que l'enseigne propose, vérifiez leur disponibilité pour votre séance.
              </p>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}
