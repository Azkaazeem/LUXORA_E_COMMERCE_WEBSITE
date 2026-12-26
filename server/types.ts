export type UserRole = 'buyer' | 'seller' | 'admin';
export type SellerStatus = 'none' | 'pending_approval' | 'approved' | 'rejected' | 'suspended';
export type ProductStatus = 'Active' | 'Inactive';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string;
  emailVerified: boolean;
  sellerStatus: SellerStatus;
  storeName: string;
  storeDescription: string;
  address: string;
  city: string;
  province: string;
  isSuspended: boolean;
  wishlist: string[];
  createdAt: string;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductDTO {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  imageName: string;
  colors: string[];
  stock: number;
  status: ProductStatus;
  isNewArrival: boolean;
  sellerId: string;
  sellerName: string;
  reviews: ProductReview[];
  averageRating: number;
  createdAt: string;
}

export interface OrderItemDTO {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  color: string;
  imageUrl: string;
  sellerId: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  paymentMethod: 'COD' | 'Card';
  items: OrderItemDTO[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface NotificationDTO {
  id: string;
  recipientRole: 'admin' | 'seller' | 'buyer';
  recipientUserId?: string;
  type: 'seller_request' | 'seller_verified' | 'seller_decision' | 'new_order' | 'order_update' | 'contact_message' | 'system';
  title: string;
  message: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface ContactMessageDTO {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AuditLogDTO {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: 'product' | 'user' | 'order' | 'message' | 'system';
  targetId: string;
  targetLabel: string;
  details: string;
  createdAt: string;
}

export const DELIVERY_FEE = 140;
export const DOUBLE_CONFIRM_PHRASE = 'yes confirm';
export const PRODUCT_CATEGORIES = [
  'Bags',
  'Shoes',
  'Watches',
  'Accessories',
  'Electronics',
  'Home Living',
  'Apparel',
] as const;

export const SEED_PRODUCTS = [
  {
    title: 'Minimal Urban Backpack',
    description: 'Water-resistant matte canvas backpack with padded 16-inch laptop compartment, magnetic flap buckle, and ergonomic shoulder straps crafted for everyday commuting.',
    price: 4850,
    category: 'Bags',
    imageUrl: '/assets/products/minimal-backpack.svg',
    imageName: 'minimal-backpack.svg',
    colors: ['#1e293b', '#4f46e5', '#64748b'],
    stock: 28,
    status: 'Active' as ProductStatus,
    isNewArrival: true,
    sellerName: 'Luxora Official',
    reviews: [
      {
        userName: 'Hamza Tariq',
        rating: 5,
        comment: 'Very clean silhouette and sturdy zippers. Holds my laptop and charger comfortably.',
      },
    ],
  },
  {
    title: 'Chrono Obsidian Smart Watch',
    description: 'Sleek anodized bezel smart watch featuring all-day heart rate monitoring, crisp OLED glass display, IP68 water resistance, and 10-day battery life.',
    price: 8900,
    category: 'Watches',
    imageUrl: '/assets/aistudio/4_7f51bebf.jpg',
    imageName: 'chrono-smart-watch.jpg',
    colors: ['#0f172a', '#334155', '#94a3b8'],
    stock: 19,
    status: 'Active' as ProductStatus,
    isNewArrival: true,
    sellerName: 'Luxora Official',
    reviews: [
      {
        userName: 'Ayesha Malik',
        rating: 5,
        comment: 'Looks remarkably sleek on the wrist and the strap is super comfortable.',
      },
    ],
  },
  {
    title: 'Aero Performance Running Shoes',
    description: 'Breathable engineered knit running shoes with responsive foam midsole cushioning, heel air support, and high-grip rubber outsole for urban runs.',
    price: 6450,
    category: 'Shoes',
    imageUrl: '/assets/products/running-shoes.svg',
    imageName: 'running-shoes.svg',
    colors: ['#4f46e5', '#1e1b4b', '#e2e8f0'],
    stock: 34,
    status: 'Active' as ProductStatus,
    isNewArrival: true,
    sellerName: 'Luxora Official',
    reviews: [
      {
        userName: 'Usman Raza',
        rating: 4,
        comment: 'Lightweight and supportive right out of the box.',
      },
    ],
  },
  {
    title: 'Studio Wireless Headphones',
    description: 'Active noise-canceling over-ear wireless headphones tuned for warm balanced sound, plush memory-foam ear cushions, and 38-hour USB-C playback.',
    price: 11200,
    category: 'Electronics',
    imageUrl: '/assets/products/wireless-headphones.svg',
    imageName: 'wireless-headphones.svg',
    colors: ['#1e293b', '#475569', '#4f46e5'],
    stock: 15,
    status: 'Active' as ProductStatus,
    isNewArrival: false,
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Structured Leather Tote',
    description: 'Full-grain textured vegan leather tote with reinforced brass hardware, interior zip pocket, and balanced shoulder drop tailored for office and travel.',
    price: 5600,
    category: 'Bags',
    imageUrl: '/assets/products/leather-tote.svg',
    imageName: 'leather-tote.svg',
    colors: ['#78350f', '#0f172a', '#4f46e5'],
    stock: 22,
    status: 'Active' as ProductStatus,
    isNewArrival: false,
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Architectural Ceramic Lamp',
    description: 'Hand-finished matte ceramic table lamp paired with a brushed brass collar and deep indigo linen shade casting warm diffused evening light.',
    price: 7300,
    category: 'Home Living',
    imageUrl: '/assets/products/desk-lamp.svg',
    imageName: 'desk-lamp.svg',
    colors: ['#4f46e5', '#f8fafc', '#1e293b'],
    stock: 12,
    status: 'Active' as ProductStatus,
    isNewArrival: true,
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Classic Polarized Sunglasses',
    description: 'UV400 polarized lenses housed in sculpted matte acetate frames with spring hinges for glare-free comfort on bright city afternoons.',
    price: 3400,
    category: 'Accessories',
    imageUrl: '/assets/products/sunglasses.svg',
    imageName: 'sunglasses.svg',
    colors: ['#0f172a', '#312e81', '#78350f'],
    stock: 40,
    status: 'Active' as ProductStatus,
    isNewArrival: false,
    sellerName: 'Luxora Official',
    reviews: [],
  },
];
