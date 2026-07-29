import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Ticket,
  Bot,
  QrCode,
  Zap,
  BarChart3,
  Award,
  type LucideIcon,
} from "lucide-react";
import { SiteFooter } from "@/components/site-chrome";
import { QRCode } from "@/components/qr-code";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusPlay AI — Live Tambola & AI Games for College Events" },
      {
        name: "description",
        content:
          "Host Digital Tambola and AI-powered quizzes, riddles, emoji challenges and rapid-fire rounds. Students join instantly with a game code or QR — no account needed.",
      },
      {
        property: "og:title",
        content: "CampusPlay AI — Live Tambola & AI Games for College Events",
      },
      {
        property: "og:description",
        content:
          "A premium event platform for colleges: live Tambola, AI quizzes and instant QR joining with real-time leaderboards.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <main>
      <Hero />
      <FeaturesSection />
      <GameModesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <FaqSection />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}

/* ---------------------------------------------------------------- Hero */

function Hero() {
  return (
    <section className="canvas-ambient relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="gradient-brand animate-blob absolute -left-24 top-10 h-72 w-72 rounded-full opacity-25 blur-3xl" />
        <div className="gradient-brand animate-blob absolute -right-16 top-40 h-96 w-96 rounded-full opacity-20 blur-3xl [animation-delay:-6s]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24 lg:pb-32">
        <div className="animate-rise">
          <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-glass-border bg-surface/70 px-4 py-2 text-navy backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-royal" />
            AI-Powered Campus Event Platform
          </span>

          <h1 className="mt-6 text-[2.5rem] leading-[1.04] font-bold text-navy sm:text-6xl">
            Play Together.
            <br />
            Challenge AI.
            <br />
            <span className="text-gradient-brand">Win the Moment.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-ink sm:text-lg">
            CampusPlay AI helps colleges run Digital Tambola and AI-generated quizzes, riddles,
            emoji puzzles and rapid-fire rounds — with live scores, voice announcements and instant
            QR joining.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/organizers"
              className="gradient-brand rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-gold transition-transform hover:-translate-y-0.5"
            >
              Create Event
            </Link>
            <Link
              to="/join"
              className="rounded-full border border-glass-border bg-surface/70 px-7 py-3.5 text-sm font-bold text-navy backdrop-blur transition-colors hover:bg-secondary"
            >
              Join Event
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
            {[
              ["8s", "Average join time"],
              ["6", "Tambola patterns"],
              ["7", "AI game modes"],
            ].map(([n, label]) => (
              <div key={label} className="glass px-4 py-3">
                <dt className="num text-2xl font-bold text-navy">{n}</dt>
                <dd className="mt-0.5 text-xs text-slate-ink">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroStage />
      </div>
    </section>
  );
}

const CALLED = [7, 42, 18, 63, 29, 81, 55, 12];

function HeroStage() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCurrent((i) => (i + 1) % CALLED.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="animate-rise relative [animation-delay:120ms]">
      <div className="surface-navy relative overflow-hidden p-6 sm:p-8">
        <div className="board-dots absolute inset-0 opacity-20" />

        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow text-cyan-200">Live now</p>
              <p className="truncate font-display text-lg font-bold text-white">
                Freshers' Night Tambola
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/15">
              124 online
            </span>
          </div>

          <div className="mt-7 flex items-center gap-5">
            <div className="animate-pulse-ring grid h-24 w-24 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
              <span key={current} className="num animate-pop text-4xl font-black text-white">
                {CALLED[current]}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
                AI host calling
              </p>
              <p className="mt-1 text-sm text-white/80">
                “Number {CALLED[current]} — check your ticket!”
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CALLED.map((n, i) => (
                  <span
                    key={n}
                    className={`num grid h-7 w-7 place-items-center rounded-lg text-xs font-bold ${
                      i <= current
                        ? "bg-white/90 text-[oklch(0.22_0.07_288)]"
                        : "bg-white/10 text-white/40"
                    }`}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
            {[
              ["Early Five", "Claimed · Aarav"],
              ["Top Line", "Pending review"],
              ["Four Corners", "Open"],
              ["Full House", "Open"],
            ].map(([label, status]) => (
              <div
                key={label}
                className="glass-soft grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3.5 py-2.5"
              >
                <span className="truncate text-xs font-bold text-white">{label}</span>
                <span className="shrink-0 text-[11px] text-white/60">{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass absolute -bottom-14 -left-4 hidden items-center gap-3 px-4 py-3 sm:flex">
        <QRCode value="https://campusplay.ai/join?code=CP7X2M" size={64} />
        <div>
          <p className="eyebrow text-slate-ink">Game code</p>
          <p className="num text-lg font-bold tracking-[0.2em] text-navy">CP7X2M</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Features */

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Ticket,
    title: "Digital Tambola",
    body: "Auto-generated valid tickets, animated number calling, voice announcements and automatic win detection across six patterns.",
  },
  {
    icon: Bot,
    title: "AI Game Generation",
    body: "Pick a topic, difficulty and timer — the AI writes unique quizzes, riddles and emoji puzzles for every round.",
  },
  {
    icon: QrCode,
    title: "Instant QR Joining",
    body: "Students enter a name, roll number and game code. No signup, no app install, no waiting.",
  },
  {
    icon: Zap,
    title: "Real-Time Sync",
    body: "Questions, numbers, chat, leaderboards and winner announcements update live — never a page refresh.",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    body: "Participation, average scores, hardest questions and completion rates, all in one organizer dashboard.",
  },
  {
    icon: Award,
    title: "Certificates & Reports",
    body: "Auto-generated winner certificates plus exportable participant and attendance reports.",
  },
];

function FeaturesSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <SectionHeading
        eyebrow="Everything included"
        title="One platform for every campus event"
        body="Built for fests, orientations, department days and club nights — premium on the projector, effortless on a phone."
      />

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <article
            key={f.title}
            className="glass group p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-royal">
              <f.icon aria-hidden className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-display text-lg font-bold text-navy">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-ink">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Game modes */

const MODES = [
  { to: "/housie", tag: "Classic", title: "Digital Tambola", body: "Tickets, calling, claims." },
  { to: "/quiz", tag: "AI", title: "AI Quiz", body: "Topic-based, timed, explained." },
  { to: "/riddles", tag: "AI", title: "AI Riddles", body: "Speed and accuracy scoring." },
  { to: "/sudoku", tag: "Puzzle", title: "Puzzle Arena", body: "Sudoku with guided hints." },
  { to: "/versus", tag: "Duel", title: "Human vs AI", body: "Race the machine, live." },
  { to: "/leaderboard", tag: "Live", title: "Leaderboard", body: "Animated rank changes." },
] as const;

function GameModesSection() {
  return (
    <section id="modes" className="border-y border-glass-border bg-surface/40">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <SectionHeading
          eyebrow="Game library"
          title="Seven ways to fill a hall with noise"
          body="Emoji challenges, image guess, rapid fire and spin-the-wheel round out the live rotation."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className="surface-card group flex flex-col p-6 transition-transform hover:-translate-y-1"
            >
              <span className="eyebrow w-fit rounded-full bg-secondary px-3 py-1 text-royal">
                {m.tag}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy">{m.title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-ink">{m.body}</p>
              <span className="mt-5 text-sm font-bold text-royal group-hover:underline">
                Open arena →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- How it works */

const STEPS = [
  ["Create the event", "Sign in as an organizer, name the event and pick your games."],
  ["Share code or QR", "A unique game code and QR appear on the projector instantly."],
  ["Students join", "Name, roll number, code — they're in the live round in seconds."],
  ["Run and reward", "Control rounds, approve claims, export results and certificates."],
];

function HowItWorksSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <SectionHeading
        eyebrow="How it works"
        title="From empty hall to live game in four steps"
      />
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([title, body], i) => (
          <li key={title} className="glass relative p-6">
            <span className="num gradient-brand grid h-10 w-10 place-items-center rounded-2xl text-sm font-black text-white">
              {i + 1}
            </span>
            <h3 className="mt-4 font-display text-base font-bold text-navy">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-ink">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* -------------------------------------------------------- Testimonials */

const QUOTES = [
  {
    quote:
      "We ran Tambola for 400 students on a projector and nobody touched a paper ticket. Claims were verified before the noise died down.",
    name: "Ananya Rao",
    role: "Cultural Secretary, St. Xavier's",
  },
  {
    quote:
      "The AI quiz generated a fresh 20-question set on our syllabus in under a minute. It saved the department day.",
    name: "Vikram Menon",
    role: "Faculty Coordinator, NIT Trichy",
  },
  {
    quote:
      "Joining by QR meant zero queue at the entrance. Our juniors were playing before the host finished the intro.",
    name: "Priya Sharma",
    role: "Event Head, Christ University",
  },
];

function TestimonialsSection() {
  return (
    <section className="border-y border-glass-border bg-surface/40">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <SectionHeading eyebrow="Loved on campus" title="Organizers stopped dreading the tech" />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {QUOTES.map((q) => (
            <figure key={q.name} className="glass flex h-full flex-col p-6">
              <blockquote className="flex-1 text-sm leading-relaxed text-navy">
                “{q.quote}”
              </blockquote>
              <figcaption className="mt-6 flex min-w-0 items-center gap-3">
                <span className="gradient-brand grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black text-white">
                  {q.name[0]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-navy">{q.name}</span>
                  <span className="block truncate text-xs text-slate-ink">{q.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */

const FAQS = [
  [
    "Do participants need an account?",
    "No. Students enter a name, roll number and the game code — that's it. Their session lives only for that event.",
  ],
  [
    "How do students join?",
    "By scanning the QR shown on the projector or by opening the join page and typing the six-character game code.",
  ],
  [
    "Can the organizer control the pace?",
    "Yes. Start, pause, resume and stop any round, approve or reject Tambola claims, and pin or disable chat at any time.",
  ],
  [
    "What does the AI actually do?",
    "It generates quizzes, riddles and emoji puzzles on your chosen topic and difficulty, explains answers, and acts as a voice host between rounds.",
  ],
  [
    "Can we export results?",
    "Winner certificates, participant reports and attendance sheets can all be downloaded after the event.",
  ],
];

function FaqSection() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <SectionHeading eyebrow="FAQ" title="Questions organizers ask first" />
      <div className="mt-10 space-y-3">
        {FAQS.map(([q, a]) => (
          <details key={q} className="glass group px-5 py-4 [&_summary]:list-none">
            <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-4 text-sm font-bold text-navy">
              {q}
              <span
                aria-hidden
                className="shrink-0 text-royal transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-ink">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Contact */

function ContactSection() {
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" className="mx-auto max-w-7xl px-5 py-20">
      <div className="surface-navy grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="eyebrow text-cyan-200">Contact</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Planning an event this month?
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
            Tell us the event, the crowd size and the games you have in mind. We'll help you set up
            the first round.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/organizers"
              className="rounded-full bg-white px-6 py-3 text-sm font-bold text-[oklch(0.24_0.07_288)] transition-transform hover:-translate-y-0.5"
            >
              Open Dashboard
            </Link>
            <Link
              to="/join"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Join Event
            </Link>
          </div>
        </div>

        <form
          className="glass-soft rounded-3xl p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <div className="grid gap-4">
            <ContactField id="contact-name" label="Your name" />
            <ContactField id="contact-email" label="College email" type="email" />
            <div>
              <label
                htmlFor="contact-message"
                className="text-xs font-bold uppercase tracking-widest text-white/60"
              >
                What are you hosting?
              </label>
              <textarea
                id="contact-message"
                required
                maxLength={600}
                rows={4}
                className="mt-2 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Freshers' night for ~300 students, Tambola + AI quiz"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-3 text-sm font-bold text-[oklch(0.24_0.07_288)] transition-transform hover:-translate-y-0.5"
            >
              {sent ? "Thanks — we'll be in touch" : "Send message"}
            </button>
            <p aria-live="polite" className="sr-only">
              {sent ? "Message sent" : ""}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

function ContactField({
  id,
  label,
  type = "text",
}: {
  id: string;
  label: string;
  type?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-widest text-white/60">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required
        maxLength={120}
        className="mt-2 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/50"
      />
    </div>
  );
}

/* --------------------------------------------------------------- Shared */

function SectionHeading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow text-royal">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{title}</h2>
      {body && <p className="mt-4 text-slate-ink">{body}</p>}
    </div>
  );
}
