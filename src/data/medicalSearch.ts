import rawEntries from './medicalEntries.json';

export type MedicalSpecialty =
  | 'الكل'
  | 'الأمراض'
  | 'الأعراض'
  | 'التشخيص'
  | 'الأدوية'
  | 'التشريح'
  | 'طب الفم والأسنان'
  | 'العلوم الطبية العامة';

export interface MedicalEntry {
  id: string;
  title: string;
  englishTitle: string;
  specialty: Exclude<MedicalSpecialty, 'الكل'>;
  subSpecialty: string;
  keywords: string[];
  summary: string;
  fullExcerpt: string;
  clinicalNotes: string;
}

export const SPECIALTIES: MedicalSpecialty[] = [
  'الكل',
  'الأمراض',
  'الأعراض',
  'التشخيص',
  'الأدوية',
  'التشريح',
  'طب الفم والأسنان',
  'العلوم الطبية العامة',
];

export const MEDICAL_ENTRIES: MedicalEntry[] = rawEntries as MedicalEntry[];

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Remove Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

interface IndexedEntry {
  entry: MedicalEntry;
  normTitle: string;
  normEnglish: string;
  normSpecialty: string;
  normKeywords: string[];
  normBody: string;
}

const INDEX: IndexedEntry[] = MEDICAL_ENTRIES.map((entry) => ({
  entry,
  normTitle: normalizeArabic(entry.title),
  normEnglish: entry.englishTitle.toLowerCase(),
  normSpecialty: normalizeArabic(`${entry.specialty} ${entry.subSpecialty}`),
  normKeywords: entry.keywords.map(normalizeArabic),
  normBody: normalizeArabic(`${entry.summary} ${entry.fullExcerpt} ${entry.clinicalNotes}`),
}));

export function searchMedicalEntries(
  query: string,
  specialty: MedicalSpecialty
): MedicalEntry[] {
  const normQuery = normalizeArabic(query);
  const tokens = normQuery ? normQuery.split(' ').filter(Boolean) : [];

  const filtered = INDEX.filter((item) => {
    if (specialty !== 'الكل' && item.entry.specialty !== specialty) {
      return false;
    }
    if (tokens.length === 0) return true;

    return tokens.every(
      (tok) =>
        item.normTitle.includes(tok) ||
        item.normEnglish.includes(tok) ||
        item.normSpecialty.includes(tok) ||
        item.normKeywords.some((kw) => kw.includes(tok)) ||
        item.normBody.includes(tok)
    );
  });

  if (tokens.length === 0) {
    return filtered.map((i) => i.entry);
  }

  return filtered
    .map((item) => {
      let score = 0;
      if (item.normTitle.includes(normQuery)) score += 120;
      for (const tok of tokens) {
        if (item.normTitle.includes(tok)) score += 40;
        if (item.normKeywords.some((kw) => kw.includes(tok))) score += 30;
        if (item.normEnglish.includes(tok)) score += 25;
        if (item.normSpecialty.includes(tok)) score += 15;
        if (item.normBody.includes(tok)) score += 5;
      }
      return { entry: item.entry, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.entry);
}

export function getSpecialtyCounts(): Record<MedicalSpecialty, number> {
  const counts = {
    الكل: MEDICAL_ENTRIES.length,
    الأمراض: 0,
    الأعراض: 0,
    التشخيص: 0,
    الأدوية: 0,
    التشريح: 0,
    'طب الفم والأسنان': 0,
    'العلوم الطبية العامة': 0,
  } as Record<MedicalSpecialty, number>;

  for (const entry of MEDICAL_ENTRIES) {
    counts[entry.specialty] = (counts[entry.specialty] ?? 0) + 1;
  }
  return counts;
}
