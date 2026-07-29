import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5">
      <span className="gradient-brand relative grid h-10 w-10 place-items-center rounded-2xl shadow-gold">
        <span className="font-display text-base font-black text-white">C</span>
        <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-surface text-[9px] font-black text-royal shadow-soft">
          AI
        </span>
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight text-navy">
          Campus<span className="text-gradient-brand">Play</span>
        </span>
      )}
    </Link>
  );
}

const NAV = [
  { to: "/", label: "Home" },
  { to: "/games", label: "Games" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/organizers", label: "Organizers" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-glass-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 lg:grid-cols-[1fr_auto_1fr]">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-ink transition-colors hover:bg-secondary hover:text-navy data-[status=active]:bg-secondary data-[status=active]:text-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-2 lg:flex">
          <ThemeToggle />
          <Link
            to="/join"
            className="rounded-full border border-glass-border px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-secondary"
          >
            Join Event
          </Link>
          <Link
            to="/organizers"
            className="gradient-brand rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-gold transition-transform hover:-translate-y-0.5"
          >
            Create Event
          </Link>
        </div>

        <div className="flex items-center gap-2 justify-self-end lg:hidden">
          <ThemeToggle />
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={open}
            className="grid h-11 w-11 place-items-center rounded-full border border-glass-border"
          >
            <span aria-hidden>
              <span className="block h-0.5 w-5 bg-navy" />
              <span className="mt-1 block h-0.5 w-5 bg-navy" />
              <span className="mt-1 block h-0.5 w-5 bg-navy" />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-glass-border bg-background px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/join"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-xl border border-glass-border px-3 py-3 text-center text-sm font-bold text-navy"
            >
              Join Event
            </Link>
            <Link
              to="/organizers"
              onClick={() => setOpen(false)}
              className="gradient-brand mt-1 rounded-xl px-3 py-3 text-center text-sm font-bold text-white"
            >
              Create Event
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-glass-border bg-surface/40">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="surface-navy px-6 py-10 sm:px-12">
          <p className="eyebrow text-cyan-200">The CampusPlay Promise</p>
          <p className="mt-4 max-w-3xl font-display text-xl leading-relaxed font-semibold text-white sm:text-2xl">
            CampusPlay AI turns college events into live, digital experiences. Participants join in
            seconds with a game code or QR — no accounts, no downloads — while organizers run
            Tambola and AI-powered rounds from one calm control room.
          </p>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-ink">
              Play Together. Challenge AI. Win the Moment.
            </p>
          </div>
          <FooterCol
            title="Games"
            links={[
              { to: "/housie", label: "Digital Tambola" },
              { to: "/quiz", label: "AI Quiz" },
              { to: "/riddles", label: "AI Riddles" },
              { to: "/sudoku", label: "Puzzles" },
            ]}
          />
          <FooterCol
            title="Platform"
            links={[
              { to: "/games", label: "All Games" },
              { to: "/leaderboard", label: "Leaderboard" },
              { to: "/versus", label: "Human vs AI" },
              { to: "/how-it-works", label: "How It Works" },
            ]}
          />
          <FooterCol
            title="Get Started"
            links={[
              { to: "/join", label: "Join an Event" },
              { to: "/organizers", label: "Organizer Dashboard" },
            ]}
          />
        </div>

        <p className="mt-12 border-t border-glass-border pt-6 text-xs text-slate-ink">
          © {new Date().getFullYear()} CampusPlay AI · Built for campus events.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <p className="eyebrow text-navy">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-sm text-slate-ink transition-colors hover:text-royal">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
