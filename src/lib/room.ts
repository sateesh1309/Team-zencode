import { supabase } from "@/integrations/supabase/client";
import { generateTicket, type Ticket } from "@/lib/housie";

export type Room = {
  id: string;
  code: string;
  name: string;
  game: string;
  host_id: string;
  status: string;
  called: number[];
};

export type RoomPlayer = {
  id: string;
  room_id: string;
  player_id: string;
  name: string;
  is_host: boolean;
  ticket: unknown;
  joined_at: string;
};

const PLAYER_KEY = "gameverse.player-id";
const NAME_KEY = "gameverse.player-name";

/** Stable per-device identity so a refresh rejoins the same seat. */
export function getPlayerId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(PLAYER_KEY);
  if (!id || id.length < 8) {
    id = crypto.randomUUID();
    localStorage.setItem(PLAYER_KEY, id);
  }
  return id;
}

export function getPlayerName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(NAME_KEY) ?? "";
}

export function setPlayerName(name: string) {
  if (typeof window !== "undefined") localStorage.setItem(NAME_KEY, name.trim().slice(0, 30));
}

/** Uppercase, strip spaces/dashes. Returns null when it is not a plausible room code. */
export function sanitizeRoomCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z0-9]{4,8}$/.test(code) ? code : null;
}

/**
 * Accepts a raw QR payload. Only a GameVerse join URL or a bare room code is
 * honoured — arbitrary QR content is rejected, never navigated to.
 */
export function roomCodeFromQr(raw: string): string | null {
  const value = raw.trim();
  if (/^[A-Za-z0-9]{4,8}$/.test(value)) return sanitizeRoomCode(value);
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!/\/join\/?$/.test(url.pathname)) return null;
    return sanitizeRoomCode(url.searchParams.get("room") ?? url.searchParams.get("code"));
  } catch {
    return null;
  }
}

/** Uses the real deployed origin so the QR works from any other device. */
export function joinUrl(code: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://gameverse.app";
  return `${origin}/join?room=${code}`;
}

export function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (message.includes("room_not_found") || message.includes("invalid_code"))
    return "Room not found. Please check the code and try again.";
  if (message.includes("room_closed")) return "This room is no longer available.";
  if (message.includes("not_host")) return "Only the host can do that.";
  if (message.includes("Failed to fetch") || message.includes("NetworkError"))
    return "Unable to connect to the room. Check your internet connection and try again.";
  return "Something went wrong. Please try again.";
}

export async function createRoom(opts: { hostName: string; roomName?: string; game?: string }) {
  const { data, error } = await supabase.rpc("create_room", {
    p_host_id: getPlayerId(),
    p_host_name: opts.hostName || "Host",
    p_room_name: opts.roomName ?? "Private Room",
    p_game: opts.game ?? "housie",
    p_ticket: generateTicket() as unknown as never,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

export async function joinRoom(code: string, playerName: string) {
  const clean = sanitizeRoomCode(code);
  if (!clean) throw new Error("invalid_code");
  const { data, error } = await supabase.rpc("join_room", {
    p_code: clean,
    p_player_id: getPlayerId(),
    p_player_name: playerName || "Player",
    p_ticket: generateTicket() as unknown as never,
  });
  if (error) throw new Error(error.message);
  return data as unknown as Room;
}

export async function fetchRoom(code: string) {
  const clean = sanitizeRoomCode(code);
  if (!clean) return null;
  const { data, error } = await supabase.from("rooms").select("*").eq("code", clean).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Room | null) ?? null;
}

export async function fetchPlayers(roomId: string) {
  const { data, error } = await supabase
    .from("room_players")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as RoomPlayer[];
}

export async function startRoom(code: string) {
  const { error } = await supabase.rpc("start_room", { p_code: code, p_host_id: getPlayerId() });
  if (error) throw new Error(error.message);
}

export async function callNextNumber(code: string) {
  const { error } = await supabase.rpc("call_next_number", {
    p_code: code,
    p_host_id: getPlayerId(),
  });
  if (error) throw new Error(error.message);
}

export async function endRoom(code: string) {
  const { error } = await supabase.rpc("end_room", { p_code: code, p_host_id: getPlayerId() });
  if (error) throw new Error(error.message);
}

export function ticketFromRow(value: unknown): Ticket | null {
  if (!Array.isArray(value)) return null;
  return value as Ticket;
}
