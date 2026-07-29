import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ENCOURAGEMENT, RIDDLES, checkRiddle } from "@/lib/riddles";

export const Route = createFileRoute("/riddles")({
  head: () => ({
    meta: [
      { title: "Riddle Arena — Conversational Challenges | GameVerse" },
      {
        name: "description",
        content:
          "Nine riddles across easy, medium and hard, with a companion that encourages, gives layered hints, accepts close answers and explains every solution.",
      },
      { property: "og:title", content: "Riddle Arena — GameVerse" },
      {
        property: "og:description",
        content: "Timed riddles with layered hints and explained solutions.",
      },
    ],
  }),
  component: RiddlePage,
});

type Msg = { from: "ai" | "you"; text: string };

function RiddlePage() {
  const [index, setIndex] = useState(0);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const [seconds, setSeconds] = useState(90);
  const scroller = useRef<HTMLDivElement>(null);

  const riddle = RIDDLES[index];

  useEffect(() => {
    setMessages([
      { from: "ai", text: `Riddle ${index + 1} of ${RIDDLES.length} · ${riddle.level}` },
      { from: "ai", text: riddle.text },
    ]);
    setHintsUsed(0);
    setSolved(false);
    setSeconds(90);
    setInput("");
  }, [index]);

  useEffect(() => {
    if (solved || seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds, solved]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function say(from: "ai" | "you", text: string) {
    setMessages((m) => [...m, { from, text }]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || solved) return;
    const guess = input.trim();
    setInput("");
    say("you", guess);

    if (checkRiddle(riddle, guess)) {
      const points = Math.max(4, 10 - hintsUsed * 3) + (seconds > 45 ? 2 : 0);
      setScore((s) => s + points);
      setSolved(true);
      setTimeout(() => {
        say("ai", `That's it — +${points} points.`);
        say("ai", riddle.explanation);
      }, 350);
    } else {
      setTimeout(
        () => say("ai", ENCOURAGEMENT[Math.floor(Math.random() * ENCOURAGEMENT.length)]),
        350,
      );
    }
  }

  function useHint() {
    if (hintsUsed >= 2 || solved) return;
    say("ai", `Hint: ${riddle.hints[hintsUsed]}`);
    setHintsUsed((h) => h + 1);
  }

  function reveal() {
    if (solved) return;
    setSolved(true);
    say("ai", `The answer is "${riddle.answers[0]}". ${riddle.explanation}`);
  }

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">Riddle Arena</p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              Think it through
            </h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Chip label="Score" value={String(score)} />
            <Chip label="Time" value={`${seconds}s`} tone={seconds < 20 ? "warn" : "plain"} />
          </div>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="surface-card flex h-[520px] flex-col overflow-hidden">
            <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto p-5 sm:p-6">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.from === "you"
                        ? "bg-gold font-semibold text-navy"
                        : "bg-navy text-white/90"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={submit} className="border-t border-border bg-white p-4">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={solved ? "Solved — move to the next riddle" : "Type your answer…"}
                  disabled={solved}
                  className="min-w-0 flex-1 rounded-xl border border-border bg-ivory px-4 py-3 text-sm font-medium text-navy outline-none focus:ring-2 focus:ring-gold disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={solved}
                  className="shrink-0 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-navy disabled:bg-secondary disabled:text-slate-ink"
                >
                  Answer
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-5">
            <section className="surface-card p-6">
              <p className="eyebrow text-slate-ink">Assistance</p>
              <button
                onClick={useHint}
                disabled={hintsUsed >= 2 || solved}
                className="mt-3 w-full rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white disabled:bg-secondary disabled:text-slate-ink"
              >
                Give me a hint ({2 - hintsUsed} left)
              </button>
              <button
                onClick={reveal}
                disabled={solved}
                className="mt-2 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-navy ring-1 ring-border disabled:opacity-50"
              >
                Reveal the answer
              </button>
              <button
                onClick={() => setIndex((i) => (i + 1) % RIDDLES.length)}
                className="mt-2 w-full rounded-xl bg-gold px-4 py-3 text-sm font-bold text-navy"
              >
                Next riddle →
              </button>
            </section>

            <section className="surface-card p-6">
              <p className="eyebrow text-slate-ink">Difficulty ladder</p>
              <ul className="mt-3 space-y-2">
                {RIDDLES.map((r, i) => (
                  <li key={r.id}>
                    <button
                      onClick={() => setIndex(i)}
                      className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold ${
                        i === index ? "bg-gold-soft text-navy" : "bg-white text-slate-ink ring-1 ring-border"
                      }`}
                    >
                      <span className="truncate">Riddle {i + 1}</span>
                      <span
                        className={
                          r.level === "Hard"
                            ? "text-destructive"
                            : r.level === "Medium"
                              ? "text-royal"
                              : "text-emerald"
                        }
                      >
                        {r.level}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Chip({ label, value, tone = "plain" }: { label: string; value: string; tone?: "plain" | "warn" }) {
  return (
    <div
      className={`rounded-2xl px-4 py-2.5 text-center ring-1 ${
        tone === "warn" ? "bg-destructive/10 ring-destructive/30" : "bg-white ring-border"
      }`}
    >
      <p className="eyebrow text-slate-ink">{label}</p>
      <p className={`num text-lg font-bold ${tone === "warn" ? "text-destructive" : "text-navy"}`}>
        {value}
      </p>
    </div>
  );
}
