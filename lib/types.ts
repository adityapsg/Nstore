export type Kind = "watch" | "phone" | "buds" | "headphones" | "earphones" | "speaker";
export type Category = "Watches" | "Phones" | "Audio";
export const CATEGORIES: Category[] = ["Watches", "Phones", "Audio"];

export interface Product {
  id: string;
  name: string;
  category: Category;
  kind: Kind;
  color: string; // accent colour used by the SVG artwork
  price: number; // whole rupees  
  salePrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  features: string[];
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: Date;
}
