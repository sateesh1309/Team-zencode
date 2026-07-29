export type Grid = number[][]; // 9x9, 0 = empty

function shuffle<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isSafe(grid: Grid, row: number, col: number, val: number) {
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === val) return false;
    if (i !== row && grid[i][col] === val) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === val) return false;
    }
  }
  return true;
}

function solve(grid: Grid): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
          if (isSafe(grid, r, c, v)) {
            grid[r][c] = v;
            if (solve(grid)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export type Difficulty = "easy" | "medium" | "hard";

const HOLES: Record<Difficulty, number> = { easy: 36, medium: 46, hard: 54 };

export function generateSudoku(difficulty: Difficulty) {
  const solution: Grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  solve(solution);

  const puzzle: Grid = solution.map((r) => [...r]);
  const cells = shuffle(Array.from({ length: 81 }, (_, i) => i));
  let removed = 0;
  for (const idx of cells) {
    if (removed >= HOLES[difficulty]) break;
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    if (puzzle[r][c] === 0) continue;
    puzzle[r][c] = 0;
    removed++;
  }
  return { puzzle, solution };
}

/** Explains the next logical move without solving the whole grid. */
export function nextHint(puzzle: Grid, solution: Grid) {
  // Naked single: a cell with exactly one candidate.
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] !== 0) continue;
      const candidates = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => isSafe(puzzle, r, c, v));
      if (candidates.length === 1) {
        return {
          row: r,
          col: c,
          value: candidates[0],
          text: `In Row ${r + 1}, Column ${c + 1} only ${candidates[0]} can fit — every other digit already appears in that row, column or box.`,
        };
      }
    }
  }
  // Fallback: fewest candidates.
  let best: { row: number; col: number; count: number } | null = null;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] !== 0) continue;
      const count = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => isSafe(puzzle, r, c, v)).length;
      if (!best || count < best.count) best = { row: r, col: c, count };
    }
  }
  if (!best) return null;
  return {
    row: best.row,
    col: best.col,
    value: solution[best.row][best.col],
    text: `Start with Row ${best.row + 1}, Column ${best.col + 1} — it has only ${best.count} possible digits, the tightest cell on the board right now.`,
  };
}

export function isComplete(puzzle: Grid, solution: Grid) {
  return puzzle.every((row, r) => row.every((v, c) => v === solution[r][c]));
}
