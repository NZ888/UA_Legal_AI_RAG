export const articleRegEx = /^Стаття\s+([0-9]+(?:-[0-9]+)?)/gm
export const articlePartRegEx = /^(\d+(?:-\d+)*)(\.)\s*/gm;
export const articleParagraphRegEx = /\r?\n[ \t]*\r?\n+/;
export const sentenceRegEx = /(?<=[.!?…])\s+/g;

export const pointRegEx = /^(\d+(?:-\d+)*)\s*\)\s*/gm;

export const sectionRegEx = /^Розділ\s+(M{0,4}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3}))\b/gm
export const chapterRegEx = /^Глава\s+(\d+(?:-\d+)?|M{0,4}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3}))\s*\n\s*([A-ZА-ЯЁІЇЄҐ'’.\-–\s]+)$/gm;