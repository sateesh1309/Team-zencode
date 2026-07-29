import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { QRCode } from "@/components/qr-code";
import {
  PATTERNS,
  type PatternId,
  validateClaim,
  type Ticket,
} from "@/lib/housie";
import {
  callNextNumber,
  fetchPlayers,
  fetchRoom,
  friendlyError,
  getPlayerId,
  getPlayerName,
  joinRoom,
  joinUrl,
  sanitizeRoomCode,
  startRoom,
  ticketFromRow,
  type Room,
  type RoomPlayer,
} from "@/lib/room";

export const Route = createFileRoute("/room/$code")({
  head: () => ({
    meta: [
      { title: "Private Housie Room — GameVerse" },
      {
        name: "description",
        content:
          "Live private Housie room: shared number calling, a real-time player lobby and verified prize claims across every connected device.",
      },
      { property: "og:title", content: "Private Housie Room — GameVerse" },
      {
        property: "og:description",
        content: "Play Digital Housie with friends in a synced private room.",
      },
    ],
  }),
  component: RoomPage,
});

function RoomPage() {
  const { code: rawCode } = Route.useParams();
  const navigate = useNavigate();
  const code = sanitizeRoomCode(rawCode);

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [marked, setMarked] = useState<number[]>([]);
  const [claimed, setClaimed] = useState<PatternId[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const playerId = typeof window === "undefined" ? "" : getPlayerId();

  const refresh = useCallback(async () => {
    if (!code) return;
    const found = await fetchRoom(code);
    if (!found) {
      setError("Room not found. Please check the code and try again.");
      setLoading(false);
      return;
    }
    setRoom(found);
    setPlayers(await fetchPlayers(found.id));
    setLoading(false);
  }, [code]);

  useEffect(() => {
    if (!code) {
      setError("Room not found. Please check the code and try again.");
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        // Make sure this device has a seat (covers refresh + direct link).
        await joinRoom(code, getPlayerName() || "Player");
        if (active) await refresh();
      } catch (err) {
        if (active) {
          setError(friendlyError(err));
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [code, refresh]);

  useEffect(() => {
    if (!room) return;
    const channel = supabase
      .channel(`room-${room.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms", filter: `id=eq.${room.id}` },
        (payload) => setRoom(payload.new as Room),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
        () => {
          fetchPlayers(room.id).then(setPlayers).catch(() => undefined);
        },
      )
      .subscribe();
    // Safety net if the realtime socket drops: keep shared state converging.
    const timer = setInterval(() => {
      void refresh();
    }, 4000);
    return () => {
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [room?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const me = players.find((p) => p.player_id === playerId);
  const isHost = !!room && room.host_id === playerId;
  const ticket: Ticket | null = ticketFromRow(me?.ticket);
  const called = room?.called ?? [];
  const current = called[called.length - 1];

  async function guarded(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      await refresh();
    } catch (err) {
      setFeedback({ ok: false, text: friendlyError(err) });
    } finally {
      setBusy(false);
    }
  }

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
    if (result.valid) setClaimed((p) => [...p, pattern]);
  }

  if (loading) {
    return <Centered title="Connecting to room…" body="Syncing with the host." />;
  }

  if (error || !room || !code) {
    return (
      <Centered title="Room unavailable" body={error ?? "This room is no longer available."}>
        <button
          onClick={() => navigate({ to: "/join" })}
          className="mt-6 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy shadow-gold"
        >
          Back to joining
        </button>
      </Centered>
    );
  }

  if (room.status === "lobby") {
    return (
      <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 lg:grid-cols-[1.1fr_1fr]">
          <section className="surface-card p-8">
            <p className="eyebrow text-royal">Waiting Lobby</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy">{room.name}</h1>
            <p className="mt-2 text-sm text-slate-ink">
              Room code <span className="num font-bold tracking-[0.2em] text-navy">{room.code}</span>
            </p>

            <div className="mt-8">
              <p className="eyebrow text-slate-ink">Players ({players.length})</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {players.map((p) => (
                  <span
                    key={p.id}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold ${
                      p.player_id === playerId
                        ? "bg-gold text-navy"
                        : "bg-white text-navy ring-1 ring-border"
                    }`}
                  >
                    ✓ {p.name}
                    {p.is_host ? " · Host" : ""}
                    {p.player_id === playerId ? " (you)" : ""}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 rounded-2xl border border-border bg-ivory p-5">
              <QRCode value={joinUrl(room.code)} size={130} />
              <div>
                <p className="eyebrow text-slate-ink">Invite code</p>
                <p className="num text-2xl font-bold tracking-[0.2em] text-navy">{room.code}</p>
                <p className="mt-1 text-xs text-slate-ink">Scan this QR code to join the room</p>
              </div>
            </div>

            {feedback && (
              <p className="mt-5 rounded-xl bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
                {feedback.text}
              </p>
            )}

            {isHost ? (
              <button
                disabled={busy}
                onClick={() => guarded(() => startRoom(room.code))}
                className="mt-8 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? "Starting…" : "▶ Start Game"}
              </button>
            ) : (
              <p className="mt-8 w-full rounded-full bg-secondary px-6 py-4 text-center text-sm font-bold text-slate-ink">
                Waiting for host to start…
              </p>
            )}
          </section>

          <section className="surface-navy p-8">
            <p className="eyebrow text-gold">Your ticket preview</p>
            <TicketGrid ticket={ticket} />
            <p className="mt-6 text-sm text-white/70">
              Everyone in this room receives a unique ticket. Numbers are called once by the host and
              synced to every device.
            </p>
            <Link to="/games" className="mt-6 inline-block text-sm font-bold text-gold">
              ← Back to games
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="canvas-ambient">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">Private Room · {room.code}</p>
            <h1 className="truncate font-display text-2xl font-bold text-navy sm:text-3xl">
              {room.name}
            </h1>
          </div>
          <p className="rounded-full bg-white px-4 py-2 text-xs font-bold text-navy ring-1 ring-border">
            {players.length} players synced
          </p>
        </header>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_300px]">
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
                      return (
                        <div key={`${r}-${c}`} className="aspect-square rounded-lg bg-secondary/60" />
                      );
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
            {feedback && (
              <p
                className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                  feedback.ok ? "bg-emerald/10 text-emerald" : "bg-destructive/8 text-destructive"
                }`}
              >
                {feedback.ok ? "✓ " : ""}
                {feedback.text}
              </p>
            )}
          </section>

          <section className="surface-navy relative overflow-hidden p-6">
            <div className="board-dots absolute inset-0 opacity-15" />
            <div className="relative flex flex-col items-center">
              <p className="eyebrow text-white/50">Current Number</p>
              <div className="animate-pulse-ring mt-5 grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold">
                <span key={current} className="num animate-pop text-7xl font-bold text-navy">
                  {current ?? "—"}
                </span>
              </div>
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

              <div className="mt-6 w-full">
                {isHost ? (
                  <button
                    disabled={busy}
                    onClick={() => guarded(() => callNextNumber(room.code))}
                    className="w-full rounded-full bg-gold px-4 py-3 text-sm font-bold text-navy disabled:opacity-60"
                  >
                    {busy ? "Calling…" : "🔢 Call Next"}
                  </button>
                ) : (
                  <p className="rounded-full bg-white/10 px-4 py-3 text-center text-sm font-bold text-white/80">
                    Host is calling the numbers
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="surface-card flex flex-col p-6">
            <h2 className="font-display text-base font-bold text-navy">Players</h2>
            <ul className="mt-3 space-y-2">
              {players.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-bold text-navy"
                >
                  <span className="truncate">{p.name}</span>
                  {p.is_host && <span className="text-xs text-royal">Host</span>}
                </li>
              ))}
            </ul>

            <h2 className="mt-6 font-display text-base font-bold text-navy">Claim a prize</h2>
            <ul className="mt-3 flex-1 space-y-2">
              {PATTERNS.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => claim(p.id)}
                    disabled={claimed.includes(p.id)}
                    className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-left text-sm font-bold text-navy disabled:opacity-50"
                  >
                    {claimed.includes(p.id) ? `✓ ${p.label}` : `Claim ${p.label}`}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}

function TicketGrid({ ticket }: { ticket: Ticket | null }) {
  return (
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
  );
}

function Centered({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="canvas-ambient grid min-h-[calc(100vh-4rem)] place-items-center px-5">
      <div className="surface-card max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-navy">{title}</h1>
        <p className="mt-3 text-sm text-slate-ink">{body}</p>
        {children}
      </div>
    </main>
  );
}
