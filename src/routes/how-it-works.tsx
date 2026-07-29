import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How GameVerse Works — From QR Scan to Verified Winner" },
      {
        name: "description",
        content:
          "See how a GameVerse round runs: create a room, share a QR, issue unique tickets, call numbers live, and verify every prize claim before it is awarded.",
      },
      { property: "og:title", content: "How GameVerse Works" },
      {
        property: "og:description",
        content: "Create, invite, play and verify — the full GameVerse event flow explained.",
      },
    ],
  }),
  component: HowItWorks,
});

const FLOW = [
  {
    step: "01",
    title: "Create the room",
    body: "An organizer or a friend sets the game, the participant limit and the rules. A secure game ID, short code, QR and shareable link are generated instantly.",
    side: "Organizer",
  },
  {
    step: "02",
    title: "Players join in seconds",
    body: "Scan → enter a name → receive a ticket. No registration is required for participants, so a room of sixty fills in under a minute.",
    side: "Participant",
  },
  {
    step: "03",
    title: "The round runs live",
    body: "Numbers, timers, scores and rankings are synchronised for every device. The organizer starts, pauses, resumes and ends the round.",
    side: "Everyone",
  },
  {
    step: "04",
    title: "Claims are verified",
    body: "Every prize claim is checked against the player's ticket and the called-number history. Invalid and duplicate claims are rejected before anyone celebrates.",
    side: "System",
  },
];

const RULES = [
  ["Ticket integrity", "3 rows × 9 columns, exactly 15 numbers, 5 per row, standard column ranges, unique per player."],
  ["Claim validation", "Marks must exist in the called history and complete the selected pattern."],
  ["Duplicate prevention", "Each prize can be awarded once per room."],
  ["Scoring", "Quiz scoring is computed with server-shaped logic, not from client-only values."],
  ["Human control", "AI can call numbers and explain answers, but events are always run by a human organizer."],
];

function HowItWorks() {
  return (
    <main className="canvas-ambient">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <p className="eyebrow text-royal">How It Works</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold text-navy sm:text-5xl">
          One round, four moments, zero friction.
        </h1>
        <p className="mt-5 max-w-2xl text-slate-ink">
          GameVerse was designed around how live events actually behave: a crowded hall, mixed
          devices, and one person on stage who needs to stay in control.
        </p>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {FLOW.map((f, i) => (
            <article
              key={f.step}
              className={`relative overflow-hidden p-8 ${
                i % 3 === 0 ? "surface-navy" : "surface-card"
              }`}
            >
              <span
                className={`num text-5xl font-bold ${i % 3 === 0 ? "text-gold/40" : "text-gold"}`}
              >
                {f.step}
              </span>
              <p
                className={`eyebrow mt-4 ${i % 3 === 0 ? "text-white/50" : "text-slate-ink"}`}
              >
                {f.side}
              </p>
              <h2
                className={`mt-1.5 font-display text-xl font-bold ${
                  i % 3 === 0 ? "text-white" : "text-navy"
                }`}
              >
                {f.title}
              </h2>
              <p
                className={`mt-3 max-w-lg text-sm leading-relaxed ${
                  i % 3 === 0 ? "text-white/70" : "text-slate-ink"
                }`}
              >
                {f.body}
              </p>
            </article>
          ))}
        </div>

        <section className="mt-16 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-bold text-navy">Rules the platform enforces</h2>
            <p className="mt-4 text-slate-ink">
              Fairness is not a setting — it is built into ticket generation, claim checking and
              scoring.
            </p>
            <Link
              to="/housie"
              className="mt-7 inline-flex rounded-full bg-gold px-6 py-3 text-sm font-bold text-navy shadow-gold"
            >
              See it in a live round
            </Link>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
            {RULES.map(([title, body]) => (
              <li key={title} className="grid gap-1 px-6 py-5 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6">
                <span className="text-sm font-bold text-navy">{title}</span>
                <span className="text-sm text-slate-ink">{body}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
