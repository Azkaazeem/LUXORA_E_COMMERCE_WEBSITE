export type UserRole = 'buyer' | 'seller' | 'admin';
export type SellerStatus = 'none' | 'pending_approval' | 'approved' | 'rejected' | 'suspended';
export type ProductStatus = 'Active' | 'Inactive';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type AppPage =
  | 'home'
  | 'products'
  | 'detail'
  | 'about'
  | 'contact'
  | 'login'
  | 'signup'
  | 'forgot'
  | 'checkout'
  | 'buyer-dashboard'
  | 'seller-dashboard'
  | 'admin-dashboard';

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

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  imageName: string;
  images?: string[];
  videoUrl?: string;
  videoName?: string;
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

export interface CartItem {
  productId: string;
  quantity: number;
  color: string;
  product: Product;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  color: string;
  imageUrl: string;
  sellerId: string;
}

export interface Order {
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
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: 'admin' | 'seller' | 'buyer';
  recipientUserId?: string;
  type:
    | 'seller_request'
    | 'seller_verified'
    | 'seller_decision'
    | 'new_order'
    | 'order_update'
    | 'contact_message'
    | 'system';
  title: string;
  message: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AuditLog {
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

export interface AdminOverviewStats {
  revenue: number;
  totalOrders: number;
  totalProducts: number;
  activeProducts: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellers: number;
  unreadNotifications: number;
  openMessages: number;
}

export interface HealthInfo {
  ok: boolean;
  dbMode: 'mongodb' | 'local-fallback';
  hasAdmin: boolean;
  cloudinaryConfigured: boolean;
  smtpConfigured: boolean;
  adminSetupCodeConfigured: boolean;
}
