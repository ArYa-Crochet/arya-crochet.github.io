export enum ProductCategory {
  TAS = 'Tas & Aksesoris',
  STARTER_KIT = 'Starter Kit Rajut',
  CUSTOM_GIFT = 'Custom Gift',
}

export type FilterTab = 'Semua' | ProductCategory;

export interface Product {
  id: string;
  store_slug?: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  status: string;
  description: string;
  image: string;
  updatedAt: string;
}

export interface StoreSettings {
  poSlots: number;
  whatsappNumber: string;
  poNote?: string;
}

export const CATEGORY_OPTIONS: ProductCategory[] = [
  ProductCategory.TAS,
  ProductCategory.STARTER_KIT,
  ProductCategory.CUSTOM_GIFT,
];

export const FILTER_TABS: FilterTab[] = ['Semua', ...CATEGORY_OPTIONS];
