import { create } from "zustand";

import type { Recipe, RecipeCreate, RecipeUpdate } from "@/types/recipe";

import { api, ApiClient } from "./api";

interface AppState {
  // Data
  recipes: Recipe[];
  currentRecipe: Recipe | null;
  pendingRecipe: RecipeCreate | null;

  // UI state
  isLoading: boolean;
  error: string | null;

  // Actions
  loadRecipes: (search?: string) => Promise<void>;
  loadRecipe: (id: number) => Promise<void>;
  scrapeRecipe: (url: string) => Promise<RecipeCreate | null>;
  parseText: (text: string) => Promise<RecipeCreate | null>;
  uploadImage: (file: File | Blob) => Promise<{ text: string; recipe: RecipeCreate | null } | null>;
  saveRecipe: (recipe: RecipeCreate) => Promise<Recipe | null>;
  updateRecipe: (id: number, recipe: RecipeUpdate) => Promise<Recipe | null>;
  deleteRecipe: (id: number) => Promise<boolean>;

  // Pending recipe management
  setPendingRecipe: (recipe: RecipeCreate | null) => void;
  clearPendingRecipe: () => void;

  // Utility
  clearError: () => void;
  clearCurrentRecipe: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  recipes: [],
  currentRecipe: null,
  pendingRecipe: null,
  isLoading: false,
  error: null,

  loadRecipes: async (search?: string) => {
    set({ isLoading: true, error: null });
    try {
      const recipes = await api.getRecipes(search);
      set({ recipes, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load recipes",
        isLoading: false,
      });
    }
  },

  loadRecipe: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const recipe = await api.getRecipe(id);
      set({ currentRecipe: recipe, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load recipe",
        isLoading: false,
      });
    }
  },

  scrapeRecipe: async (url: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.scrapeUrl(url);
      set({ isLoading: false });
      if (result.success && result.recipe) {
        set({ pendingRecipe: result.recipe });
        return result.recipe;
      } else {
        set({ error: result.error || "Failed to scrape recipe" });
        return null;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to scrape recipe",
        isLoading: false,
      });
      return null;
    }
  },

  parseText: async (text: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.parseText(text);
      set({ isLoading: false });
      if (result.success && result.recipe) {
        set({ pendingRecipe: result.recipe });
        return result.recipe;
      } else {
        set({ error: result.error || "Failed to parse text" });
        return null;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to parse text",
        isLoading: false,
      });
      return null;
    }
  },

  uploadImage: async (file: File | Blob) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.uploadImage(file);
      set({ isLoading: false });
      if (result.success && result.text) {
        if (result.recipe) {
          set({ pendingRecipe: result.recipe });
        }
        return { text: result.text, recipe: result.recipe };
      } else {
        set({ error: result.error || "Failed to extract text from image" });
        return null;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to process image",
        isLoading: false,
      });
      return null;
    }
  },

  saveRecipe: async (recipe: RecipeCreate) => {
    set({ isLoading: true, error: null });
    try {
      const saved = await api.createRecipe(recipe);
      set((state) => ({
        recipes: [saved, ...state.recipes],
        currentRecipe: saved,
        pendingRecipe: null,
        isLoading: false,
      }));
      return saved;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to save recipe",
        isLoading: false,
      });
      return null;
    }
  },

  updateRecipe: async (id: number, recipe: RecipeUpdate) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await api.updateRecipe(id, recipe);
      set((state) => ({
        recipes: state.recipes.map((r) => (r.id === id ? updated : r)),
        currentRecipe: updated,
        isLoading: false,
      }));
      return updated;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to update recipe",
        isLoading: false,
      });
      return null;
    }
  },

  deleteRecipe: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteRecipe(id);
      set((state) => ({
        recipes: state.recipes.filter((r) => r.id !== id),
        currentRecipe: state.currentRecipe?.id === id ? null : state.currentRecipe,
        isLoading: false,
      }));
      return true;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to delete recipe",
        isLoading: false,
      });
      return false;
    }
  },

  setPendingRecipe: (recipe: RecipeCreate | null) => {
    set({ pendingRecipe: recipe });
  },

  clearPendingRecipe: () => {
    set({ pendingRecipe: null });
  },

  clearError: () => {
    set({ error: null });
  },

  clearCurrentRecipe: () => {
    set({ currentRecipe: null });
  },
}));
