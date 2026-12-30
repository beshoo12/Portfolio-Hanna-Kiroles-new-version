/**
 * Arabic search normalisation, shared by the index builder and the browser.
 * Only spelling variants people really type interchangeably are folded.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // harakat, dagger alef, tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Drops the definite article (and an attached و/ب/ل/ف/ك) so «المعادلات» finds «معادلات». */
export function stem(word: string): string {
  const s = word.replace(/^(?:[وفبك]?ال|لل)(?=.{3,})/, '');
  return s.length >= 3 ? s : word;
}

export const tokens = (text: string) => normalize(text).split(' ').filter((w) => w.length > 1).map(stem);
