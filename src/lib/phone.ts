export function normalizePhoneToE164(value: string): string | null {
  const compact = value.replace(/[\s()-]/g, "");
  const normalized = compact.startsWith("0")
    ? `+254${compact.slice(1)}`
    : compact.startsWith("254")
      ? `+${compact}`
      : compact;
  return /^\+[1-9]\d{7,14}$/.test(normalized) ? normalized : null;
}
