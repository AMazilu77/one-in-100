export const MIN = 1;
export const MAX = 100;
export const PICKS = 10;

export type GameResult = {
  aiNumbers: number[];
  exactHits: number;
  overlapHits: number; // wrong-position overlaps only
  points: number;
  aiInstantWin: boolean;
};

export function parseUserNumbers(input: string): number[] {
  // Accept: "1 2 3" or "1,2,3" or "1, 2, 3"
  const parts = input
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const nums = parts.map((p) => {
    if (!/^\d+$/.test(p)) throw new Error(`Invalid token: "${p}"`);
    return Number(p);
  });

  if (nums.length !== PICKS) throw new Error(`Enter exactly ${PICKS} numbers.`);
  for (const n of nums) {
    if (n < MIN || n > MAX) throw new Error(`Numbers must be ${MIN}-${MAX}.`);
  }
  const set = new Set(nums);
  if (set.size !== nums.length) throw new Error("Numbers must be unique (no repeats).");

  return nums;
}

export function generateUniqueRandomNumbers(count: number, min = MIN, max = MAX): number[] {
  const set = new Set<number>();
  while (set.size < count) {
    const n = Math.floor(Math.random() * (max - min + 1)) + min;
    set.add(n);
  }
  return Array.from(set);
}

export function scoreGame(userNumbers: number[], aiNumbers: number[]): GameResult {
  // exact position
  let exactHits = 0;
  for (let i = 0; i < PICKS; i++) {
    if (userNumbers[i] === aiNumbers[i]) exactHits++;
  }

  // overlaps regardless of position
  const userSet = new Set(userNumbers);
  let totalOverlap = 0;
  for (const n of aiNumbers) {
    if (userSet.has(n)) totalOverlap++;
  }

  // overlapHits should exclude exact-position hits
  const overlapHits = Math.max(0, totalOverlap - exactHits);

  // points: +3 exact, +1 overlap (wrong position)
  const points = exactHits * 3 + overlapHits * 1;

  return {
    aiNumbers,
    exactHits,
    overlapHits,
    points,
    aiInstantWin: exactHits > 0,
  };
}
