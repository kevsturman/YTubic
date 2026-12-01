export const HINT_ALPHABET = "asdfghjklqwertyuiopzxcvbnm";

export function hintCodeLength(
  count: number,
  alphabetLength: number = HINT_ALPHABET.length,
): number {
  if (count <= 0 || alphabetLength <= 1) return 2;
  let length = 2;
  let capacity = alphabetLength ** length;
  while (count > capacity) {
    length += 1;
    capacity *= alphabetLength;
  }
  return length;
}

export function hintCode(
  index: number,
  length: number,
  alphabet: string = HINT_ALPHABET,
): string {
  const base = alphabet.length;
  let n = index;
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += alphabet[n % base];
    n = Math.floor(n / base);
  }
  return code;
}

export function buildHintCodes(
  count: number,
  alphabet: string = HINT_ALPHABET,
): string[] {
  const length = hintCodeLength(count, alphabet.length);
  return Array.from({ length: count }, (_, i) =>
    hintCode(i, length, alphabet),
  );
}

export type HintAdvance = {
  typed: string;
  complete: string | null;
  invalid: boolean;
};

export function advanceHint(
  codes: readonly string[],
  typed: string,
  key: string,
): HintAdvance {
  const next = `${typed}${key}`;
  const matching = codes.filter((code) => code.startsWith(next));
  if (matching.length === 0) {
    return { typed, complete: null, invalid: true };
  }
  if (matching.length === 1 && matching[0] === next) {
    return { typed: next, complete: next, invalid: false };
  }
  return { typed: next, complete: null, invalid: false };
}

export function isHintCodeVisible(code: string, typed: string): boolean {
  return code.startsWith(typed);
}

export function remainingHint(code: string, typed: string): string {
  return code.slice(typed.length);
}

export function hintKeyFromEvent(key: string): string | null {
  const lower = key.toLowerCase();
  return /^[a-z]$/.test(lower) ? lower : null;
}
