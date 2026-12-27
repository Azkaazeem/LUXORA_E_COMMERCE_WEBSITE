import type { Product, UserRole, SellerStatus } from '../types';

export const DELIVERY_FEE = 140;
export const MAX_PRODUCT_IMAGES = 4;
export const DOUBLE_CONFIRM_PHRASE = 'yes confirm';
export const CATEGORIES = [
  'All',
  'Clothes',
  'Sweaters',
  'Books',
  'Gifts',
  'Skincare',
  'Fragrance',
  'Jewelry',
  'Plants',
  'Stationery',
  'Kitchen',
  'Home Living',
  'Bags',
  'Shoes',
  'Watches',
  'Electronics',
  'Accessories',
] as const;

export const PROVINCES = ['Sindh', 'Punjab', 'KPK', 'Balochistan', 'Islamabad'] as const;

export function formatRs(amount: number): string {
  return `Rs. ${Math.round(Number(amount || 0)).toLocaleString('en-PK')}`;
}

export function calculateCartTotals(
  items: { price: number; quantity: number }[],
  deliveryFee: number = DELIVERY_FEE
): { itemCount: number; subtotal: number; deliveryFee: number; total: number } {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity), 0);
  const appliedFee = itemCount > 0 ? deliveryFee : 0;
  return {
    itemCount,
    subtotal,
    deliveryFee: appliedFee,
    total: subtotal + appliedFee,
  };
}

export function isConfirmPhraseValid(input: string, expected: string = DOUBLE_CONFIRM_PHRASE): boolean {
  return input.trim().toLowerCase() === expected.trim().toLowerCase();
}

export function canSellerPublish(user: {
  role: UserRole;
  emailVerified: boolean;
  sellerStatus: SellerStatus;
  isSuspended?: boolean;
}): boolean {
  if (user.isSuspended) return false;
  if (user.role === 'admin') return true;
  return user.role === 'seller' && user.emailVerified && user.sellerStatus === 'approved';
}

export function canBuyerPlaceOrder(user: {
  emailVerified: boolean;
  isSuspended?: boolean;
}): boolean {
  if (user.isSuspended) return false;
  return user.emailVerified;
}

export function canAdminApproveSeller(target: {
  role: UserRole;
  emailVerified: boolean;
  isSuspended?: boolean;
}): boolean {
  return target.role === 'seller' && target.emailVerified && !target.isSuspended;
}

export function getAllowedRoleTransitions(currentRole: UserRole): ('buyer' | 'seller')[] {
  if (currentRole === 'admin') return [];
  return currentRole === 'buyer' ? ['seller'] : ['buyer'];
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    search?: string;
    category?: string;
    seller?: string;
    arrivalOnly?: boolean;
    statusFilter?: 'All' | 'Active' | 'Inactive';
    maxPrice?: number;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  }
): Product[] {
  let result = [...products];

  if (options.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q)
    );
  }

  if (options.category && options.category !== 'All') {
    result = result.filter((p) => p.category === options.category);
  }

  if (options.seller && options.seller !== 'All') {
    result = result.filter((p) => p.sellerName === options.seller);
  }

  if (options.arrivalOnly) {
    result = result.filter((p) => p.isNewArrival);
  }

  if (options.statusFilter && options.statusFilter !== 'All') {
    result = result.filter((p) => p.status === options.statusFilter);
  }

  if (typeof options.maxPrice === 'number' && options.maxPrice > 0) {
    result = result.filter((p) => p.price <= options.maxPrice!);
  }

  switch (options.sort) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.averageRating - a.averageRating);
      break;
    default:
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return result;
}

export function dedupeProductsByImage(products: Product[]): Product[] {
  const seen = new Set<string>();
  const unique: Product[] = [];
  for (const p of products) {
    const key = (p.imageUrl || '').trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(p);
  }
  return unique;
}
