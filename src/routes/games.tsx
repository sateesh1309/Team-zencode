import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-chrome";
import { QRCode } from "@/components/qr-code";
import { QrScanner } from "@/components/qr-scanner";
import { makeGameCode } from "@/lib/housie";
import { supabase } from "@/integrations/supabase/client";
import {
  createRoom,
  fetchPlayers,
  fetchRoom,
  friendlyError,
  getPlayerId,
  getPlayerName,
  joinRoom,
  joinUrl,
  roomCodeFromQr,
  sanitizeRoomCode,
  setPlayerName,
  startRoom,
  type RoomPlayer,
} from "@/lib/room";

export const Route = createFileRoute("/games")({
  head: () => ({
    meta: [
      { title: "Game Modes & Arenas — GameVerse" },
      {
        name: "description",
        content:
          "Create a private room, join a public match, or play solo with the GameVerse AI game caller across Housie, quizzes, Sudoku and riddles.",
      },
      { property: "og:title", content: "Game Modes & Arenas — GameVerse" },
      {
        property: "og:description",
        content: "Play with friends, play online, or play with AI across four GameVerse arenas.",
      },
    ],
  }),
  component: GamesPage,
});

const GAMES = [
  { id: "housie", label: "Digital Housie", to: "/housie" as const, blurb: "90 numbers, six prizes" },
  { id: "versus", label: "Human vs AI Tambola", to: "/versus" as const, blurb: "Duel a fair AI opponent" },
  { id: "quiz", label: "Reasoning Quiz", to: "/quiz" as const, blurb: "30 questions, three sets" },
  { id: "sudoku", label: "Sudoku", to: "/sudoku" as const, blurb: "9×9, three difficulties" },
  { id: "riddles", label: "Riddles", to: "/riddles" as const, blurb: "Conversational challenge" },
];


const PUBLIC_ROOMS = [
  { name: "Evening Housie", game: "Housie", players: 42, cap: 60, status: "Starting soon", to: "/housie" as const },
  { name: "Campus Reasoning Cup", game: "Quiz", players: 18, cap: 30, status: "Open", to: "/quiz" as const },
  { name: "Sudoku Sprint", game: "Sudoku", players: 9, cap: 16, status: "Open", to: "/sudoku" as const },
  { name: "Riddle Night", game: "Riddles", players: 24, cap: 40, status: "Open", to: "/riddles" as const },
];

function GamesPage() {
  const [tab, setTab] = useState<"friends" | "online" | "ai">("friends");

  return (
    <main className="canvas-ambient">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <p className="eyebrow text-royal">Game Selection</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold text-navy sm:text-5xl">
          Pick a mode, then pick your arena.
        </h1>

        <div
          id="modes"
          className="mt-9 inline-flex flex-wrap gap-1 rounded-full border border-border bg-white p-1.5 shadow-soft"
        >
          {(
            [
              ["friends", "Play With Friends"],
              ["online", "Play Online"],
              ["ai", "Play With AI"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                tab === id ? "bg-gold text-navy shadow-gold" : "text-slate-ink hover:bg-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {tab === "friends" && <FriendsPanel />}
          {tab === "online" && <OnlinePanel />}
          {tab === "ai" && <AIPanel />}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}

function FriendsPanel() {
  const navigate = useNavigate();
  const [game, setGame] = useState("housie");
  const [room, setRoom] = useState<{ id: string; code: string; name: string } | null>(null);
  const [name, setName] = useState("Evening Fest Round");
  const [hostName, setHostName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [copied, setCopied] = useState("");
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [starting, setStarting] = useState(false);

  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinStatus, setJoinStatus] = useState("");
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    setHostName(getPlayerName() || "Host");
  }, []);

  // Live lobby: the room-created card IS the waiting lobby. Realtime keeps the
  // player list in sync, polling is a safety net if the socket drops.
  useEffect(() => {
    if (!room) return;
    let active = true;
    const load = () => {
      fetchPlayers(room.id)
        .then((rows) => {
          if (active) setPlayers(rows);
        })
        .catch(() => undefined);
    };
    load();
    const channel = supabase
      .channel(`lobby-${room.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
        load,
      )
      .subscribe();
    const timer = setInterval(load, 4000);
    return () => {
      active = false;
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [room?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function create() {
    if (creating || room) return;
    setCreating(true);
    setCreateError("");
    try {
      setPlayerName(hostName);
      const code = await createRoom({ hostName: hostName || "Host", roomName: name, game });
      const created = await fetchRoom(code);
      if (!created) throw new Error("room_not_found");
      // Fresh room: no called numbers, no prior players, status lobby.
      setPlayers([]);
      setRoom({ id: created.id, code: created.code, name: created.name });
    } catch (err) {
      setCreateError(friendlyError(err));
    } finally {
      setCreating(false);
    }
  }

  async function startGame() {
    if (!room || starting || players.length < 2) return;
    setStarting(true);
    setCreateError("");
    try {
      await startRoom(room.code);
      navigate({ to: "/room/$code", params: { code: room.code } });
    } catch (err) {
      setCreateError(friendlyError(err));
      setStarting(false);
    }
  }

  async function doJoin(rawCode: string) {
    if (joining) return;
    const clean = sanitizeRoomCode(rawCode);
    if (!clean) {
      setJoinError("Room not found. Please check the code and try again.");
      return;
    }
    setJoinError("");
    setJoining(true);
    setJoinStatus("Connecting to room…");
    try {
      const playerName = getPlayerName() || "Player";
      setPlayerName(playerName);
      await joinRoom(clean, playerName);
      navigate({ to: "/room/$code", params: { code: clean } });
    } catch (err) {
      setJoinError(friendlyError(err));
      setJoinStatus("");
      setJoining(false);
    }
  }

  function onScan(raw: string) {
    setScanning(false);
    const scanned = roomCodeFromQr(raw);
    if (!scanned) {
      setJoinError("This QR code is not a valid Digital Housie room.");
      return;
    }
    setJoinCode(scanned);
    setJoinStatus("Room detected. Joining…");
    void doJoin(scanned);
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  }

  async function share() {
    if (!room) return;
    const url = joinUrl(room.code);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Join my Housie room", text: `Room code ${room.code}`, url });
        return;
      } catch {
        /* user dismissed the share sheet */
      }
    }
    void copy(url, "link");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <QrScanner open={scanning} onClose={() => setScanning(false)} onResult={onScan} />
      <section className="surface-card p-7">
        <h2 className="font-display text-xl font-bold text-navy">Create a private room</h2>
        <p className="mt-2 text-sm text-slate-ink">
          You stay in control as the room creator — start, pause and verify from the live console.
        </p>

        <label className="mt-6 block text-sm font-semibold text-navy">
          Room name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-navy outline-none focus:ring-2 focus:ring-gold"
          />
        </label>

        <label className="mt-4 block text-sm font-semibold text-navy">
          Your name (host)
          <input
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            maxLength={30}
            className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-navy outline-none focus:ring-2 focus:ring-gold"
          />
        </label>

        <p className="mt-5 text-sm font-semibold text-navy">Select a game</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {GAMES.map((g) => (
            <button
              key={g.id}
              onClick={() => setGame(g.id)}
              className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                game === g.id
                  ? "border-gold bg-gold-soft"
                  : "border-border bg-white hover:bg-secondary"
              }`}
            >
              <span className="block text-sm font-bold text-navy">{g.label}</span>
              <span className="block text-xs text-slate-ink">{g.blurb}</span>
            </button>
          ))}
        </div>

        {createError && (
          <p className="mt-5 rounded-xl bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
            {createError}
          </p>
        )}

        <button
          onClick={create}
          disabled={creating || !!room}
          className="mt-7 w-full rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {creating ? "Creating room…" : room ? `Room ${room.code} created` : "Create a Room"}
        </button>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="eyebrow text-slate-ink">or join a friend</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="H7K9P2"
            maxLength={8}
            className="num w-full rounded-xl border border-border bg-white px-4 py-3 text-base font-bold tracking-[0.25em] text-navy uppercase outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            onClick={() => void doJoin(joinCode)}
            disabled={joining}
            className="shrink-0 rounded-full bg-navy px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {joining ? "Connecting…" : "Join Room"}
          </button>
        </div>
        <button
          onClick={() => {
            setJoinError("");
            setScanning(true);
          }}
          disabled={joining}
          className="mt-3 w-full rounded-full bg-white px-6 py-3 text-sm font-bold text-navy ring-1 ring-border disabled:opacity-60"
        >
          📷 Scan QR Code
        </button>
        {joinError && (
          <p className="mt-3 rounded-xl bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
            {joinError}
          </p>
        )}
        {!joinError && joinStatus && (
          <p className="mt-3 rounded-xl bg-emerald/10 px-4 py-3 text-sm font-semibold text-emerald">
            {joinStatus}
          </p>
        )}
      </section>

      <section className="surface-navy p-7">
        {room ? (
          <div>
            <p className="eyebrow text-gold">Room created</p>
            <h2 className="mt-2 font-display text-xl font-bold text-white">{room.name}</h2>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <div className="rounded-2xl bg-white p-3">
                <QRCode value={joinUrl(room.code)} size={150} />
                <p className="mt-2 max-w-[150px] text-center text-[11px] font-semibold text-navy">
                  Scan this QR code to join the room
                </p>
              </div>
              <div>
                <p className="eyebrow text-white/50">Room Code</p>
                <p className="num text-3xl font-bold tracking-[0.2em] text-gold">{room.code}</p>
                <p className="mt-3 text-xs break-all text-white/60">{joinUrl(room.code)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => void copy(room.code, "code")}
                    className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
                  >
                    {copied === "code" ? "Copied!" : "Copy Code"}
                  </button>
                  <button
                    onClick={share}
                    className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
                  >
                    {copied === "link" ? "Link copied!" : "Share Room"}
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-7 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="eyebrow text-white/50">Players ({players.length})</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {players.length === 0 ? (
                  <span className="text-sm text-white/60">Setting up your seat…</span>
                ) : (
                  players.map((p) => (
                    <span
                      key={p.id}
                      className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-bold text-white ring-1 ring-white/15"
                    >
                      ✓ {p.name}
                      {p.is_host ? " · Host" : ""}
                      {p.player_id === getPlayerId() ? " (you)" : ""}
                    </span>
                  ))
                )}
              </div>
              <p className="mt-3 text-xs text-white/60">
                {players.length < 2
                  ? "Waiting for at least one friend to join…"
                  : "Friend joined successfully — you can start the game."}
              </p>
            </div>
            <button
              onClick={() => void startGame()}
              disabled={starting || players.length < 2}
              className="mt-6 w-full rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy disabled:opacity-50"
            >
              {starting ? "Starting game…" : "▶ Start Game"}
            </button>
          </div>
        ) : (
          <div className="flex h-full min-h-[280px] flex-col justify-center">
            <p className="eyebrow text-gold">Room preview</p>
            <p className="mt-3 max-w-sm font-display text-2xl leading-snug font-bold text-white">
              Your room code, QR and shareable link appear here the moment you create the room.
            </p>
            <p className="mt-4 text-sm text-white/60">
              Participants join without registering — scan, enter a name, receive a ticket.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function OnlinePanel() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <section className="surface-card p-7">
        <h2 className="font-display text-xl font-bold text-navy">Public lobby</h2>
        <p className="mt-2 text-sm text-slate-ink">
          Open rooms accepting players right now. Scores and rankings update live for everyone.
        </p>
        <div className="mt-6 space-y-3">
          {PUBLIC_ROOMS.map((r) => (
            <div
              key={r.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-white p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-navy">{r.name}</p>
                <p className="mt-1 text-xs text-slate-ink">
                  {r.game} · {r.players}/{r.cap} players
                </p>
                <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${(r.players / r.cap) * 100}%` }}
                  />
                </div>
              </div>
              <Link
                to={r.to}
                className="shrink-0 rounded-full bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-soft"
              >
                Join
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-card p-7">
        <h2 className="font-display text-xl font-bold text-navy">Have a code?</h2>
        <p className="mt-2 text-sm text-slate-ink">
          Enter a game code or scan a QR from the organizer's screen.
        </p>
        <Link
          to="/join"
          className="mt-6 inline-flex rounded-full bg-gold px-6 py-3 text-sm font-bold text-navy shadow-gold"
        >
          Find a Game
        </Link>
        <div className="mt-8 rounded-2xl border border-border bg-ivory p-5">
          <p className="eyebrow text-slate-ink">Live sync covers</p>
          <ul className="mt-3 grid gap-2 text-sm text-slate-ink">
            {[
              "Player joining & leaving",
              "Called Housie numbers",
              "Quiz timers & scores",
              "Rankings and winner announcements",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function AIPanel() {
  const items = [
    { to: "/versus" as const, title: "Human vs AI Tambola", body: "You and the AI each get a ticket, the same numbers and the same rules. First Full House wins." },
    { to: "/quiz" as const, title: "Explained Quizzes", body: "Every answer comes with a short, clear reason." },
    { to: "/sudoku" as const, title: "Sudoku Hints", body: "One logical step explained at a time — never the whole solution." },
    { to: "/riddles" as const, title: "Riddle Companion", body: "Encourages, hints, understands close answers and explains." },
  ];


  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {items.map((i) => (
        <Link key={i.to + i.title} to={i.to} className="surface-navy p-7 transition-transform hover:-translate-y-1">
          <p className="eyebrow text-gold">Solo · AI assisted</p>
          <h3 className="mt-2 font-display text-xl font-bold text-white">{i.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/70">{i.body}</p>
          <span className="mt-5 inline-block text-sm font-bold text-gold">Play With AI →</span>
        </Link>
      ))}
    </div>
  );
}
