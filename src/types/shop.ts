export type ProductCategory = 'all' | 'laptop' | 'earphone' | 'hairclip' | 'tablet' | 'bundle';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface YarnSwatch {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
  tintHex: string;
  tintOpacity: number;
}

export interface DeviceSizeOption {
  id: string;
  label: string;
  dimensions: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  price: number;
  image: string;
  imageAlt: string;
  tagline: string;
  description: string;
  material: string;
  care: string;
  leadTime: string;
  availability: string;
  sizes: string[];
  sizeOptions: DeviceSizeOption[];
  swatches: YarnSwatch[];
  dimensions: string;
  tags: string[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  categoryLabel: string;
  price: number;
  image: string;
  size: string;
  colorName: string;
  colorHex: string;
  quantity: number;
  giftNote?: string;
  isBundle?: boolean;
  bundleItems?: string[];
  bundleDiscount?: number;
}

export interface FavoriteItem {
  productId: string;
  colorId: string;
  colorName: string;
  deviceLabel: string;
  updatedAtIso: string;
}

export type DeliverySpeed = 'standard' | 'express_gift';

export interface ShippingFormInput {
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  deliverySpeed?: DeliverySpeed;
  giftNote?: string;
}

export interface PaymentFormInput {
  method: 'card_demo' | 'cod';
  cardName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
}

export type OrderStatus = 'confirmed' | 'crafting' | 'wrapped' | 'shipped' | 'delivered' | 'cancelled';

export interface StoredOrder {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card_demo' | 'cod';
  cardLast4: string;
  deliverySpeed?: DeliverySpeed;
  giftNote?: string;
  trackingNumber?: string;
  etaLabel?: string;
  bundleDiscount?: number;
  items: {
    name: string;
    size: string;
    colorName: string;
    price: number;
    quantity: number;
    giftNote?: string;
  }[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAtIso: string;
  source: 'cloud' | 'local';
}

export type CustomItemType =
  | 'Laptop Cover'
  | 'Earphone Case'
  | 'Hair Clip Set'
  | 'Tablet Sleeve'
  | 'Phone Pouch'
  | 'Gift Bundle';

export type StitchStyle =
  | 'Waffle Knit'
  | 'Puffy Daisy'
  | 'Scallop Shell'
  | 'Minimal Rib';

export interface CustomOrderInput {
  itemType: CustomItemType;
  deviceModel: string;
  primaryColor: string;
  accentColor: string;
  stitchStyle: StitchStyle;
  notes: string;
  customerName: string;
  customerEmail: string;
  targetDate: string;
  targetBudget?: string;
  referenceImageLabel?: string;
}

export type CustomOrderStatus = 'submitted' | 'quoted' | 'in_progress' | 'ready' | 'completed' | 'cancelled';

export interface StoredCustomOrder extends CustomOrderInput {
  id: string;
  requestCode: string;
  userId?: string;
  estimatedPrice: number;
  status: CustomOrderStatus;
  createdAtIso: string;
  source: 'cloud' | 'local';
  referenceThumbnailDataUrl?: string;
}
