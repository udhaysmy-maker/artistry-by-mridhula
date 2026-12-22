/**
 * Minimal CSV writer with spreadsheet formula-injection protection.
 *
 * Any text cell that a spreadsheet could interpret as a formula (starts with
 * = + - @ or a tab / carriage return) is prefixed with a single quote so it is
 * shown as text. Normalised phone numbers (+91XXXXXXXXXX) are the one
 * legitimate "+..." value and are left untouched.
 */

const PHONE_RE = /^\+\d{6,15}$/;
const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: string | null | undefined): string {
  let s = value == null ? "" : String(value);
  if (FORMULA_START.test(s) && !PHONE_RE.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s) || s !== s.trim()) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function csvRow(cells: Array<string | null | undefined>): string {
  return cells.map(csvCell).join(",") + "\r\n";
}

/** UTF-8 BOM so Excel opens non-ASCII names correctly. */
export const CSV_BOM = "\uFEFF";
