import { toSubscript, fromSubscript } from './formulaParser';
import { PERIODIC_TABLE } from './chemistry';

export const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export const SUPERSCRIPT_CHARS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
};

export const COMMON_FUNCTIONAL_GROUPS = [
  { label: '-OH', value: '-OH', name: 'Hidroxilo / Alcohol' },
  { label: '-COOH', value: '-COOH', name: 'Carboxilo / Ácido' },
  { label: '-CH₃', value: '-CH₃', name: 'Metilo' },
  { label: '-C₂H₅', value: '-C₂H₅', name: 'Etilo' },
  { label: '-NH₂', value: '-NH₂', name: 'Amino' },
  { label: '-NO₂', value: '-NO₂', name: 'Nitro' },
  { label: '-CHO', value: '-CHO', name: 'Aldehído / Formilo' },
  { label: '-C₆H₅', value: '-C₆H₅', name: 'Fenilo' },
  { label: '-SO₃H', value: '-SO₃H', name: 'Sulfonato' },
  { label: '-PO₄', value: '-PO₄', name: 'Fosfato' },
  { label: '-SH', value: '-SH', name: 'Tiol / Sulfhidrilo' },
];

export const COMMON_SYMBOLS = [
  { label: '·', value: '·', title: 'Punto de Hidrato (·)' },
  { label: '(', value: '(', title: 'Paréntesis inicial' },
  { label: ')', value: ')', title: 'Paréntesis final' },
  { label: '[', value: '[', title: 'Corchete inicial (Complejos)' },
  { label: ']', value: ']', title: 'Corchete final' },
  { label: '⁺', value: '⁺', title: 'Cation (+)' },
  { label: '⁻', value: '⁻', title: 'Anion (-)' },
  { label: '²⁺', value: '²⁺', title: 'Divalente catión (2+)' },
  { label: '³⁺', value: '³⁺', title: 'Trivalente catión (3+)' },
  { label: '²⁻', value: '²⁻', title: 'Divalente anión (2-)' },
  { label: '³⁻', value: '³⁻', title: 'Trivalente anión (3-)' },
  { label: '⇄', value: '⇄', title: 'Equilibrio Químico' },
  { label: '→', value: '→', title: 'Reacción' },
  { label: 'Δ', value: 'Δ', title: 'Calor / Variación' },
];

/**
 * Automatically formats standard text chemical formulas into beautifully formatted chemical notation.
 * e.g. "H2SO4" -> "H₂SO₄"
 * e.g. "Ca(OH)2" -> "Ca(OH)₂"
 * e.g. "CuSO4*5H2O" -> "CuSO₄·5H₂O"
 * e.g. "[Cu(NH3)4]2+" -> "[Cu(NH₃)₄]²⁺"
 * e.g. "Fe2(SO4)3" -> "Fe₂(SO₄)₃"
 * e.g. "C6H12O6" -> "C₆H₁₂O₆"
 */
export function autoFormatChemicalFormula(raw: string): string {
  if (!raw) return '';

  let str = raw.trim();

  // Normalize hydrate multiplier dots: * or . preceded/followed by numbers/letters
  str = str.replace(/\s*[\*•]\s*/g, '·');

  // Convert ionic charge notations at ends or brackets
  // e.g. "2+" -> "²⁺", "3+" -> "³⁺", "4+" -> "⁴⁺", "2-" -> "²⁻", "3-" -> "³⁻"
  str = str.replace(/(\d+)\+/g, (match, d) => {
    return d.split('').map((c: string) => SUPERSCRIPT_CHARS[c] || c).join('') + '⁺';
  });
  str = str.replace(/(\d+)\-/g, (match, d) => {
    return d.split('').map((c: string) => SUPERSCRIPT_CHARS[c] || c).join('') + '⁻';
  });

  // Convert lone charges e.g. "Fe+" -> "Fe⁺", "Cl-" -> "Cl⁻" when preceded by closing bracket or letter
  str = str.replace(/([A-Za-z\)\]])\+/g, '$1⁺');
  str = str.replace(/([A-Za-z\)\]])\-(?![A-Za-z])/g, '$1⁻');

  // Convert stoichiometry digits following chemical symbols, parentheses, or brackets into subscripts
  // Avoid converting digits at the very start of a hydrate (e.g. ·5H2O -> ·5 stays 5, H2 becomes H₂)
  let result = '';
  let inHydratePrefix = false;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const prevChar = i > 0 ? str[i - 1] : '';

    if (char === '·') {
      result += '·';
      inHydratePrefix = true;
      continue;
    }

    if (inHydratePrefix) {
      if (/\d/.test(char)) {
        result += char; // Keep stoichiometric multiplier like 5 in ·5H2O as normal number
        continue;
      } else {
        inHydratePrefix = false;
      }
    }

    // Check if char is an ASCII digit that follows an element letter, subscript, or closing parenthesis/bracket
    if (/\d/.test(char)) {
      if (/[A-Za-z\)\]₀-₉]/.test(prevChar)) {
        result += SUBSCRIPT_DIGITS[char] || char;
      } else {
        result += char;
      }
    } else {
      result += char;
    }
  }

  return result;
}

/**
 * Strips formatting to pure plain ASCII formula
 */
export function toPlainAsciiFormula(formatted: string): string {
  if (!formatted) return '';
  let res = fromSubscript(formatted);
  // Replace superscripts
  res = res.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => {
    const map: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
    return map[c] || c;
  });
  res = res.replace(/⁺/g, '+').replace(/⁻/g, '-').replace(/·/g, '.');
  return res;
}

/**
 * Insert a string or symbol at specific cursor index in an input field
 */
export function insertSymbolAtCursor(
  currentText: string,
  symbol: string,
  selectionStart: number = currentText.length,
  selectionEnd: number = currentText.length
): { newText: string; newCursorPos: number } {
  const before = currentText.slice(0, selectionStart);
  const after = currentText.slice(selectionEnd);
  const newText = before + symbol + after;
  const newCursorPos = selectionStart + symbol.length;
  return { newText, newCursorPos };
}
