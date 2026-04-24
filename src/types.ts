export interface Product {
  id: number;
  name: string;
  description: string;
  categories: string[];
}

export interface ProjectIdea {
  title: string;
  vibe: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  requiredProducts: number[]; // Array of product IDs
  visualPrompt: string; // Prompt for image generation
}

export type VibeType = 'Rustic Craft' | 'Modern Minimal' | 'Steampunk' | 'Luxury Glam';
