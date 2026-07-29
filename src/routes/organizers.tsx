import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteFooter } from "@/components/site-chrome";
import { QRCode } from "@/components/qr-code";
import { makeGameCode } from "@/lib/housie";
import { QUIZ_SETS } from "@/lib/quiz-data";

export const Route = createFileRoute("/organizers")({
  head: () => ({
    meta: [
      { title: "Organizer Dashboard — Run Live Event Games | GameVerse" },
      {
        name: "description",
        content:
          "Create events, generate QR codes, control live Housie calling and quiz sets, verify winners and review results — with a human organizer always in charge.",
      },
      { property: "og:title", content: "Organizer Dashboard — GameVerse" },
      {
        property: "og:description",
        content: "Create events, control live rounds and verify winners from one console.",
      },
    ],
  }),
  component: OrganizerPage,
});

const SECTIONS = [
  "Overview",
  "Create Event",
  "Game Rooms",
  "Participants",
  "Housie Control",
  "Quiz Control",
  "Results",
  "Analytics",
  "Settings",
] as const;

function OrganizerPage() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Overview");

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">Organizer Console · Human controlled</p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              Annual Fest — Evening Round
            </h1>
          </div>
          <Link
            to="/housie"
            className="shrink-0 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-navy shadow-gold"
          >
            Open live game
          </Link>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="surface-card h-fit p-3">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {SECTIONS.map((s) => (
                <li key={s} className="shrink-0 lg:shrink">
                  <button
                    onClick={() => setSection(s)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold whitespace-nowrap ${
                      section === s ? "bg-navy text-white" : "text-slate-ink hover:bg-secondary"
                    }`}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            {section === "Overview" && <Overview />}
            {section === "Create Event" && <CreateEvent />}
            {section === "Housie Control" && <HousieControl />}
            {section === "Quiz Control" && <QuizControl />}
            {section === "Participants" && <Participants />}
            {section === "Game Rooms" && <GameRooms />}
            {section === "Results" && <Results />}
            {section === "Analytics" && <Analytics />}
            {section === "Settings" && <Settings />}
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-7">
      <h2 className="font-display text-xl font-bold text-navy">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Overview() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Live rooms", "3"],
          ["Participants", "128"],
          ["Prizes verified", "7"],
          ["Avg. join time", "8s"],
        ].map(([k, v], i) => (
          <div key={k} className={`p-5 ${i === 0 ? "surface-navy" : "surface-card"}`}>
            <p className={`eyebrow ${i === 0 ? "text-white/50" : "text-slate-ink"}`}>{k}</p>
            <p className={`num mt-1.5 text-3xl font-bold ${i === 0 ? "text-gold" : "text-navy"}`}>{v}</p>
          </div>
        ))}
      </div>
      <Panel title="Today's schedule">
        <ul className="divide-y divide-border">
          {[
            ["18:00", "Housie — Round 1", "Completed"],
            ["18:45", "Reasoning Quiz — Set 1", "Live"],
            ["19:30", "Sudoku Sprint", "Scheduled"],
          ].map(([time, name, status]) => (
            <li key={name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3.5">
              <span className="num text-sm font-bold text-slate-ink">{time}</span>
              <span className="truncate text-sm font-bold text-navy">{name}</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  status === "Live"
                    ? "bg-emerald/12 text-emerald"
                    : status === "Completed"
                      ? "bg-secondary text-slate-ink"
                      : "bg-royal/10 text-royal"
                }`}
              >
                {status}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function CreateEvent() {
  const [code, setCode] = useState<string | null>(null);
  const [name, setName] = useState("Annual Fest — Evening Round");
  const [visibility, setVisibility] = useState<"public" | "private">("private");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Create Event">
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-navy">
            Event name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy outline-none focus:ring-2 focus:ring-gold"
            />
          </label>
          <label className="block text-sm font-semibold text-navy">
            Description
            <textarea
              rows={3}
              defaultValue="Six prize patterns, verified claims, live rankings."
              className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy outline-none focus:ring-2 focus:ring-gold"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(["private", "public"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVisibility(v)}
                className={`rounded-xl px-4 py-3 text-sm font-bold capitalize ${
                  visibility === v ? "bg-gold text-navy" : "bg-white text-slate-ink ring-1 ring-border"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCode(makeGameCode())}
            className="w-full rounded-full bg-navy px-6 py-3.5 text-sm font-bold text-white"
          >
            Generate room, code & QR
          </button>
        </div>
      </Panel>

      <section className="surface-navy p-7">
        <p className="eyebrow text-gold">Share with participants</p>
        {code ? (
          <div className="mt-5 flex flex-wrap items-center gap-6">
            <div className="rounded-2xl bg-white p-3">
              <QRCode value={`https://gameverse.app/join?code=${code}`} size={140} />
            </div>
            <div>
              <p className="num text-3xl font-bold tracking-[0.2em] text-gold">{code}</p>
              <p className="mt-2 text-xs break-all text-white/60">gameverse.app/join?code={code}</p>
            </div>
          </div>
        ) : (
          <p className="mt-4 max-w-sm text-sm text-white/65">
            Generate the room to produce a secure game ID, short code, local QR and shareable link.
          </p>
        )}
      </section>
    </div>
  );
}

function HousieControl() {
  const [called, setCalled] = useState<number[]>([12, 31, 68, 5, 84, 47]);
  const [paused, setPaused] = useState(true);
  const [log, setLog] = useState("Round paused at 6 numbers.");

  function call() {
    const pool = Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !called.includes(n));
    if (!pool.length) return setLog("All 90 numbers have been called.");
    const n = pool[Math.floor(Math.random() * pool.length)];
    setCalled((c) => [...c, n]);
    setLog(`Number ${n} broadcast to every connected device.`);
  }

  return (
    <div className="space-y-6">
      <Panel title="Live Housie Control">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ["▶ Start Game", () => { setPaused(false); setLog("Round started."); }],
            [paused ? "▶ Resume" : "⏸ Pause", () => { setPaused((p) => !p); setLog(paused ? "Resumed." : "Paused."); }],
            ["🔢 Call Next Number", call],
            ["⏭ Skip", () => setLog("Skipped the current announcement.")],
            ["🏆 Verify Winner", () => setLog("Claim checked against ticket and call history: verified.")],
            ["⏹ End Game", () => { setCalled([]); setPaused(true); setLog("Round ended and results saved."); }],
          ].map(([label, fn]) => (
            <button
              key={label as string}
              onClick={fn as () => void}
              className="rounded-2xl bg-navy px-4 py-5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
            >
              {label as string}
            </button>
          ))}
        </div>
        <p className="mt-5 rounded-xl bg-gold-soft px-4 py-3 text-sm font-semibold text-navy">{log}</p>
        <div className="mt-5">
          <p className="eyebrow text-slate-ink">Called numbers · {called.length} of 90</p>
          <p className="num mt-2 text-sm font-semibold text-navy">{called.join(" · ") || "—"}</p>
        </div>
      </Panel>
    </div>
  );
}

function QuizControl() {
  return (
    <Panel title="Quiz Control">
      <p className="text-sm text-slate-ink">
        Review and approve every question before publishing. AI may draft questions; the organizer
        always approves them.
      </p>
      <div className="mt-5 space-y-4">
        {QUIZ_SETS.map((s) => (
          <div key={s.id} className="rounded-2xl border border-border bg-white p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-navy">
                  Set {s.id} · {s.name}
                </p>
                <p className="text-xs text-slate-ink">
                  {s.questions.length} questions · {s.difficulty} · 30s per question
                </p>
              </div>
              <button className="shrink-0 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-navy">
                Start Set {s.id}
              </button>
            </div>
            <ul className="mt-4 space-y-1.5">
              {s.questions.slice(0, 3).map((q) => (
                <li key={q.id} className="truncate text-xs text-slate-ink">
                  {q.id}. {q.text}
                </li>
              ))}
              <li className="text-xs font-semibold text-royal">+ {s.questions.length - 3} more</li>
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Participants() {
  const rows = [
    ["Aarav", "Block A", "Connected", "268"],
    ["Meera", "Block C", "Connected", "241"],
    ["Ishan", "—", "Connected", "233"],
    ["Riya", "Block B", "Reconnecting", "205"],
  ];
  return (
    <Panel title="Participants">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-slate-ink">
              {["Player", "Team", "Status", "Score"].map((h) => (
                <th key={h} className="pb-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r[0]}>
                <td className="py-3 font-bold text-navy">{r[0]}</td>
                <td className="py-3 text-slate-ink">{r[1]}</td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      r[2] === "Connected" ? "bg-emerald/12 text-emerald" : "bg-gold-soft text-navy"
                    }`}
                  >
                    {r[2]}
                  </span>
                </td>
                <td className="num py-3 font-bold text-navy">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function GameRooms() {
  return (
    <Panel title="Game Rooms">
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["Housie · 4F9K2A", "Live", "42 players"],
          ["Quiz · P7T2LM", "Set 1 running", "30 players"],
          ["Sudoku · X4B9QD", "Open", "9 players"],
          ["Riddles · K2M8VC", "Scheduled", "0 players"],
        ].map(([name, status, players]) => (
          <div key={name} className="rounded-2xl border border-border bg-white p-5">
            <p className="font-display text-base font-bold text-navy">{name}</p>
            <p className="mt-1 text-xs text-slate-ink">{players}</p>
            <span className="mt-3 inline-block rounded-full bg-royal/10 px-3 py-1 text-xs font-bold text-royal">
              {status}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Results() {
  return (
    <Panel title="Verified Results">
      <ul className="divide-y divide-border">
        {[
          ["First Five", "Meera", "18:04"],
          ["Top Line", "Aarav", "18:11"],
          ["Four Corners", "Ishan", "18:19"],
          ["Full House", "Aarav", "18:32"],
        ].map(([prize, who, at]) => (
          <li key={prize} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-3.5">
            <span className="truncate text-sm font-bold text-navy">{prize}</span>
            <span className="text-sm text-slate-ink">{who}</span>
            <span className="num text-xs text-slate-ink">{at}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Analytics() {
  const bars = [
    ["Housie", 82],
    ["Quiz", 64],
    ["Sudoku", 38],
    ["Riddles", 45],
  ] as const;
  return (
    <Panel title="Engagement by arena">
      <div className="space-y-4">
        {bars.map(([label, v]) => (
          <div key={label}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-navy">{label}</span>
              <span className="num text-slate-ink">{v}%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-gold" style={{ width: `${v}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Settings() {
  return (
    <Panel title="Event Settings">
      <ul className="space-y-3">
        {[
          ["Allow guest joining", "On — participants join with a name only"],
          ["Voice announcements", "Optional per player"],
          ["Duplicate prize claims", "Blocked"],
          ["Claim verification", "Server-side, against called history"],
        ].map(([k, v]) => (
          <li key={k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-white px-5 py-4">
            <span className="text-sm font-bold text-navy">{k}</span>
            <span className="text-xs text-slate-ink">{v}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
