import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '' },
    role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer' },
    avatarUrl: { type: String, default: '' },
    emailVerified: { type: Boolean, default: true },
    emailVerificationCode: { type: String, default: null },
    emailVerificationExpires: { type: Date, default: null },
    resetPasswordCode: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    sellerStatus: {
      type: String,
      enum: ['none', 'pending_approval', 'approved', 'rejected', 'suspended'],
      default: 'none',
    },
    storeName: { type: String, default: '' },
    storeDescription: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    province: { type: String, default: 'Sindh' },
    isSuspended: { type: Boolean, default: false },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    cart: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
        color: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

const ReviewSchema = new Schema(
  {
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const ProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, default: 'Accessories' },
    imageUrl: { type: String, required: true },
    imageName: { type: String, default: 'product-image' },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: '' },
    videoName: { type: String, default: '' },
    colors: { type: [String], default: ['#4f46e5'] },
    stock: { type: Number, required: true, min: 0, default: 10 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    isNewArrival: { type: Boolean, default: false },
    sellerId: { type: String, required: true },
    sellerName: { type: String, required: true },
    reviews: { type: [ReviewSchema], default: [] },
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    color: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    sellerId: { type: String, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    phone: { type: String, required: true },
    province: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    paymentMethod: { type: String, enum: ['COD', 'Card'], default: 'COD' },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

const NotificationSchema = new Schema(
  {
    recipientRole: { type: String, enum: ['admin', 'seller', 'buyer'], required: true },
    recipientUserId: { type: String, default: null },
    type: {
      type: String,
      enum: [
        'seller_request',
        'seller_verified',
        'seller_decision',
        'new_order',
        'order_update',
        'contact_message',
        'system',
      ],
      default: 'system',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    relatedId: { type: String, default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  },
  { timestamps: true }
);

const AuditLogSchema = new Schema(
  {
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorEmail: { type: String, required: true },
    action: { type: String, required: true },
    targetType: {
      type: String,
      enum: ['product', 'user', 'order', 'message', 'system'],
      required: true,
    },
    targetId: { type: String, required: true },
    targetLabel: { type: String, required: true },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const OrderModel = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const NotificationModel =
  mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
export const AuditLogModel = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
