/**
 * Removes identifiers people commonly type into a chat before a question is
 * saved. This is a safety net, not anonymisation: names are not detected.
 */
export function redact(text: string): string {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\b(?:[XYZ][-\s]?)?\d{7,8}[-\s]?[A-Z]\b/gi, '[DNI/NIE]')
    .replace(/(?:\+|00)?\d(?:[\s.-]?\d){8,}/g, '[número]');
}
