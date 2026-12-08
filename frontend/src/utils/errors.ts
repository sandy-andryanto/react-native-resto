/**
 * Turns whatever the backend sent into one readable string. The Express API answers with
 *   { error: "text" }                              (most failures)
 *   { error: { email: ["Email is not valid"] } }   (validate.js field errors)
 *   { message: "text" }                            (auth middleware / profile 401s)
 * Rendering the validate.js object directly in <Text> crashes React Native, so flatten it.
 */
export function extractMessage(body: unknown, fallback: string): string {
  const b = body as any;
  const raw = b?.error ?? b?.message;
  if (typeof raw === 'string' && raw.trim()) return raw;
  if (Array.isArray(raw)) return raw.map(String).join('\n');
  if (raw && typeof raw === 'object') {
    const lines = Object.values(raw as Record<string, unknown>).flatMap((v) =>
      Array.isArray(v) ? v.map(String) : [String(v)],
    );
    if (lines.length) return lines.join('\n');
  }
  return fallback;
}
