import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { generateSudoku, isComplete, isSafe, nextHint, type Difficulty, type Grid } from "@/lib/sudoku";

export const Route = createFileRoute("/sudoku")({
  head: () => ({
    meta: [
      { title: "Sudoku Arena — Generated 9×9 Boards with Explained Hints | GameVerse" },
      {
        name: "description",
        content:
          "Solve freshly generated 9×9 Sudoku boards in easy, medium and hard, with undo, erase, mistake highlighting and hints that explain the next logical move.",
      },
      { property: "og:title", content: "Sudoku Arena — GameVerse" },
      {
        property: "og:description",
        content: "Three difficulties, live timer and hints that teach instead of solving for you.",
      },
    ],
  }),
  component: SudokuPage,
});

function SudokuPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [game, setGame] = useState<{ puzzle: Grid; solution: Grid; given: boolean[][] } | null>(null);
  const [grid, setGrid] = useState<Grid | null>(null);
  const [history, setHistory] = useState<Grid[]>([]);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function newGame(d: Difficulty) {
    const { puzzle, solution } = generateSudoku(d);
    setGame({ puzzle, solution, given: puzzle.map((row) => row.map((v) => v !== 0)) });
    setGrid(puzzle.map((r) => [...r]));
    setHistory([]);
    setSelected(null);
    setSeconds(0);
    setHint(null);
    setDone(false);
  }

  useEffect(() => newGame(difficulty), [difficulty]);

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [done]);

  const filled = useMemo(
    () => (grid ? grid.flat().filter((v) => v !== 0).length : 0),
    [grid],
  );

  function place(v: number) {
    if (!grid || !game || !selected) return;
    if (game.given[selected.r][selected.c]) return;
    setHistory((h) => [...h, grid.map((r) => [...r])]);
    const next = grid.map((r) => [...r]);
    next[selected.r][selected.c] = v;
    setGrid(next);
    setHint(null);
    if (isComplete(next, game.solution)) setDone(true);
  }

  function undo() {
    setHistory((h) => {
      if (!h.length) return h;
      setGrid(h[h.length - 1]);
      return h.slice(0, -1);
    });
  }

  function showHint() {
    if (!grid || !game) return;
    const h = nextHint(grid, game.solution);
    setHint(h ? h.text : "The board is complete — nothing left to deduce.");
    if (h) setSelected({ r: h.row, c: h.col });
  }

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">Puzzle Arena</p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              Sudoku Arena
            </h1>
          </div>
          <div className="shrink-0 rounded-2xl bg-white px-5 py-3 text-center ring-1 ring-border">
            <p className="eyebrow text-slate-ink">Timer</p>
            <p className="num text-xl font-bold text-navy">{time}</p>
          </div>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="surface-card p-4 sm:p-6">
            <div className="mx-auto w-full max-w-[520px]">
              <div className="grid grid-cols-9 overflow-hidden rounded-xl border-2 border-navy">
                {grid?.flatMap((row, r) =>
                  row.map((v, c) => {
                    const given = game?.given[r][c];
                    const sel = selected?.r === r && selected?.c === c;
                    const sameLine = selected && (selected.r === r || selected.c === c);
                    const sameVal = selected && grid[selected.r][selected.c] !== 0 && v === grid[selected.r][selected.c];
                    const wrong = v !== 0 && !given && !isSafe(grid, r, c, v);
                    return (
                      <button
                        key={`${r}-${c}`}
                        onClick={() => setSelected({ r, c })}
                        className={`num grid aspect-square place-items-center text-base font-bold transition-colors sm:text-lg ${
                          sel
                            ? "bg-gold text-navy"
                            : wrong
                              ? "bg-destructive/12 text-destructive"
                              : sameVal
                                ? "bg-royal/12 text-royal"
                                : sameLine
                                  ? "bg-gold-soft text-navy"
                                  : given
                                    ? "bg-white text-navy"
                                    : "bg-white text-royal"
                        }`}
                        style={{
                          borderRight: c % 3 === 2 && c !== 8 ? "2px solid #102A43" : "1px solid #e6e2d8",
                          borderBottom: r % 3 === 2 && r !== 8 ? "2px solid #102A43" : "1px solid #e6e2d8",
                          fontWeight: given ? 800 : 600,
                        }}
                      >
                        {v || ""}
                      </button>
                    );
                  }),
                )}
              </div>

              <div className="mt-5 grid grid-cols-9 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <button
                    key={n}
                    onClick={() => place(n)}
                    className="num grid aspect-square place-items-center rounded-xl bg-navy text-lg font-bold text-white transition-transform hover:-translate-y-0.5"
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                <button onClick={undo} className="rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-navy ring-1 ring-border">
                  ↶ Undo
                </button>
                <button onClick={() => place(0)} className="rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-navy ring-1 ring-border">
                  ⌫ Erase
                </button>
                <button onClick={() => newGame(difficulty)} className="rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-navy ring-1 ring-border">
                  ⟳ Restart
                </button>
                <button onClick={showHint} className="rounded-xl bg-gold px-3 py-2.5 text-xs font-bold text-navy">
                  ✦ AI Hint
                </button>
              </div>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="surface-card p-6">
              <p className="eyebrow text-slate-ink">Difficulty</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold capitalize ${
                      difficulty === d ? "bg-gold text-navy" : "bg-white text-slate-ink ring-1 ring-border"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <p className="eyebrow mt-6 text-slate-ink">Progress</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-emerald" style={{ width: `${(filled / 81) * 100}%` }} />
              </div>
              <p className="num mt-2 text-xs text-slate-ink">{filled} of 81 cells filled</p>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <button className="rounded-xl bg-navy px-3 py-3 text-xs font-bold text-white">
                  Play Solo
                </button>
                <button className="rounded-xl bg-white px-3 py-3 text-xs font-bold text-navy ring-1 ring-border">
                  Challenge a Friend
                </button>
              </div>
            </section>

            <section className={`p-6 ${hint ? "surface-navy" : "surface-card"}`}>
              <p className={`eyebrow ${hint ? "text-gold" : "text-slate-ink"}`}>GameVerse AI Hint</p>
              <p className={`mt-3 text-sm leading-relaxed ${hint ? "text-white/85" : "text-slate-ink"}`}>
                {hint ??
                  "Ask for a hint and the assistant explains one logical step — it never fills the board for you."}
              </p>
            </section>

            {done && (
              <section className="surface-card animate-pop border-emerald/40 bg-emerald/8 p-6">
                <p className="font-display text-lg font-bold text-emerald">Solved in {time}!</p>
                <p className="mt-1 text-sm text-slate-ink">
                  Clean grid, no conflicts. Try the next difficulty up.
                </p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
