export type Currency = 'CAD' | 'USD';

export interface ProductImage {
  url: string;
  altText?: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  tag: string;
  href: string;
  slug: string;
  price?: string;
  priceCad: number | null;
  material: string;
  digital: boolean;
  accessible: boolean;
  image: ProductImage | null;
  gallery: ProductImage[];
  summary: string;
  highlights: string[];
}

export interface AccessoryItem {
  id: number;
  slug: string;
  name: string;
  tag: string;
  href: string;
  price?: string;
  priceCad: number | null;
  category: string;
  image: ProductImage | null;
}

export interface CartItem {
  key: string;
  id: number;
  sku?: string;
  name: string;
  tag: string;
  href: string;
  image: string | null;
  priceCad: number;
  quantity: number;
  finish?: string;
  notes?: string;
}

export interface FinderResultItem {
  product: Product;
  reasons: string[];
}

export interface FinderEvaluation {
  relaxed: boolean;
  results: FinderResultItem[];
}
