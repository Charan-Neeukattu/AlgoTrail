export function parseNumberArray(raw: string, minLen = 1, maxLen = 12): number[] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(',').map((s) => s.trim());
  if (parts.length < minLen || parts.length > maxLen) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (part === '') return null;
    const n = Number(part);
    if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
    nums.push(n);
  }
  return nums;
}
