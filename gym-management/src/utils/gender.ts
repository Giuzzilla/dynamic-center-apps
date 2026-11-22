const OMOCODIA_DIGITS: Record<string, string> = {
  L: '0',
  M: '1',
  N: '2',
  P: '3',
  Q: '4',
  R: '5',
  S: '6',
  T: '7',
  U: '8',
  V: '9',
};

export type Gender = 'F' | 'M';

export function genderFromFiscalCode(fiscalCode?: string | null) {
  const code = fiscalCode?.trim().toUpperCase();
  if (code?.length !== 16) return null;

  const day = Number(
    [...code.slice(9, 11)].map((c) => OMOCODIA_DIGITS[c] ?? c).join(''),
  );

  if (day >= 1 && day <= 31) return 'M' satisfies Gender;
  if (day >= 41 && day <= 71) return 'F' satisfies Gender;
  return null;
}
