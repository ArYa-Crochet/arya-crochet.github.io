export type FilterTab = string;

export interface Product {
  id: string;
  store_slug?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  description: string;
  image: string;
  updatedAt: string;
}

export interface StoreSettings {
  poSlots: number;
  poNote: string;
  whatsappNumber: string;
  instagram: string;
  facebook: string;
  youtube: string;
  website: string;
  heroProductId: string;
}

export const DEFAULT_CATEGORIES: string[] = [
  'Tas & Aksesoris',
  'Starter Kit Rajut',
  'Custom Gift',
];
