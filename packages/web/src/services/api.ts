import type { OCRResponse, Recipe, RecipeCreate, RecipeUpdate, ScrapeResponse } from "@/types/recipe";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: `HTTP ${response.status}` }));
      throw new Error(error.detail || `Request failed: ${response.status}`);
    }

    return response.json();
  }

  // Recipe CRUD
  async getRecipes(search?: string): Promise<Recipe[]> {
    const params = search ? `?search=${encodeURIComponent(search)}` : "";
    return this.request<Recipe[]>(`/api/recipes${params}`);
  }

  async getRecipe(id: number): Promise<Recipe> {
    return this.request<Recipe>(`/api/recipes/${id}`);
  }

  async createRecipe(recipe: RecipeCreate): Promise<Recipe> {
    return this.request<Recipe>("/api/recipes", {
      method: "POST",
      body: JSON.stringify(recipe),
    });
  }

  async updateRecipe(id: number, recipe: RecipeUpdate): Promise<Recipe> {
    return this.request<Recipe>(`/api/recipes/${id}`, {
      method: "PUT",
      body: JSON.stringify(recipe),
    });
  }

  async deleteRecipe(id: number): Promise<void> {
    await this.request(`/api/recipes/${id}`, {
      method: "DELETE",
    });
  }

  // Scraping
  async scrapeUrl(url: string): Promise<ScrapeResponse> {
    return this.request<ScrapeResponse>("/api/scrape", {
      method: "POST",
      body: JSON.stringify({ url }),
    });
  }

  async parseText(rawText: string): Promise<ScrapeResponse> {
    return this.request<ScrapeResponse>("/api/parse", {
      method: "POST",
      body: JSON.stringify({ raw_text: rawText }),
    });
  }

  // OCR
  async uploadImage(file: File | Blob): Promise<OCRResponse> {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${this.baseUrl}/api/ocr`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: `HTTP ${response.status}` }));
      throw new Error(error.detail || `Upload failed: ${response.status}`);
    }

    return response.json();
  }

  // PDF
  getPdfUrl(id: number): string {
    return `${this.baseUrl}/api/recipes/${id}/pdf`;
  }

  getPrintUrl(id: number): string {
    return `${this.baseUrl}/api/recipes/${id}/print`;
  }
}

export const api = new ApiClient();
