export interface Recipe {
  id: number;
  title: string;
  description: string | null;
  source_url: string | null;
  servings: string | null;
  prep_time: string | null;
  cook_time: string | null;
  total_time: string | null;
  ingredients: string[];
  instructions: string[];
  notes: string | null;
  tags: string[] | null;
  image_url: string | null;
  raw_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecipeCreate {
  title: string;
  description?: string | null;
  source_url?: string | null;
  servings?: string | null;
  prep_time?: string | null;
  cook_time?: string | null;
  total_time?: string | null;
  ingredients: string[];
  instructions: string[];
  notes?: string | null;
  tags?: string[] | null;
  image_url?: string | null;
  raw_text?: string | null;
}

export interface RecipeUpdate {
  title?: string;
  description?: string | null;
  source_url?: string | null;
  servings?: string | null;
  prep_time?: string | null;
  cook_time?: string | null;
  total_time?: string | null;
  ingredients?: string[];
  instructions?: string[];
  notes?: string | null;
  tags?: string[] | null;
  image_url?: string | null;
}

export interface ScrapeResponse {
  success: boolean;
  recipe: RecipeCreate | null;
  error: string | null;
}

export interface OCRResponse {
  success: boolean;
  text: string | null;
  recipe: RecipeCreate | null;
  error: string | null;
}
