export type Ticket = (number | null)[][]; // 3 rows x 9 cols

const COLUMN_RANGES: [number, number][] = [
  [1, 9],
  [10, 19],
  [20, 29],
  [30, 39],
  [40, 49],
  [50, 59],
  [60, 69],
  [70, 79],
  [80, 90],
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Standard Tambola ticket: 3 rows x 9 cols, 15 numbers, 5 per row, 1-3 per column. */
export function generateTicket(): Ticket {
  for (let attempt = 0; attempt < 200; attempt++) {
    const colCounts = Array(9).fill(1);
    let remaining = 6;
    while (remaining > 0) {
      const c = Math.floor(Math.random() * 9);
      if (colCounts[c] < 3) {
        colCounts[c]++;
        remaining--;
      }
    }

    const rowCounts = [0, 0, 0];
    const layout: boolean[][] = [Array(9).fill(false), Array(9).fill(false), Array(9).fill(false)];
    let ok = true;

    const order = shuffle([...Array(9).keys()]).sort((a, b) => colCounts[b] - colCounts[a]);
    for (const col of order) {
      const need = colCounts[col];
      const rows = shuffle([0, 1, 2]).sort((a, b) => rowCounts[a] - rowCounts[b]).slice(0, need);
      if (rows.some((r) => rowCounts[r] >= 5)) {
        ok = false;
        break;
      }
      rows.forEach((r) => {
        layout[r][col] = true;
        rowCounts[r]++;
      });
    }
    if (!ok || rowCounts.some((c) => c !== 5)) continue;

    const ticket: Ticket = layout.map((row) => row.map(() => null));
    for (let col = 0; col < 9; col++) {
      const [lo, hi] = COLUMN_RANGES[col];
      const pool = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
      const rows = [0, 1, 2].filter((r) => layout[r][col]);
      const picked = pool.slice(0, rows.length).sort((a, b) => a - b);
      rows.forEach((r, i) => (ticket[r][col] = picked[i]));
    }
    return ticket;
  }
  throw new Error("ticket generation failed");
}

export const PATTERNS = [
  { id: "first-five", label: "First Five", hint: "Mark any five numbers" },
  { id: "top-line", label: "Top Line", hint: "All numbers in row 1" },
  { id: "middle-line", label: "Middle Line", hint: "All numbers in row 2" },
  { id: "bottom-line", label: "Bottom Line", hint: "All numbers in row 3" },
  { id: "four-corners", label: "Four Corners", hint: "First & last of rows 1 and 3" },
  { id: "full-house", label: "Full House", hint: "All fifteen numbers" },
] as const;

export type PatternId = (typeof PATTERNS)[number]["id"];

function rowNumbers(ticket: Ticket, row: number) {
  return ticket[row].filter((n): n is number => n !== null);
}

function cornerNumbers(ticket: Ticket) {
  const top = rowNumbers(ticket, 0);
  const bottom = rowNumbers(ticket, 2);
  return [top[0], top[top.length - 1], bottom[0], bottom[bottom.length - 1]];
}

export function patternNumbers(ticket: Ticket, pattern: PatternId): number[] {
  switch (pattern) {
    case "top-line":
      return rowNumbers(ticket, 0);
    case "middle-line":
      return rowNumbers(ticket, 1);
    case "bottom-line":
      return rowNumbers(ticket, 2);
    case "four-corners":
      return cornerNumbers(ticket);
    case "full-house":
      return [0, 1, 2].flatMap((r) => rowNumbers(ticket, r));
    case "first-five":
      return [];
  }
}

export type ClaimResult = { valid: boolean; message: string };

/** Server-style validation: marks must be genuinely called and must complete the pattern. */
export function validateClaim(
  ticket: Ticket,
  marked: number[],
  called: number[],
  pattern: PatternId,
  alreadyClaimed: PatternId[],
): ClaimResult {
  if (alreadyClaimed.includes(pattern)) {
    return { valid: false, message: "This prize has already been claimed." };
  }
  const calledSet = new Set(called);
  const verified = marked.filter((n) => calledSet.has(n));

  if (pattern === "first-five") {
    return verified.length >= 5
      ? { valid: true, message: "Claim Verified — First Five" }
      : { valid: false, message: "Your pattern is not complete yet." };
  }

  const required = patternNumbers(ticket, pattern);
  const complete = required.every((n) => verified.includes(n));
  return complete
    ? { valid: true, message: `Claim Verified — ${PATTERNS.find((p) => p.id === pattern)!.label}` }
    : { valid: false, message: "Your pattern is not complete yet." };
}

export function makeGameCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const CALL_LINES = [
  "Number {n} is now in play. Check your ticket!",
  "Here comes {n}. Eyes on the ticket.",
  "{n} on the board — mark it if you have it.",
  "Next up, {n}. Good luck!",
];

export function callerLine(n: number) {
  return CALL_LINES[Math.floor(Math.random() * CALL_LINES.length)].replace("{n}", String(n));
}
