export type Category = 'ALL' | 'FOUNDATION' | 'STRENGTH' | 'PERFORMANCE';

export interface WeightOption {
  label: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: 'FOUNDATION' | 'STRENGTH' | 'PERFORMANCE';
  subcategory: string;
  price: number;
  compareAtPrice?: number;
  images: {
    primary: string;
    secondary: string;
  };
  rating: number;
  reviewCount: number;
  description: string;
  shortDescription: string;
  features: string[];
  specifications: Record<string, string>;
  includedItems: string[];
  variants?: string[];
  weightOptions?: WeightOption[];
  inStock?: boolean;
  badge?: string;
}

export function getProductUnitPrice(product: Product, selectedVariant?: string): number {
  if (selectedVariant && product.weightOptions && product.weightOptions.length > 0) {
    const match = product.weightOptions.find(
      (opt) => opt.label.toLowerCase() === selectedVariant.toLowerCase()
    );
    if (match && Number.isFinite(Number(match.price))) {
      return Number(match.price);
    }
  }
  let price = Number(product.price) || 0;
  if (selectedVariant && selectedVariant.includes('+₦')) {
    const match = selectedVariant.match(/\+₦([\d,]+)/);
    if (match) {
      price += parseInt(match[1].replace(/,/g, ''), 10);
    }
  }
  return price;
}

export interface CartItem {
  product: Product;
  selectedVariant: string;
  quantity: number;
}

export interface ShippingZone {
  name: string;
  fee: number;
  estimatedDelivery: string;
}
