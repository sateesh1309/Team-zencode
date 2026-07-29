import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { QRCode } from "@/components/qr-code";
import { QrScanner } from "@/components/qr-scanner";
import {
  friendlyError,
  joinRoom,
  joinUrl,
  roomCodeFromQr,
  sanitizeRoomCode,
  setPlayerName,
  getPlayerName,
} from "@/lib/room";

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>): { room?: string } => {
    const raw = typeof search.room === "string" ? search.room : typeof search.code === "string" ? search.code : null;
    const code = sanitizeRoomCode(raw);
    return code ? { room: code } : {};
  },
  head: () => ({
    meta: [
      { title: "Join a Game — GameVerse" },
      {
        name: "description",
        content:
          "Scan the room QR or enter a game code, add your name, and receive a unique digital Housie ticket instantly. No account required.",
      },
      { property: "og:title", content: "Join a Game — GameVerse" },
      {
        property: "og:description",
        content: "Scan, enter your name, receive your ticket and play.",
      },
    ],
  }),
  component: JoinPage,
});

function JoinPage() {
  const { room } = Route.useSearch();
  const navigate = useNavigate();
  const [code, setCode] = useState(room ?? "");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [joining, setJoining] = useState(false);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    setName(getPlayerName());
  }, []);

  useEffect(() => {
    if (room) setCode(room);
  }, [room]);

  async function doJoin(rawCode: string) {
    if (joining) return;
    const clean = sanitizeRoomCode(rawCode);
    if (!clean) {
      setError("Room not found. Please check the code and try again.");
      return;
    }
    if (!name.trim()) {
      setError("Add the name other players will see.");
      return;
    }
    setError("");
    setJoining(true);
    setStatus("Connecting to room…");
    try {
      setPlayerName(name);
      await joinRoom(clean, name.trim());
      navigate({ to: "/room/$code", params: { code: clean } });
    } catch (err) {
      setError(friendlyError(err));
      setStatus("");
      setJoining(false);
    }
  }

  function onScan(raw: string) {
    setScanning(false);
    const scanned = roomCodeFromQr(raw);
    if (!scanned) {
      setError("This QR code is not a valid Digital Housie room.");
      return;
    }
    setCode(scanned);
    setStatus("Room detected. Joining…");
    void doJoin(scanned);
  }

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <QrScanner open={scanning} onClose={() => setScanning(false)} onResult={onScan} />
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[1fr_1fr] lg:py-16">
        <section className="surface-navy relative flex flex-col items-center justify-center overflow-hidden p-8 text-center">
          <div className="board-dots absolute inset-0 opacity-15" />
          <div className="relative">
            <p className="eyebrow text-gold">Scan to join</p>
            <div className="mx-auto mt-6 w-fit rounded-3xl bg-white p-4 shadow-lift">
              <div className="relative">
                <QRCode value={joinUrl(code || "H7K9P2")} size={210} />
                <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-gold/70" />
              </div>
            </div>
            <p className="mt-6 max-w-xs text-sm text-white/65">
              Point your camera at the organizer's screen or printed card. The link opens this exact
              game session.
            </p>
          </div>
        </section>

        <section className="surface-card p-8">
          <h1 className="font-display text-3xl font-bold text-navy">Join Friend's Room</h1>
          <p className="mt-2 text-sm text-slate-ink">
            Participants don't need an account. Your ticket is tied to this session only.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void doJoin(code);
            }}
            className="mt-8 space-y-5"
          >
            <Field label="Enter Room Code">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="H7K9P2"
                maxLength={8}
                className="num w-full rounded-xl border border-border bg-white px-4 py-3.5 text-lg font-bold tracking-[0.3em] text-navy uppercase outline-none focus:ring-2 focus:ring-gold"
              />
            </Field>
            <Field label="Enter Your Name">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Meera S."
                maxLength={30}
                className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm font-medium text-navy outline-none focus:ring-2 focus:ring-gold"
              />
            </Field>

            {error && (
              <p className="rounded-xl bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
                {error}
              </p>
            )}
            {!error && status && (
              <p className="rounded-xl bg-emerald/10 px-4 py-3 text-sm font-semibold text-emerald">
                {status}
              </p>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {joining ? "Connecting…" : "Join Room"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="eyebrow text-slate-ink">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            disabled={joining}
            onClick={() => {
              setError("");
              setScanning(true);
            }}
            className="w-full rounded-full bg-navy px-6 py-4 text-sm font-bold text-white disabled:opacity-60"
          >
            📷 Scan QR Code
          </button>
        </section>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-navy">{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}
