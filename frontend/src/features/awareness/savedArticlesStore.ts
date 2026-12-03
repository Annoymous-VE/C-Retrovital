import { create } from 'zustand';

export interface SavedArticle {
  id: number;
  title: string;
  slug: string;
  summary: string;
  categoryName: string;
  coverImage?: string;
}

interface SavedArticlesState {
  saved: SavedArticle[];
  toggleSave: (article: SavedArticle) => void;
  removeSaved: (id: number) => void;
  isSaved: (id: number) => boolean;
}

const STORAGE_KEY = 'retrovital_saved_articles';

function loadInitial(): SavedArticle[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedArticle[]) : [];
  } catch {
    return [];
  }
}

export const useSavedArticlesStore = create<SavedArticlesState>((set, get) => ({
  saved: loadInitial(),

  toggleSave: (article) =>
    set((state) => {
      const exists = state.saved.some((a) => a.id === article.id);
      const next = exists
        ? state.saved.filter((a) => a.id !== article.id)
        : [article, ...state.saved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return { saved: next };
    }),

  removeSaved: (id) =>
    set((state) => {
      const next = state.saved.filter((a) => a.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return { saved: next };
    }),

  isSaved: (id) => get().saved.some((a) => a.id === id),
}));
