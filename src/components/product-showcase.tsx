import { useEffect, useState } from "react";

const TICKET = [
  [4, null, 21, null, 44, null, 62, null, 81],
  [null, 16, null, 35, 47, 58, null, 73, null],
  [8, null, 27, null, null, 55, 66, null, 90],
];

const CALLED = [4, 16, 27, 35, 47, 55];

export function ProductShowcase() {
  const [current, setCurrent] = useState(47);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent(() => CALLED[Math.floor(Math.random() * CALLED.length)]);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gold/25 blur-3xl" />

      <div className="surface-navy relative overflow-hidden p-5 sm:p-7">
        <div className="board-dots pointer-events-none absolute inset-0 opacity-20" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow text-gold">Live Housie · Room 4F9K2A</p>
            <p className="truncate font-display text-lg font-bold text-white">
              Annual Fest — Evening Round
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full bg-emerald/15 px-3 py-1.5 text-xs font-bold text-emerald">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> LIVE
          </span>
        </div>

        <div className="relative mt-6 grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
          <div className="flex flex-col items-center">
            <p className="eyebrow text-white/50">Current Number</p>
            <div className="animate-pulse-ring mt-3 grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold">
              <span key={current} className="num animate-pop text-5xl font-bold text-navy">
                {current}
              </span>
            </div>
            <p className="num mt-4 text-xs font-semibold text-white/50">
              {CALLED.length} of 90 numbers
            </p>
          </div>

          <div className="rounded-2xl bg-white/95 p-3 shadow-lift">
            <div className="grid grid-cols-9 gap-1">
              {TICKET.flatMap((row, r) =>
                row.map((n, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`grid aspect-square place-items-center rounded-md text-[11px] font-bold sm:text-xs ${
                      n === null
                        ? "bg-secondary/70"
                        : CALLED.includes(n)
                          ? "bg-gold text-navy"
                          : "bg-ivory text-navy"
                    }`}
                  >
                    {n ?? ""}
                  </div>
                )),
              )}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
              <span className="text-[11px] font-semibold text-slate-ink">Ticket #A-2471</span>
              <span className="rounded-full bg-emerald/12 px-2 py-0.5 text-[11px] font-bold text-emerald">
                ✓ First Five verified
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
            <p className="eyebrow text-white/50">Live Leaderboard</p>
            <ul className="mt-3 space-y-2.5">
              {[
                ["🥇", "Aarav", "268"],
                ["🥈", "Meera", "241"],
                ["🥉", "Ishan", "233"],
              ].map(([m, name, pts]) => (
                <li key={name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-white/85">
                    <span>{m}</span> {name}
                  </span>
                  <span className="num font-bold text-gold">{pts}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
            <p className="eyebrow text-white/50">Quiz · Question 4 of 10</p>
            <p className="mt-2 text-sm leading-snug font-semibold text-white">
              Find the next number: 2, 6, 12, 20, 30, ___
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold">
              {["A. 36", "B. 40", "C. 42", "D. 44"].map((o) => (
                <span
                  key={o}
                  className={`rounded-lg px-2.5 py-2 ${
                    o.startsWith("C")
                      ? "bg-emerald/20 text-emerald ring-1 ring-emerald/40"
                      : "bg-white/10 text-white/75"
                  }`}
                >
                  {o}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="animate-float absolute -bottom-7 -left-4 hidden rounded-2xl bg-white p-3.5 shadow-lift ring-1 ring-border sm:block">
        <p className="eyebrow text-slate-ink">Sudoku</p>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[5, 0, 9, 0, 7, 0, 3, 0, 1].map((v, i) => (
            <span
              key={i}
              className={`num grid h-6 w-6 place-items-center rounded text-xs font-bold ${
                v ? "bg-ivory text-navy" : "bg-gold/25 text-transparent"
              }`}
            >
              {v || 0}
            </span>
          ))}
        </div>
      </div>

      <div className="absolute -top-5 right-2 hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lift ring-1 ring-border sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-sm">🏆</span>
        <span className="text-xs font-bold text-navy">Full House Winner</span>
      </div>
    </div>
  );
}
