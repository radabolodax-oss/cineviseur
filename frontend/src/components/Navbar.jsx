import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import NotificationBell from "./NotificationBell";
import Icon from "./Icon";
import { SPRING } from "../lib/motionTokens";
import { AFFILIATE } from "../lib/site";
import { SOUNDS_CHANGED_EVENT, play, setSoundsEnabled, soundsEnabled, unlockAudio } from "../lib/feedback";

const CLAP = "[transform-origin:88px_182px] -rotate-[14deg] group-hover:rotate-0 transition-transform duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] motion-reduce:transition-none motion-reduce:rotate-0";
const PLAY = "origin-center [transform-box:fill-box] transition-transform duration-300 ease-out group-hover:scale-125 motion-reduce:transition-none motion-reduce:transform-none";

function LogoMark() {
  return (
    <svg viewBox="36 16 440 440" className="w-8 h-8 overflow-visible text-emerald-400" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="30" strokeLinejoin="round" strokeLinecap="round">
        <rect x="88" y="226" width="336" height="200" rx="30" />
        <g className={CLAP}>
          <rect x="88" y="120" width="336" height="62" rx="18" />
          <g strokeWidth="18" strokeLinecap="butt">
            <path d="M174 166l26-30" />
            <path d="M262 166l26-30" />
            <path d="M350 166l26-30" />
          </g>
        </g>
      </g>
      <path className={PLAY} d="M228 284v84l72-42z" fill="currentColor" stroke="currentColor" strokeWidth="14" strokeLinejoin="round" />
    </svg>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(() => soundsEnabled());

  useEffect(() => {
    const sync = (e) => setOn(e.detail?.enabled ?? soundsEnabled());
    window.addEventListener(SOUNDS_CHANGED_EVENT, sync);
    return () => window.removeEventListener(SOUNDS_CHANGED_EVENT, sync);
  }, []);

  function toggle() {
    const next = !on;
    setSoundsEnabled(next);
    setOn(next);
    if (next) {
      unlockAudio();
      play("hanger", 3);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Couper tous les sons du site" : "Activer tous les sons du site"}
      title={on ? "Sons du site activés (cliquer pour couper)" : "Sons du site coupés (cliquer pour activer)"}
      className={`btn-icon transition-colors ${
        on
          ? "!text-emerald-300 !border-emerald-400/35 !bg-emerald-500/15 hover:!bg-emerald-500/25"
          : "!text-white/50 hover:!text-white/85"
      }`}
    >
      {on ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </button>
  );
}

export function Logo() {
  return (
    <Link
      to="/"
      data-intro-brand-target=""
      className="flex items-center gap-2.5 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
    >
      <LogoMark />
      <span className="font-display font-semibold text-lg tracking-tight text-white">
        Ciné<span className="text-emerald-400">Viseur</span>
      </span>
    </Link>
  );
}

function DesktopLink({ to, children, ...rest }) {
  return (
    <NavLink
      to={to}
      {...rest}
      className={({ isActive }) =>
        `relative text-sm px-4 py-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cine-soft ${
          isActive ? "text-white font-semibold" : "text-white/65 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="nav-pill"
              transition={SPRING}
              className="absolute inset-0 rounded-full bg-white/[0.08] border border-white/[0.1] shadow-sm"
            />
          )}
          <span className="relative z-10">{children}</span>
        </>
      )}
    </NavLink>
  );
}

function MobileTabBar() {
  const tabs = [
    { to: "/", label: "Accueil", icon: "home", end: true },
    { to: "/discover", label: "Découvrir", icon: "compass" },
    { to: "/ce-soir", label: "Ce soir ?", icon: "aperture" },
    { to: "/watchlist", label: "Ma liste", icon: "list" },
    { to: "/cinemas", label: "Cinémas", icon: "pin" },
  ];
  return (
    <nav aria-label="Navigation principale" className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.08] bg-[#0c0b12]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom,0px)]">
      <div className="grid grid-cols-5">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            data-ticket-target={t.to === "/watchlist" ? "" : undefined}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 min-h-[52px] py-2 text-[11px] font-medium transition-colors ${
                isActive ? "text-white" : "text-white/50"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span layoutId="tab-indicator" transition={SPRING} className="absolute top-0 h-0.5 w-8 rounded-full bg-emerald-400" />
                )}
                <motion.span animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.08 : 1 }} transition={SPRING}>
                  <Icon name={t.icon} className={`w-5 h-5 ${isActive ? "text-emerald-400" : ""}`} weight={isActive ? "fill" : "regular"} />
                </motion.span>
                {t.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [atTop, setAtTop] = useState(true);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isHome = location.pathname === "/";
  const transparent = atTop && isHome;

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 left-0 h-2 w-px pointer-events-none" />
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-light !py-2">
        Aller au contenu
      </a>
      <header
        className={`sticky top-0 z-40 pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color] duration-300 ${
          transparent
            ? "bg-transparent border-b border-transparent"
            : "bg-[#0c0b12]/90 backdrop-blur-xl border-b border-white/[0.08]"
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 md:px-10 h-16">
          <div className="flex items-center gap-3 shrink-0">
            {!isHome && (
              <button onClick={() => navigate(-1)} aria-label="Retour" title="Retour" className="btn-icon hidden sm:flex">
                <Icon name="back" />
              </button>
            )}
            <Logo />
            <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-1 ml-3">
              <DesktopLink to="/discover">Découvrir</DesktopLink>
              <DesktopLink to="/ce-soir">Ce soir ?</DesktopLink>
              <DesktopLink to="/cinemas">Cinémas</DesktopLink>
              <DesktopLink to="/watchlist" data-ticket-target>Ma liste</DesktopLink>
            </nav>
          </div>

          <div className="flex-1 min-w-0 max-w-sm hidden sm:block">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("cv:open-command-menu"))}
              className="group flex items-center justify-between gap-2.5 bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.16] hover:bg-white/[0.06] rounded-xl px-3.5 py-2 transition-colors w-full text-left"
            >
              <div className="flex items-center gap-2.5 text-white/50 group-hover:text-white/80 min-w-0">
                <Icon name="search" className="w-4 h-4 text-white/45 group-hover:text-white/75 transition-colors shrink-0" />
                <span className="text-sm truncate">Rechercher un film, une série, un cinéma</span>
              </div>
              <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-white/50 select-none shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("cv:open-command-menu"))}
              aria-label="Rechercher"
              title="Rechercher"
              className="btn-icon sm:hidden"
            >
              <Icon name="search" className="w-4 h-4" />
            </button>
            <a
              href={AFFILIATE.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
              title="Offrir un café au créateur (projet indépendant et gratuit)"
            >
              <Icon name="coffee" className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Offrir un café</span>
            </a>
            <SoundToggle />
            <NotificationBell />
          </div>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}
