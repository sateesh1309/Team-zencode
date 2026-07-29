import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  PATTERNS,
  type PatternId,
  callerLine,
  generateTicket,
  patternNumbers,
  type Ticket,
} from "@/lib/housie";

export const Route = createFileRoute("/versus")({
  head: () => ({
    meta: [
      { title: "Human vs AI Tambola — Beat the AI Opponent | GameVerse" },
      {
        name: "description",
        content:
          "Play a fair split-screen Housie duel: you and an AI opponent get separate valid tickets, the same number sequence, and the same winning rules.",
      },
      { property: "og:title", content: "Human vs AI Tambola — GameVerse" },
      {
        property: "og:description",
        content: "Can you complete your ticket before your AI opponent? Same numbers, same rules.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VersusPage,
});

const SPEEDS = [
  { id: "slow", label: "Slow", ms: 6000 },
  { id: "normal", label: "Normal", ms: 3500 },
  { id: "fast", label: "Fast", ms: 1800 },
] as const;

const DIFFICULTIES = [
  { id: "friendly", label: "Friendly", note: "AI takes longer to spot its numbers", delay: 2600 },
  { id: "balanced", label: "Balanced", note: "AI reacts at a natural pace", delay: 1400 },
  { id: "competitive", label: "Competitive", note: "AI checks quickly — same rules", delay: 600 },
] as const;

type Difficulty = (typeof DIFFICULTIES)[number]["id"];

function progressFor(ticket: Ticket | null, marked: number[], pattern: PatternId) {
  if (!ticket) return { done: 0, total: 1 };
  if (pattern === "first-five") return { done: Math.min(marked.length, 5), total: 5 };
  const req = patternNumbers(ticket, pattern);
  return { done: req.filter((n) => marked.includes(n)).length, total: req.length || 1 };
}

function VersusPage() {
  const [phase, setPhase] = useState<"setup" | "live" | "result">("setup");
  const [difficulty, setDifficulty] = useState<Difficulty>("balanced");
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]["id"]>("normal");
  const [voice, setVoice] = useState(false);
  const [running, setRunning] = useState(false);

  const [you, setYou] = useState<Ticket | null>(null);
  const [ai, setAi] = useState<Ticket | null>(null);
  const [called, setCalled] = useState<number[]>([]);
  const [youMarked, setYouMarked] = useState<number[]>([]);
  const [aiMarked, setAiMarked] = useState<number[]>([]);
  const [aiStatus, setAiStatus] = useState("AI opponent is ready.");
  const [announcement, setAnnouncement] = useState("Waiting for the first number.");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [result, setResult] = useState<{ winner: "you" | "ai" } | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setYou(generateTicket());
    setAi(generateTicket());
  }, []);

  useEffect(
    () => () => {
      aiTimers.current.forEach(clearTimeout);
    },
    [],
  );

  const speak = useCallback(
    (text: string) => {
      if (!voice || typeof window === "undefined" || !window.speechSynthesis) return;
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    },
    [voice],
  );

  const callNext = useCallback(() => {
    setCalled((prev) => {
      if (prev.length >= 90) {
        setRunning(false);
        return prev;
      }
      const pool = Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !prev.includes(n));
      const n = pool[Math.floor(Math.random() * pool.length)];
      const line = callerLine(n);
      setAnnouncement(line);
      speak(line);

      // AI reacts only to the called number, on its own ticket, after a human-like delay.
      const delay = DIFFICULTIES.find((d) => d.id === difficulty)!.delay;
      setAiStatus("AI is checking its ticket…");
      const t = setTimeout(() => {
        setAi((ticket) => {
          const onTicket = ticket?.some((row) => row.includes(n));
          if (onTicket) {
            setAiMarked((m) => (m.includes(n) ? m : [...m, n]));
            setAiStatus(`AI marked ${n}`);
          } else {
            setAiStatus(`AI does not have ${n}`);
          }
          return ticket;
        });
      }, delay);
      aiTimers.current.push(t);
      return [...prev, n];
    });
  }, [speak, difficulty]);

  useEffect(() => {
    if (!running || phase !== "live") return;
    const ms = SPEEDS.find((s) => s.id === speed)!.ms;
    timer.current = setTimeout(callNext, ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [running, speed, called, callNext, phase]);

  // Fair validation: AI wins only when every number on its ticket has been called and marked.
  useEffect(() => {
    if (phase !== "live" || !ai) return;
    const all = ai.flat().filter((n): n is number => n !== null);
    if (all.length && all.every((n) => aiMarked.includes(n))) {
      setRunning(false);
      setResult({ winner: "ai" });
      setPhase("result");
    }
  }, [aiMarked, ai, phase]);

  const current = called[called.length - 1];

  function toggleMark(n: number) {
    if (!called.includes(n)) {
      setFeedback({ ok: false, text: `${n} has not been called yet.` });
      return;
    }
    setFeedback(null);
    setYouMarked((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  }

  function claimFullHouse() {
    if (!you) return;
    const required = you.flat().filter((n): n is number => n !== null);
    const calledSet = new Set(called);
    const verified = youMarked.filter((n) => calledSet.has(n));
    if (required.every((n) => verified.includes(n))) {
      setRunning(false);
      setResult({ winner: "you" });
      setPhase("result");
    } else {
      setFeedback({ ok: false, text: "Your pattern is not complete yet." });
    }
  }

  function start() {
    setPhase("live");
    setRunning(true);
    setAnnouncement("Round starting — same numbers for both players.");
  }

  function reset() {
    aiTimers.current.forEach(clearTimeout);
    aiTimers.current = [];
    setCalled([]);
    setYouMarked([]);
    setAiMarked([]);
    setResult(null);
    setFeedback(null);
    setAiStatus("AI opponent is ready.");
    setAnnouncement("Waiting for the first number.");
    setYou(generateTicket());
    setAi(generateTicket());
    setRunning(false);
    setPhase("setup");
  }

  if (phase === "setup") {
    return (
      <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 lg:grid-cols-[1.05fr_1fr]">
          <section className="surface-card p-8">
            <p className="eyebrow text-royal">Human vs AI</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy">
              Can you complete your ticket before your AI opponent?
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-ink">
              You and the AI each receive a separate, rule-valid Tambola ticket and hear the exact
              same number sequence. The AI only checks numbers that have actually been called.
            </p>

            <p className="mt-8 text-sm font-semibold text-navy">AI difficulty</p>
            <div className="mt-3 grid gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDifficulty(d.id)}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                    difficulty === d.id
                      ? "border-gold bg-gold-soft"
                      : "border-border bg-white hover:bg-secondary"
                  }`}
                >
                  <span className="block text-sm font-bold text-navy">{d.label}</span>
                  <span className="block text-xs text-slate-ink">{d.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-ink">
              Difficulty changes reaction speed only — never ticket quality, number probability or
              the winning rules.
            </p>

            <button
              onClick={start}
              className="mt-8 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5"
            >
              ▶ Start the Duel
            </button>
          </section>

          <section className="surface-navy p-8">
            <p className="eyebrow text-gold">Your ticket preview</p>
            <TicketGrid ticket={you} tone="light" />
            <p className="eyebrow mt-7 text-white/50">AI opponent ticket</p>
            <TicketGrid ticket={ai} tone="dim" />
            <p className="mt-6 text-sm text-white/65">
              Two different valid tickets. One shared number sequence. Same six prize patterns.
            </p>
          </section>
        </div>
      </main>
    );
  }

  if (phase === "result" && result) {
    const youCount = youMarked.length;
    const aiCount = aiMarked.length;
    const youWon = result.winner === "you";
    return (
      <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
        <div className="mx-auto max-w-2xl px-5 py-20 text-center">
          <p className="text-6xl">{youWon ? "🏆" : "🤖🏆"}</p>
          <h1 className="mt-5 font-display text-4xl font-bold text-navy">
            {youWon ? "YOU WIN!" : "AI WINS THIS ROUND"}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-ink">
            {youWon
              ? "You completed the Full House before your AI opponent."
              : "The AI completed the Full House first. Try again and beat your opponent."}
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            <div className="surface-card p-6">
              <p className="eyebrow text-slate-ink">You</p>
              <p className="num mt-2 text-2xl font-bold text-navy">
                {youWon ? "Full House" : `${youCount}/15 numbers`}
              </p>
            </div>
            <div className="surface-card p-6">
              <p className="eyebrow text-slate-ink">AI opponent</p>
              <p className="num mt-2 text-2xl font-bold text-navy">
                {youWon ? `${aiCount}/15 numbers` : "Full House"}
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <button
              onClick={reset}
              className="rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy shadow-gold"
            >
              {youWon ? "Challenge AI Again" : "Rematch"}
            </button>
            <button
              onClick={reset}
              className="rounded-full bg-white px-6 py-3.5 text-sm font-bold text-navy ring-1 ring-border"
            >
              Change Difficulty
            </button>
            <Link
              to="/"
              className="rounded-full bg-navy px-6 py-3.5 text-sm font-bold text-white hover:bg-navy-soft"
            >
              Return Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="canvas-ambient">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">
              Human vs AI · {DIFFICULTIES.find((d) => d.id === difficulty)!.label}
            </p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              Tambola Duel
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setVoice((v) => !v)}
              className={`rounded-full px-4 py-2 text-xs font-bold ring-1 ${
                voice
                  ? "bg-emerald/12 text-emerald ring-emerald/30"
                  : "bg-white text-slate-ink ring-border"
              }`}
            >
              {voice ? "🔊 Voice on" : "🔈 Voice off"}
            </button>
            <button
              onClick={reset}
              className="rounded-full bg-white px-4 py-2 text-xs font-bold text-navy ring-1 ring-border"
            >
              End Game
            </button>
          </div>
        </header>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px_minmax(0,1fr)]">
          {/* YOU */}
          <section className="surface-card order-2 p-5 sm:p-6 lg:order-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-navy">YOU</h2>
                <span className="mt-1 inline-block rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold text-navy">
                  Human player
                </span>
              </div>
              <span className="num text-xs font-semibold text-slate-ink">
                {youMarked.length}/15 marked
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-ivory p-2.5">
              <div className="grid grid-cols-9 gap-1.5">
                {you?.flatMap((row, r) =>
                  row.map((n, c) => {
                    if (n === null)
                      return (
                        <div key={`${r}-${c}`} className="aspect-square rounded-lg bg-secondary/60" />
                      );
                    const isCalled = called.includes(n);
                    const isMarked = youMarked.includes(n);
                    return (
                      <button
                        key={`${r}-${c}`}
                        onClick={() => toggleMark(n)}
                        className={`num grid aspect-square place-items-center rounded-lg text-xs font-bold transition-all sm:text-sm ${
                          isMarked
                            ? "scale-[1.04] bg-emerald text-white shadow-soft"
                            : isCalled
                              ? "bg-gold text-navy shadow-gold"
                              : "bg-white text-navy hover:bg-secondary"
                        }`}
                      >
                        {n}
                      </button>
                    );
                  }),
                )}
              </div>
            </div>

            {feedback && (
              <p
                className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                  feedback.ok ? "bg-emerald/10 text-emerald" : "bg-destructive/8 text-destructive"
                }`}
              >
                {feedback.text}
              </p>
            )}

            <p className="eyebrow mt-5 text-slate-ink">Your progress</p>
            <ProgressList ticket={you} marked={youMarked} />

            <button
              onClick={claimFullHouse}
              className="mt-5 w-full rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5"
            >
              🏆 Claim Full House
            </button>
          </section>

          {/* CALLER */}
          <section className="surface-navy relative order-1 overflow-hidden p-6 lg:order-2">
            <div className="board-dots absolute inset-0 opacity-15" />
            <div className="relative flex flex-col items-center">
              <p className="eyebrow text-white/50">Current Number</p>
              <div className="animate-pulse-ring mt-5 grid h-36 w-36 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold">
                <span key={current} className="num animate-pop text-6xl font-bold text-navy">
                  {current ?? "—"}
                </span>
              </div>

              <p className="mt-6 max-w-xs text-center text-sm text-white/75">{announcement}</p>

              <div className="mt-6 w-full">
                <p className="eyebrow text-white/50">Numbers Called</p>
                <p className="num mt-2 text-sm font-semibold text-white/85">
                  {called.slice(-8).reverse().join(" · ") || "—"}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-gold transition-all"
                    style={{ width: `${(called.length / 90) * 100}%` }}
                  />
                </div>
                <p className="num mt-2 text-xs text-white/55">{called.length} / 90</p>
              </div>

              <div className="mt-6 w-full space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setRunning((r) => !r)}
                    className="flex-1 rounded-full bg-white/10 px-4 py-3 text-sm font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
                  >
                    {running ? "⏸ Pause" : "▶ Resume"}
                  </button>
                  <button
                    onClick={callNext}
                    className="flex-1 rounded-full bg-gold px-4 py-3 text-sm font-bold text-navy"
                  >
                    🔢 Call Next
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="eyebrow text-white/40">Speed</span>
                  {SPEEDS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSpeed(s.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        speed === s.id ? "bg-gold text-navy" : "bg-white/8 text-white/70"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* AI */}
          <section className="surface-card order-3 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy text-lg">
                  🤖
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-navy">AI OPPONENT</h2>
                  <span className="mt-1 inline-block rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-slate-ink">
                    {DIFFICULTIES.find((d) => d.id === difficulty)!.label}
                  </span>
                </div>
              </div>
              <span className="num text-xs font-semibold text-slate-ink">
                {aiMarked.length}/15 marked
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-ivory p-2.5">
              <div className="grid grid-cols-9 gap-1.5">
                {ai?.flatMap((row, r) =>
                  row.map((n, c) => {
                    if (n === null)
                      return (
                        <div key={`${r}-${c}`} className="aspect-square rounded-lg bg-secondary/60" />
                      );
                    const isMarked = aiMarked.includes(n);
                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`num grid aspect-square place-items-center rounded-lg text-xs font-bold transition-all sm:text-sm ${
                          isMarked
                            ? "animate-pop bg-emerald text-white"
                            : "bg-white text-navy/70"
                        }`}
                      >
                        {n}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-secondary px-4 py-3 text-sm font-semibold text-navy">
              {aiStatus}
            </p>

            <p className="eyebrow mt-5 text-slate-ink">AI progress</p>
            <ProgressList ticket={ai} marked={aiMarked} />
          </section>
        </div>
      </div>
    </main>
  );
}

function ProgressList({ ticket, marked }: { ticket: Ticket | null; marked: number[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {PATTERNS.map((p) => {
        const { done, total } = progressFor(ticket, marked, p.id);
        return (
          <li key={p.id}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-navy">{p.label}</span>
              <span className="num text-xs font-bold text-slate-ink">
                {done}/{total}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full rounded-full ${done === total ? "bg-emerald" : "bg-gold"}`}
                style={{ width: `${(done / total) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function TicketGrid({ ticket, tone }: { ticket: Ticket | null; tone: "light" | "dim" }) {
  return (
    <div className={`mt-4 rounded-2xl p-3 ${tone === "light" ? "bg-white" : "bg-white/10"}`}>
      <div className="grid grid-cols-9 gap-1.5">
        {ticket?.flatMap((row, r) =>
          row.map((n, c) => (
            <div
              key={`${r}-${c}`}
              className={`num grid aspect-square place-items-center rounded-md text-[11px] font-bold sm:text-sm ${
                n === null
                  ? tone === "light"
                    ? "bg-secondary/70"
                    : "bg-white/5"
                  : tone === "light"
                    ? "bg-ivory text-navy"
                    : "bg-white/85 text-navy"
              }`}
            >
              {n ?? ""}
            </div>
          )),
        )}
      </div>
    </div>
  );
}
