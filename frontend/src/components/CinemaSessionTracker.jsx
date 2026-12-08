import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { setLibraryStatus } from "../lib/library";
import { play, vibrate } from "../lib/feedback";
import Icon from "./Icon";

const SESSION_KEY = "cv_cinema_session";
const HISTORY_KEY = "cv_cinema_history";

const STEPS = [
  { id: "booked", label: "Réservation" },
  { id: "en_route", label: "En route" },
  { id: "watching", label: "En salle" },
  { id: "done", label: "Note & Resto" },
];

const FORMATS = ["Standard", "VOSTFR", "VF", "IMAX", "Dolby Cinema", "4DX"];

const CRAVINGS = [
  { id: "restaurant", label: "Tous les restos", query: "restaurant" },
  { id: "burger", label: "Burger / Street food", query: "burger street food" },
  { id: "pizza", label: "Pizza / Italien", query: "pizzeria restaurant italien" },
  { id: "sushi", label: "Japonais / Sushi", query: "restaurant japonais sushi ramen" },
  { id: "bistrot", label: "Brasserie / Bistrot", query: "brasserie bistrot" },
  { id: "dessert", label: "Desserts / Glaces", query: "glacier patisserie dessert" },
  { id: "late", label: "Ouvert tard", query: "restaurant ouvert tard" },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function mapsCinemaUrl(session) {
  if (session.lat && session.lon) {
    return `https://www.google.com/maps/dir/?api=1&destination=${session.lat},${session.lon}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(session.cinemaName || "cinéma")}`;
}

function mapsRestaurantUrl(cravingQuery, session) {
  if (session.lat && session.lon) {
    return `https://www.google.com/maps/search/${encodeURIComponent(cravingQuery)}/@${session.lat},${session.lon},16z`;
  }
  const where = session.cinemaName ? `près de ${session.cinemaName}` : "autour de moi";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cravingQuery} ${where}`)}`;
}

function emptyDraft(prefill = {}) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    step: "booked",
    filmTitle: prefill.filmTitle || "",
    mediaId: prefill.mediaId || null,
    posterPath: prefill.posterPath || null,
    cinemaName: prefill.cinemaName || "",
    lat: prefill.lat || null,
    lon: prefill.lon || null,
    date: today,
    time: "20:30",
    format: "VOSTFR",
    seat: "",
    rating: null,
    note: "",
  };
}

export default function CinemaSessionTracker({ defaultFilmTitle = "", defaultMediaId = null, defaultPosterPath = null }) {
  const containerRef = useRef(null);
  const [session, setSession] = useState(() => {
    const saved = readJson(SESSION_KEY, null);
    if (saved) return saved;
    if (defaultFilmTitle) return emptyDraft({ filmTitle: defaultFilmTitle, mediaId: defaultMediaId, posterPath: defaultPosterPath });
    return null;
  });
  const [historyCount, setHistoryCount] = useState(() => readJson(HISTORY_KEY, []).length);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    function onStart(e) {
      const detail = e.detail || {};
      setSession((prev) => {
        const next = {
          ...(prev && prev.step === "booked" ? prev : emptyDraft()),
          ...detail,
          step: "booked",
        };
        writeJson(SESSION_KEY, next);
        return next;
      });
      setTimeout(() => containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
    window.addEventListener("cv:start-session", onStart);
    return () => window.removeEventListener("cv:start-session", onStart);
  }, []);

  function updateSession(patch) {
    setSession((prev) => {
      const next = { ...(prev || emptyDraft()), ...patch };
      writeJson(SESSION_KEY, next);
      return next;
    });
  }

  function advance(nextStep) {
    play("tick");
    vibrate(10);
    updateSession({ step: nextStep });
  }

  async function saveRating(score) {
    play("stamp");
    vibrate([10, 30, 15]);
    const next = { ...session, rating: score };
    updateSession({ rating: score });

    if (next.mediaId) {
      try {
        await api.rate({ media_id: Number(next.mediaId), media_type: "movie", score });
        await setLibraryStatus(
          { item: { id: Number(next.mediaId), title: next.filmTitle, poster_path: next.posterPath }, mediaType: "movie", existing: null },
          "watched"
        );
      } catch {
        // ignore if offline
      }
    }

    const history = readJson(HISTORY_KEY, []);
    const filtered = history.filter((h) => !(h.filmTitle === next.filmTitle && h.date === next.date && h.time === next.time));
    const updated = [{ ...next, completedAt: new Date().toISOString() }, ...filtered].slice(0, 30);
    writeJson(HISTORY_KEY, updated);
    setHistoryCount(updated.length);
    setSavedNotice("Note enregistrée");
    setTimeout(() => setSavedNotice(""), 2000);
  }

  function resetSession() {
    writeJson(SESSION_KEY, null);
    setSession(emptyDraft({ filmTitle: defaultFilmTitle, mediaId: defaultMediaId, posterPath: defaultPosterPath }));
  }

  const activeStepIndex = session ? Math.max(0, STEPS.findIndex((s) => s.id === session.step)) : 0;

  return (
    <section ref={containerRef} id="ma-seance" className="mt-10 rounded-2xl p-6 sm:p-8 surface scroll-mt-24" aria-label="Suivi de ma séance cinéma">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-medium text-emerald-400 mb-1">
            Carnet de sortie · Sans compte{historyCount > 0 ? ` · ${historyCount} séance${historyCount > 1 ? "s" : ""} notée${historyCount > 1 ? "s" : ""}` : ""}
          </p>
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-white">
            Suivre mon expérience cinéma
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            De la réservation jusqu'à la note finale, puis un restaurant autour du cinéma sur Google Maps.
          </p>
        </div>

        {!session ? (
          <button
            type="button"
            onClick={() => setSession(emptyDraft({ filmTitle: defaultFilmTitle, mediaId: defaultMediaId, posterPath: defaultPosterPath }))}
            className="btn-primary shrink-0 min-h-[44px]"
          >
            <Icon name="film" className="w-4 h-4" />
            <span>Démarrer une séance</span>
          </button>
        ) : (
          <button type="button" onClick={resetSession} className="btn-ghost shrink-0 !text-xs min-h-[40px]">
            Nouvelle séance
          </button>
        )}
      </div>

      {session && (
        <div className="space-y-6">
          {/* Barre d'étapes cliquables */}
          <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Étapes de la séance">
            {STEPS.map((st, idx) => {
              const isCurrent = idx === activeStepIndex;
              const isDone = idx < activeStepIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => advance(st.id)}
                  className={`min-h-[44px] px-2 sm:px-3 py-2 rounded-xl border text-left transition-colors ${
                    isCurrent
                      ? "bg-emerald-500/15 border-emerald-400/45 text-white"
                      : isDone
                      ? "bg-white/[0.05] border-white/[0.1] text-white/80"
                      : "bg-white/[0.02] border-white/[0.06] text-white/45 hover:text-white/75"
                  }`}
                >
                  <span className="block font-mono text-[10px] tabular-nums text-emerald-400">
                    0{idx + 1}
                  </span>
                  <span className="block text-xs font-medium truncate">{st.label}</span>
                </button>
              );
            })}
          </div>

          {/* Étape 1 : Réservation */}
          {session.step === "booked" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                advance("en_route");
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="label mb-1.5" htmlFor="sess-film">Film</label>
                <input
                  id="sess-film"
                  type="text"
                  required
                  placeholder="Ex. Dune : Deuxième Partie"
                  value={session.filmTitle}
                  onChange={(e) => updateSession({ filmTitle: e.target.value })}
                  className="input min-h-[44px]"
                />
              </div>
              <div>
                <label className="label mb-1.5" htmlFor="sess-cinema">Cinéma</label>
                <input
                  id="sess-cinema"
                  type="text"
                  required
                  placeholder="Ex. Pathé Wepler, UGC Ciné Cité..."
                  value={session.cinemaName}
                  onChange={(e) => updateSession({ cinemaName: e.target.value, lat: null, lon: null })}
                  className="input min-h-[44px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label mb-1.5" htmlFor="sess-date">Date</label>
                  <input
                    id="sess-date"
                    type="date"
                    value={session.date}
                    onChange={(e) => updateSession({ date: e.target.value })}
                    className="input min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="label mb-1.5" htmlFor="sess-time">Horaire</label>
                  <input
                    id="sess-time"
                    type="time"
                    value={session.time}
                    onChange={(e) => updateSession({ time: e.target.value })}
                    className="input min-h-[44px]"
                  />
                </div>
              </div>
              <div>
                <label className="label mb-1.5" htmlFor="sess-seat">Place ou salle (optionnel)</label>
                <input
                  id="sess-seat"
                  type="text"
                  placeholder="Ex. Salle 4 · Rang G · Siège 12"
                  value={session.seat}
                  onChange={(e) => updateSession({ seat: e.target.value })}
                  className="input min-h-[44px]"
                />
              </div>
              <div className="sm:col-span-2">
                <span className="label mb-2">Format</span>
                <div className="flex flex-wrap gap-2">
                  {FORMATS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => updateSession({ format: fmt })}
                      aria-pressed={session.format === fmt}
                      className="btn-chip min-h-[40px]"
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2 flex justify-end pt-2">
                <button type="submit" className="btn-primary min-h-[44px]">
                  <Icon name="check" className="w-4 h-4" />
                  <span>Valider la réservation</span>
                </button>
              </div>
            </form>
          )}

          {/* Étape 2 : En route */}
          {session.step === "en_route" && (
            <div className="p-5 rounded-xl surface-quiet space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-emerald-400">
                    {session.date} · {session.time} · {session.format}
                  </p>
                  <h3 className="font-display font-semibold text-xl text-white mt-1">
                    {session.filmTitle || "Séance cinéma"}
                  </h3>
                  <p className="text-sm text-white/65 mt-0.5">
                    {session.cinemaName || "Cinéma sélectionné"}
                    {session.seat ? ` · ${session.seat}` : ""}
                  </p>
                </div>
                <a
                  href={mapsCinemaUrl(session)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost min-h-[44px] !text-xs"
                >
                  <Icon name="pin" className="w-4 h-4 text-emerald-400" />
                  <span>Itinéraire Google Maps</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/[0.06]">
                <button type="button" onClick={() => advance("watching")} className="btn-primary min-h-[44px]">
                  <Icon name="play" weight="fill" className="w-4 h-4" />
                  <span>Je suis en salle, la séance commence</span>
                </button>
                <button type="button" onClick={() => advance("booked")} className="btn-ghost min-h-[44px] !text-xs">
                  Modifier la réservation
                </button>
              </div>
            </div>
          )}

          {/* Étape 3 : Séance en cours */}
          {session.step === "watching" && (
            <div className="p-5 rounded-xl surface-quiet space-y-4">
              <div>
                <p className="text-xs font-medium text-emerald-400">Séance en cours</p>
                <h3 className="font-display font-semibold text-xl text-white mt-1">
                  Bon film : {session.filmTitle || "votre séance"}
                </h3>
                <p className="text-xs sm:text-sm text-white/60 mt-1">
                  {session.cinemaName}
                  {session.seat ? ` · ${session.seat}` : ""} — Revenez ici dès le générique pour noter le film et trouver où manger autour du cinéma.
                </p>
              </div>
              <button type="button" onClick={() => advance("done")} className="btn-primary min-h-[44px]">
                <Icon name="star" weight="fill" className="w-4 h-4" />
                <span>La séance est terminée · Noter le film</span>
              </button>
            </div>
          )}

          {/* Étape 4 : Note & Restos Google Maps */}
          {session.step === "done" && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl surface-quiet space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-emerald-400">Fin de séance</p>
                    <h3 className="font-display font-semibold text-lg text-white">
                      Quelle note donnez-vous à {session.filmTitle || "ce film"} ?
                    </h3>
                  </div>
                  {savedNotice && <span className="text-xs font-medium text-emerald-400">{savedNotice}</span>}
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Note sur 10">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => saveRating(n)}
                      aria-pressed={session.rating === n}
                      className={`w-11 h-11 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-colors ${
                        session.rating === n
                          ? "bg-emerald-400 text-[#08120e] border-emerald-300"
                          : "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-white/[0.08]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  placeholder="Un mot à retenir sur la séance ou la salle (optionnel)..."
                  value={session.note || ""}
                  onChange={(e) => updateSession({ note: e.target.value })}
                  className="input"
                />
              </div>

              {/* Proposition de restaurants autour du cinéma sur Google Maps */}
              <div className="p-5 rounded-xl surface-quiet space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-emerald-400">Après le générique</p>
                    <h3 className="font-display font-semibold text-lg text-white">
                      Tu as faim ? Restaurants autour de {session.cinemaName || "ton cinéma"}
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">
                      Ouvre directement Google Maps centré autour de la salle selon ton envie.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {CRAVINGS.map((c) => (
                    <a
                      key={c.id}
                      href={mapsRestaurantUrl(c.query, session)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost min-h-[42px] !px-3.5 !py-2 !text-xs"
                    >
                      <Icon name="pin" className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{c.label}</span>
                      <Icon name="arrowRight" className="w-3 h-3 text-white/45" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
