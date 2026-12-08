const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => n.toString().padStart(2, '0');

export const money = (n: number | string | null | undefined) => {
  const v = typeof n === 'number' ? n : parseFloat(String(n ?? 0));
  return `$${(Number.isFinite(v) ? v : 0).toFixed(2)}`;
};

/** e.g. "05 Aug 2026, 14:30" — returns "-" for missing/invalid dates. */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** yyyymmdd + 5-digit random, matching the old order-number style. */
export function newOrderNumber(now = new Date(), rand = Math.random): string {
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  return `${stamp}${String(Math.floor(rand() * 1000) + 1).padStart(5, '0')}`;
}
