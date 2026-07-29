import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  PATTERNS,
  type PatternId,
  callerLine,
  generateTicket,
  patternNumbers,
  validateClaim,
  type Ticket,
} from "@/lib/housie";
import { QRCode } from "@/components/qr-code";

type Mode = "ai" | "host" | "online";

export const Route = createFileRoute("/housie")({
  validateSearch: (search: Record<string, unknown>): { mode?: Mode } => {
    const m = search.mode;
    return m === "ai" || m === "host" || m === "online" ? { mode: m } : {};
  },
  head: () => ({
    meta: [
      { title: "Digital Housie — Live Tambola with Verified Claims | GameVerse" },
      {
        name: "description",
        content:
          "Play digital Housie with rule-valid tickets, a live number caller, six prize patterns and claims verified against the called-number history.",
      },
      { property: "og:title", content: "Digital Housie — GameVerse" },
      {
        property: "og:description",
        content: "Live number calling, unique tickets and verified prize claims.",
      },
    ],
  }),
  component: HousiePage,
});

const SPEEDS = [
  { id: "slow", label: "Slow", ms: 6000 },
  { id: "normal", label: "Normal", ms: 3500 },
  { id: "fast", label: "Fast", ms: 1800 },
] as const;

function HousiePage() {
  const { mode = "ai" } = Route.useSearch();
  const [phase, setPhase] = useState<"lobby" | "live" | "winner">("lobby");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [called, setCalled] = useState<number[]>([]);
  const [marked, setMarked] = useState<number[]>([]);
  const [claimed, setClaimed] = useState<PatternId[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [announcement, setAnnouncement] = useState("Waiting for the game to start.");
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]["id"]>("normal");
  const [voice, setVoice] = useState(false);
  const [win, setWin] = useState<{ pattern: PatternId } | null>(null);
  const [code] = useState(() => "4F9K2A");
  const playerName = "You";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setTicket(generateTicket()), []);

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
      return [...prev, n];
    });
  }, [speak]);

  useEffect(() => {
    if (!running || phase !== "live") return;
    const ms = SPEEDS.find((s) => s.id === speed)!.ms;
    timer.current = setTimeout(callNext, ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [running, speed, called, callNext, phase]);

  const current = called[called.length - 1];

  function toggleMark(n: number) {
    if (!called.includes(n)) {
      setFeedback({ ok: false, text: `${n} has not been called yet.` });
      return;
    }
    setFeedback(null);
    setMarked((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  }

  function claim(pattern: PatternId) {
    if (!ticket) return;
    const result = validateClaim(ticket, marked, called, pattern, claimed);
    setFeedback({ ok: result.valid, text: result.message });
    if (result.valid) {
      setClaimed((p) => [...p, pattern]);
      setRunning(false);
      setWin({ pattern });
      setPhase("winner");
    }
  }

  function startGame() {
    setPhase("live");
    setRunning(mode === "ai");
    setAnnouncement(
      mode === "ai"
        ? "GameVerse AI Game Caller is warming up…"
        : "Round started. Use Call Next Number when you're ready.",
    );
  }

  function resetGame() {
    setPhase("lobby");
    setCalled([]);
    setMarked([]);
    setClaimed([]);
    setWin(null);
    setFeedback(null);
    setRunning(false);
    setTicket(generateTicket());
    setAnnouncement("Waiting for the game to start.");
  }

  if (phase === "lobby") {
    return <Lobby mode={mode} code={code} ticket={ticket} onStart={startGame} />;
  }

  if (phase === "winner" && win && ticket) {
    return (
      <WinnerScreen
        pattern={win.pattern}
        ticket={ticket}
        called={called}
        name={playerName}
        onContinue={() => {
          setWin(null);
          setPhase("live");
        }}
        onReplay={resetGame}
      />
    );
  }

  return (
    <main className="canvas-ambient">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow text-royal">
              {mode === "ai" ? "AI Game Caller" : mode === "host" ? "Host Console" : "Online Room"} ·
              Room {code}
            </p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              Digital Housie
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setVoice((v) => !v)}
              className={`rounded-full px-4 py-2 text-xs font-bold ring-1 ${
                voice ? "bg-emerald/12 text-emerald ring-emerald/30" : "bg-white text-slate-ink ring-border"
              }`}
            >
              {voice ? "🔊 Voice on" : "🔈 Voice off"}
            </button>
            <button
              onClick={resetGame}
              className="rounded-full bg-white px-4 py-2 text-xs font-bold text-navy ring-1 ring-border"
            >
              End Game
            </button>
          </div>
        </header>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_300px]">
          {/* TICKET */}
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy">Your Ticket</h2>
              <span className="num text-xs font-semibold text-slate-ink">
                {marked.length}/15 marked
              </span>
            </div>
            <div className="mt-4 rounded-2xl border border-border bg-ivory p-2.5">
              <div className="grid grid-cols-9 gap-1.5">
                {ticket?.flatMap((row, r) =>
                  row.map((n, c) => {
                    if (n === null)
                      return <div key={`${r}-${c}`} className="aspect-square rounded-lg bg-secondary/60" />;
                    const isCalled = called.includes(n);
                    const isMarked = marked.includes(n);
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
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-ink">
              <Legend className="bg-white ring-1 ring-border" label="Not called" />
              <Legend className="bg-gold" label="Called" />
              <Legend className="bg-emerald" label="Marked & verified" />
            </div>

            {feedback && (
              <p
                className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                  feedback.ok
                    ? "bg-emerald/10 text-emerald"
                    : "bg-destructive/8 text-destructive"
                }`}
              >
                {feedback.ok ? "✓ " : ""}
                {feedback.text}
              </p>
            )}
          </section>

          {/* CALLER */}
          <section className="surface-navy relative overflow-hidden p-6">
            <div className="board-dots absolute inset-0 opacity-15" />
            <div className="relative flex flex-col items-center">
              <p className="eyebrow text-white/50">Current Number</p>
              <div className="animate-pulse-ring mt-5 grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold">
                <span key={current} className="num animate-pop text-7xl font-bold text-navy">
                  {current ?? "—"}
                </span>
              </div>

              <p className="mt-6 max-w-xs text-center text-sm text-white/75">
                <span className="font-bold text-gold">GameVerse AI:</span> {announcement}
              </p>

              <div className="mt-6 w-full">
                <p className="eyebrow text-white/50">Previously Called</p>
                <p className="num mt-2 text-sm font-semibold text-white/85">
                  {called.slice(-8, -1).reverse().join(" · ") || "—"}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-gold transition-all"
                    style={{ width: `${(called.length / 90) * 100}%` }}
                  />
                </div>
                <p className="num mt-2 text-xs text-white/55">{called.length} of 90 numbers</p>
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

          {/* PROGRESS */}
          <section className="surface-card flex flex-col p-6">
            <h2 className="font-display text-base font-bold text-navy">Game Progress</h2>
            <ul className="mt-4 flex-1 space-y-2">
              {PATTERNS.map((p) => {
                const req = patternNumbers(ticket ?? [[]], p.id);
                const done =
                  p.id === "first-five"
                    ? Math.min(marked.length, 5)
                    : req.filter((n) => marked.includes(n)).length;
                const total = p.id === "first-five" ? 5 : req.length || 1;
                const won = claimed.includes(p.id);
                return (
                  <li
                    key={p.id}
                    className={`rounded-xl border px-4 py-3 ${
                      won ? "border-emerald/40 bg-emerald/8" : "border-border bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy">{p.label}</span>
                      <span className="num text-xs font-bold text-slate-ink">
                        {won ? "✓ Won" : `${done}/${total}`}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className={`h-full rounded-full ${won ? "bg-emerald" : "bg-gold"}`}
                        style={{ width: `${(done / total) * 100}%` }}
                      />
                    </div>
                    {!won && (
                      <button
                        onClick={() => claim(p.id)}
                        className="mt-2.5 text-xs font-bold text-royal hover:underline"
                      >
                        Claim {p.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <button
              onClick={() => {
                const next = PATTERNS.find((p) => !claimed.includes(p.id));
                if (next) claim(next.id);
              }}
              className="mt-5 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5"
            >
              🏆 Claim Prize
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-3.5 w-3.5 rounded ${className}`} /> {label}
    </span>
  );
}

function Lobby({
  mode,
  code,
  ticket,
  onStart,
}: {
  mode: Mode;
  code: string;
  ticket: Ticket | null;
  onStart: () => void;
}) {
  const players = ["You", "Aarav", "Meera", "Ishan", "Riya", "Kabir", "Zoya", "Dev"];
  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 lg:grid-cols-[1.1fr_1fr]">
        <section className="surface-card p-8">
          <p className="eyebrow text-royal">Waiting Lobby</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy">
            {mode === "ai" ? "Solo round with the AI Game Caller" : "Room is filling up"}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-ink">
            {mode === "ai"
              ? "Numbers are drawn from 1–90 with no repeats. Choose calling speed and optional voice announcements once the round begins."
              : "Everyone in this room receives a unique ticket. The round starts when the host is ready."}
          </p>

          <div className="mt-8">
            <p className="eyebrow text-slate-ink">Players in room · {players.length}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {players.map((p) => (
                <span
                  key={p}
                  className={`rounded-full px-3.5 py-2 text-xs font-bold ${
                    p === "You" ? "bg-gold text-navy" : "bg-white text-navy ring-1 ring-border"
                  }`}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 rounded-2xl border border-border bg-ivory p-5">
            <QRCode value={`https://gameverse.app/join?code=${code}`} size={110} />
            <div>
              <p className="eyebrow text-slate-ink">Invite code</p>
              <p className="num text-2xl font-bold tracking-[0.2em] text-navy">{code}</p>
              <p className="mt-1 text-xs text-slate-ink">Scan → Enter name → Receive ticket</p>
            </div>
          </div>

          <button
            onClick={onStart}
            className="mt-8 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5"
          >
            ▶ Start Game
          </button>
        </section>

        <section className="surface-navy p-8">
          <p className="eyebrow text-gold">Your ticket preview</p>
          <div className="mt-5 rounded-2xl bg-white p-3">
            <div className="grid grid-cols-9 gap-1.5">
              {ticket?.flatMap((row, r) =>
                row.map((n, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`num grid aspect-square place-items-center rounded-md text-[11px] font-bold sm:text-sm ${
                      n === null ? "bg-secondary/70" : "bg-ivory text-navy"
                    }`}
                  >
                    {n ?? ""}
                  </div>
                )),
              )}
            </div>
          </div>
          <ul className="mt-6 space-y-2.5 text-sm text-white/70">
            {[
              "3 rows × 9 columns with exactly 15 numbers",
              "Five numbers per row, standard column ranges",
              "Unique to your session — no two players share a ticket",
              "Claims verified against the called-number history",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

function WinnerScreen({
  pattern,
  ticket,
  called,
  name,
  onContinue,
  onReplay,
}: {
  pattern: PatternId;
  ticket: Ticket;
  called: number[];
  name: string;
  onContinue: () => void;
  onReplay: () => void;
}) {
  const label = PATTERNS.find((p) => p.id === pattern)!.label;
  const confetti = Array.from({ length: 26 }, (_, i) => i);

  return (
    <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-navy">
      <div className="pointer-events-none absolute inset-0">
        {confetti.map((i) => (
          <span
            key={i}
            className="absolute top-0 h-2.5 w-1.5 rounded-sm"
            style={{
              left: `${(i * 3.8) % 100}%`,
              backgroundColor: i % 3 === 0 ? "#F6C445" : i % 3 === 1 ? "#FFD84D" : "#246BCE",
              animation: `gv-confetti ${4 + (i % 5)}s linear ${i * 0.22}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-3xl px-5 py-20 text-center">
        <div className="animate-pop mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold text-5xl">
          🏆
        </div>
        <h1 className="mt-8 font-display text-5xl font-bold text-white">Congratulations!</h1>
        <p className="mt-4 text-lg text-gold">You won the {label}.</p>

        <div className="mx-auto mt-10 grid max-w-md grid-cols-2 gap-4">
          {[
            ["Winner", name],
            ["Category", label],
            ["Numbers called", String(called.length)],
            ["Final rank", "#1"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
              <p className="eyebrow text-white/45">{k}</p>
              <p className="num mt-1 text-lg font-bold text-white">{v}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-8 max-w-md rounded-2xl bg-white p-3">
          <div className="grid grid-cols-9 gap-1">
            {ticket.flatMap((row, r) =>
              row.map((n, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`num grid aspect-square place-items-center rounded text-[10px] font-bold sm:text-xs ${
                    n === null
                      ? "bg-secondary/70"
                      : called.includes(n)
                        ? "bg-gold text-navy"
                        : "bg-ivory text-navy"
                  }`}
                >
                  {n ?? ""}
                </div>
              )),
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button
            onClick={onContinue}
            className="rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-navy"
          >
            Continue Playing
          </button>
          <button
            onClick={onReplay}
            className="rounded-full bg-white/10 px-7 py-3.5 text-sm font-bold text-white ring-1 ring-white/15"
          >
            New Round
          </button>
        </div>
      </div>
    </main>
  );
}
