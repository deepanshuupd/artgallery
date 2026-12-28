/**
 * Listings are typed on a phone, so names arrive with "||" separators, trailing
 * spaces and the odd typo. Tidy them where shoppers read them; the saved record,
 * its slug and its URL stay exactly as Sneha entered them.
 */

// Words that repeat what the category and photographs already say.
const REPEATED = /\b(?:traditional|kumaoni art|inspired)\b|^pahadi keychain$/i;

const SPELLINGS: [RegExp, string][] = [
  [/\bweeding\b/gi, "wedding"],
  [/\bbhn\b/gi, "Behen"],
  [/\bsauf\b/gi, "Saunf"],
  [/\btulsii\b/gi, "Tulsi"],
  [/\brakhii\b/gi, "Rakhi"],
  [/\bsrinath\s?ji\b/gi, "Shrinathji"],
  [/\bar[cy]{1,2}lic\b/gi, "acrylic"],
  [/\bgifitng\b/gi, "gifting"],
];

function spell(text: string): string {
  return SPELLINGS.reduce((result, [wrong, right]) => result.replace(wrong, match =>
    /^[A-Z]/.test(match) ? right[0].toUpperCase() + right.slice(1) : right), text);
}

/** "Dry fruit Potli ||Set of 25 ||" → "Dry fruit Potli, set of 25". */
export function cleanProductName(name: string): string {
  const [title, ...notes] = name.split("||").map(part => part.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!title) return name.trim();
  const kept = notes.filter(note => !REPEATED.test(note)).map(note => note.toLowerCase());
  // A closing emoji is decoration; the heart inside "I ❤️ Uttarakhand" is the design.
  return spell([title, ...kept].join(", ")).replace(/\s*(?:\p{Extended_Pictographic}\uFE0F?)+$/u, "").trim();
}

/** Some details were pasted with escaped punctuation: "in advance\." */
export const cleanListingText = (text: string) => spell(text.replace(/\\+([.,!?*_-])/g, "$1"));
