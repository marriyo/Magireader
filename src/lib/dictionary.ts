import dictionary from "../data/dictionary.json";

export type DictionaryEntry = {
  word: string; phonetic?: string; partOfSpeech?: string; definition: string; example?: string;
};

export function lookupWord(input: string): DictionaryEntry | null {
  const word = input.trim().toLowerCase().replace(/^[^\p{L}]+|[^\p{L}'-]+$/gu, "");
  if (!word) return null;
  const entry = (dictionary as Record<string, Omit<DictionaryEntry, "word">>)[word];
  if (entry) return { word, ...entry };
  return null;
}