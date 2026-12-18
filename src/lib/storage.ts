export type BookRecord = {
  id: string;
  title: string;
  author: string;
  cover?: string;
  addedAt: number;
  lastOpened?: number;
  progress?: number;
  fileName: string;
  dataUrl: string;
};

const BOOKS_KEY = "magi-reader-books-v1";
const PREFS_KEY = "magi-reader-preferences-v1";

export type Preferences = {
  theme: "light" | "dark" | "sepia";
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  speechRate: number;
};

export const defaultPreferences: Preferences = {
  theme: "sepia", fontSize: 19, fontFamily: "Georgia", lineHeight: 1.65, speechRate: 1
};

export function loadBooks(): BookRecord[] {
  try { return JSON.parse(localStorage.getItem(BOOKS_KEY) || "[]") as BookRecord[]; }
  catch { return []; }
}
export function saveBooks(books: BookRecord[]) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}
export function loadPreferences(): Preferences {
  try { return { ...defaultPreferences, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") }; }
  catch { return defaultPreferences; }
}
export function savePreferences(p: Preferences) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(p));
}
export function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}