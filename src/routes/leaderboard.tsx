import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — Live Rankings | GameVerse" },
      {
        name: "description",
        content:
          "See how players rank across Housie prizes, quiz sets, Sudoku times and riddles, with accuracy, speed bonuses and verified wins.",
      },
      { property: "og:title", content: "Leaderboard — GameVerse" },
      {
        property: "og:description",
        content: "Live rankings across every GameVerse arena.",
      },
    ],
  }),
  component: LeaderboardPage,
});

const PLAYERS = [
  { name: "Aarav", team: "Block A", score: 268, accuracy: 90, wins: 2 },
  { name: "Meera", team: "Block C", score: 241, accuracy: 83, wins: 1 },
  { name: "Ishan", team: "—", score: 233, accuracy: 80, wins: 1 },
  { name: "Riya", team: "Block B", score: 205, accuracy: 73, wins: 0 },
  { name: "Kabir", team: "Block A", score: 188, accuracy: 67, wins: 0 },
  { name: "Zoya", team: "Block D", score: 174, accuracy: 63, wins: 0 },
];

function LeaderboardPage() {
  const [first, second, third, ...rest] = PLAYERS;
  const podium = [second, first, third];

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl px-5 py-12">
        <p className="eyebrow text-royal">Live Rankings</p>
        <h1 className="mt-3 text-4xl font-bold text-navy sm:text-5xl">Leaderboard</h1>

        <div className="mt-12 grid grid-cols-3 items-end gap-3 sm:gap-6">
          {podium.map((p, i) => {
            const place = i === 1 ? 1 : i === 0 ? 2 : 3;
            const heights = ["h-28", "h-40", "h-24"];
            return (
              <div key={p.name} className="text-center">
                <span className="text-2xl">{["🥈", "🥇", "🥉"][i]}</span>
                <p className="mt-2 truncate text-sm font-bold text-navy">{p.name}</p>
                <p className="num text-xs text-slate-ink">{p.score} pts</p>
                <div
                  className={`mt-3 ${heights[i]} rounded-t-2xl ${
                    place === 1 ? "bg-gold shadow-gold" : place === 2 ? "bg-navy" : "bg-royal"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <ul className="mt-10 space-y-2">
          {rest.map((p, i) => (
            <li
              key={p.name}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-4 rounded-2xl border border-border bg-white px-5 py-4"
            >
              <span className="num text-sm font-bold text-slate-ink">#{i + 4}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-navy">{p.name}</p>
                <p className="text-xs text-slate-ink">{p.team}</p>
              </div>
              <span className="num text-xs text-slate-ink">{p.accuracy}% accuracy</span>
              <span className="num text-sm font-bold text-royal">{p.score}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/quiz" className="rounded-full bg-gold px-6 py-3 text-sm font-bold text-navy shadow-gold">
            Play the quiz
          </Link>
          <Link
            to="/housie"
            className="rounded-full border border-navy/15 bg-white px-6 py-3 text-sm font-bold text-navy"
          >
            Join a Housie round
          </Link>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
