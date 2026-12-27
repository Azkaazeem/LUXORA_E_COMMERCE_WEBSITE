import crypto from 'crypto';
import mongoose from 'mongoose';
import {
  AuditLogModel,
  ContactMessageModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  UserModel,
} from './models.ts';
import { hashPassword } from './auth.ts';
import {
  SEED_PRODUCTS,
  SEED_SELLERS,
  type AuditLogDTO,
  type ContactMessageDTO,
  type NotificationDTO,
  type OrderDTO,
  type OrderItemDTO,
  type OrderStatus,
  type ProductDTO,
  type ProductReview,
  type ProductStatus,
  type SafeUser,
  type SellerStatus,
  type UserRole,
} from './types.ts';

export type DbMode = 'mongodb' | 'local-fallback';

interface InternalUser extends SafeUser {
  passwordHash: string;
  emailVerificationCode: string | null;
  emailVerificationExpires: number | null;
  resetPasswordCode: string | null;
  resetPasswordExpires: number | null;
  cart: { productId: string; quantity: number; color: string }[];
}

class LuxoraDatabase {
  public mode: DbMode = 'local-fallback';
  private users: InternalUser[] = [];
  private products: ProductDTO[] = [];
  private orders: OrderDTO[] = [];
  private notifications: NotificationDTO[] = [];
  private messages: ContactMessageDTO[] = [];
  private auditLogs: AuditLogDTO[] = [];
  private seededLocal = false;
  private initPromise: Promise<void> | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized && (this.mode === 'local-fallback' || mongoose.connection.readyState === 1)) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }
    this.initPromise = this.doInit().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async doInit(): Promise<void> {
    const uri = process.env.MONGODB_URI?.trim();
    if (uri) {
      try {
        if (mongoose.connection.readyState !== 1) {
          const hasDbName = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);
          await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 8000,
            ...(hasDbName ? {} : { dbName: 'luxora' }),
          });
        }
        this.mode = 'mongodb';
        await this.ensureMongoSeeded();
        this.initialized = true;
        console.log(`Luxora DB: connected to MongoDB database "${mongoose.connection.name}"`);
        return;
      } catch (err) {
        console.error(
          'Luxora DB: FAILED to connect to MONGODB_URI — falling back to temporary local memory store. Check MONGODB_URI secret and MongoDB Atlas Network Access (0.0.0.0/0). Error:',
          err instanceof Error ? err.message : String(err)
        );
      }
    } else {
      console.warn(
        'Luxora DB: MONGODB_URI env variable is NOT set — running with temporary local memory store (data will not persist across restarts).'
      );
    }
    this.mode = 'local-fallback';
    await this.ensureLocalSeeded();
    this.initialized = true;
  }

  private async ensureLocalSeeded(): Promise<void> {
    if (this.seededLocal) return;
    this.seededLocal = true;
    const now = new Date().toISOString();

    const sellerMap = new Map<string, { id: string; storeName: string }>();
    for (let i = 0; i < SEED_SELLERS.length; i++) {
      const s = SEED_SELLERS[i];
      const existing = this.users.find((u) => u.email.toLowerCase() === s.email.toLowerCase());
      if (existing) {
        sellerMap.set(s.email.toLowerCase(), { id: existing.id, storeName: existing.storeName });
        continue;
      }
      const id = `seller_seed_${i + 1}`;
      const passwordHash = await hashPassword(crypto.randomBytes(24).toString('hex'));
      const sellerUser: InternalUser = {
        id,
        name: s.name,
        email: s.email.toLowerCase(),
        passwordHash,
        phone: s.phone,
        role: 'seller',
        avatarUrl: '',
        emailVerified: true,
        emailVerificationCode: null,
        emailVerificationExpires: null,
        resetPasswordCode: null,
        resetPasswordExpires: null,
        sellerStatus: 'approved',
        storeName: s.storeName,
        storeDescription: s.storeDescription,
        address: s.address,
        city: s.city,
        province: s.province,
        isSuspended: false,
        wishlist: [],
        cart: [],
        createdAt: new Date(Date.now() - (SEED_SELLERS.length - i) * 86_400_000).toISOString(),
      };
      this.users.push(sellerUser);
      sellerMap.set(s.email.toLowerCase(), { id, storeName: s.storeName });
    }

    const existingTitles = new Set(this.products.map((p) => p.title.toLowerCase()));
    SEED_PRODUCTS.forEach((p, index) => {
      if (existingTitles.has(p.title.toLowerCase())) return;
      const sellerInfo = sellerMap.get(p.sellerEmail.toLowerCase()) || {
        id: 'seller_seed_1',
        storeName: p.sellerName,
      };
      this.products.push({
        id: `prod_${index + 1}`,
        title: p.title,
        description: p.description,
        price: p.price,
        category: p.category,
        imageUrl: p.imageUrl,
        imageName: p.imageName,
        images: p.images && p.images.length > 0 ? p.images.slice(0, 4) : [p.imageUrl],
        videoUrl: p.videoUrl || '',
        videoName: p.videoName || '',
        colors: p.colors,
        stock: p.stock,
        status: p.status,
        isNewArrival: p.isNewArrival,
        sellerId: sellerInfo.id,
        sellerName: sellerInfo.storeName,
        reviews: p.reviews.map((r, rIdx) => ({
          id: `rev_${index + 1}_${rIdx + 1}`,
          userId: `seed_user_${rIdx + 1}`,
          userName: r.userName,
          rating: r.rating,
          comment: r.comment,
          createdAt: now,
        })),
        averageRating:
          p.reviews.length > 0
            ? Number((p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length).toFixed(1))
            : 0,
        createdAt: new Date(Date.now() - index * 1_800_000).toISOString(),
      });
    });
  }

  private async ensureMongoSeeded(): Promise<void> {
    const sellerEmails = SEED_SELLERS.map((s) => s.email.toLowerCase());
    const existingSellerDocs = (await UserModel.find(
      { email: { $in: sellerEmails } },
      { _id: 1, email: 1, storeName: 1 }
    ).lean()) as Record<string, unknown>[];
    const existingSellersByEmail = new Map<string, Record<string, unknown>>();
    for (const d of existingSellerDocs) {
      existingSellersByEmail.set(String(d.email || '').toLowerCase(), d);
    }

    const sellerMap = new Map<string, { id: string; storeName: string }>();
    const sellersToInsert = [];

    for (const s of SEED_SELLERS) {
      const normalizedEmail = s.email.toLowerCase();
      const existingDoc = existingSellersByEmail.get(normalizedEmail);
      if (existingDoc) {
        sellerMap.set(normalizedEmail, {
          id: String(existingDoc._id),
          storeName: String(existingDoc.storeName || s.storeName),
        });
        continue;
      }
      const passwordHash = await hashPassword(crypto.randomBytes(24).toString('hex'));
      sellersToInsert.push({
        name: s.name,
        email: normalizedEmail,
        passwordHash,
        phone: s.phone,
        role: 'seller',
        avatarUrl: '',
        emailVerified: true,
        emailVerificationCode: null,
        emailVerificationExpires: null,
        sellerStatus: 'approved',
        storeName: s.storeName,
        storeDescription: s.storeDescription,
        address: s.address,
        city: s.city,
        province: s.province,
        isSuspended: false,
        wishlist: [],
        cart: [],
      });
    }

    if (sellersToInsert.length > 0) {
      const createdSellers = await UserModel.insertMany(sellersToInsert, { ordered: false });
      for (const created of createdSellers) {
        sellerMap.set(String(created.email).toLowerCase(), {
          id: String(created._id),
          storeName: String(created.storeName),
        });
      }
    }

    const existingDocs = (await ProductModel.find(
      {},
      { _id: 1, title: 1, category: 1, imageUrl: 1, images: 1, sellerId: 1, sellerName: 1 }
    ).lean()) as Record<string, unknown>[];
    const existingByTitle = new Map<string, Record<string, unknown>>();
    for (const d of existingDocs) {
      existingByTitle.set(String(d.title || '').toLowerCase(), d);
    }

    const toInsert = [];
    const updateOps = [];
    for (let idx = 0; idx < SEED_PRODUCTS.length; idx++) {
      const p = SEED_PRODUCTS[idx];
      const sellerInfo = sellerMap.get(p.sellerEmail.toLowerCase());
      const sellerId = sellerInfo?.id || 'luxora_official';
      const sellerName = sellerInfo?.storeName || p.sellerName;
      const existing = existingByTitle.get(p.title.toLowerCase());
      const targetImages = p.images && p.images.length > 0 ? p.images.slice(0, 4) : [p.imageUrl];
      const targetCreatedAt = new Date(Date.now() - idx * 1_800_000);

      if (existing) {
        const existingImages = Array.isArray(existing.images) ? existing.images.map(String) : [];
        const imagesChanged =
          existingImages.length !== targetImages.length ||
          existingImages.some((url, i) => url !== targetImages[i]);
        const needsUpdate =
          existing.category !== p.category ||
          existing.imageUrl !== p.imageUrl ||
          existing.sellerId !== sellerId ||
          existing.sellerName !== sellerName ||
          imagesChanged;

        if (needsUpdate) {
          updateOps.push({
            updateOne: {
              filter: { _id: existing._id },
              update: {
                $set: {
                  category: p.category,
                  imageUrl: p.imageUrl,
                  imageName: p.imageName,
                  images: targetImages,
                  videoUrl: p.videoUrl || '',
                  videoName: p.videoName || '',
                  sellerId,
                  sellerName,
                  createdAt: targetCreatedAt,
                },
              },
            },
          });
        }
        continue;
      }

      toInsert.push({
        title: p.title,
        description: p.description,
        price: p.price,
        category: p.category,
        imageUrl: p.imageUrl,
        imageName: p.imageName,
        images: targetImages,
        videoUrl: p.videoUrl || '',
        videoName: p.videoName || '',
        colors: p.colors,
        stock: p.stock,
        status: p.status,
        isNewArrival: p.isNewArrival,
        sellerId,
        sellerName,
        createdAt: targetCreatedAt,
        reviews: p.reviews.map((r) => ({
          userId: 'seed_customer',
          userName: r.userName,
          rating: r.rating,
          comment: r.comment,
        })),
      });
    }

    if (updateOps.length > 0) {
      await ProductModel.bulkWrite(updateOps, { ordered: false });
    }
    if (toInsert.length > 0) {
      await ProductModel.insertMany(toInsert, { ordered: false });
    }
  }

  private mapMongoUser(doc: Record<string, unknown>): SafeUser {
    const wishlist = Array.isArray(doc.wishlist) ? doc.wishlist.map((id) => String(id)) : [];
    return {
      id: String(doc._id),
      name: String(doc.name || ''),
      email: String(doc.email || ''),
      phone: String(doc.phone || ''),
      role: (doc.role as UserRole) || 'buyer',
      avatarUrl: String(doc.avatarUrl || ''),
      emailVerified: Boolean(doc.emailVerified),
      sellerStatus: (doc.sellerStatus as SellerStatus) || 'none',
      storeName: String(doc.storeName || ''),
      storeDescription: String(doc.storeDescription || ''),
      address: String(doc.address || ''),
      city: String(doc.city || ''),
      province: String(doc.province || 'Sindh'),
      isSuspended: Boolean(doc.isSuspended),
      wishlist,
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  private mapLocalUser(user: InternalUser): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
      emailVerified: user.emailVerified,
      sellerStatus: user.sellerStatus,
      storeName: user.storeName,
      storeDescription: user.storeDescription,
      address: user.address,
      city: user.city,
      province: user.province,
      isSuspended: user.isSuspended,
      wishlist: [...user.wishlist],
      createdAt: user.createdAt,
    };
  }

  private mapMongoProduct(doc: Record<string, unknown>): ProductDTO {
    const rawReviews = Array.isArray(doc.reviews) ? (doc.reviews as Record<string, unknown>[]) : [];
    const reviews: ProductReview[] = rawReviews.map((r) => ({
      id: String(r._id || crypto.randomUUID()),
      userId: String(r.userId || ''),
      userName: String(r.userName || 'Customer'),
      rating: Number(r.rating || 5),
      comment: String(r.comment || ''),
      createdAt: r.createdAt ? new Date(r.createdAt as string).toISOString() : new Date().toISOString(),
    }));
    const avg =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : 0;
    return {
      id: String(doc._id),
      title: String(doc.title || ''),
      description: String(doc.description || ''),
      price: Number(doc.price || 0),
      category: String(doc.category || 'Accessories'),
      imageUrl: String(doc.imageUrl || ''),
      imageName: String(doc.imageName || 'product-image'),
      images:
        Array.isArray(doc.images) && doc.images.length > 0
          ? doc.images.map(String).slice(0, 4)
          : doc.imageUrl
          ? [String(doc.imageUrl)]
          : [],
      videoUrl: String(doc.videoUrl || ''),
      videoName: String(doc.videoName || ''),
      colors: Array.isArray(doc.colors) ? doc.colors.map(String) : ['#4f46e5'],
      stock: Number(doc.stock ?? 0),
      status: (doc.status as ProductStatus) || 'Active',
      isNewArrival: Boolean(doc.isNewArrival),
      sellerId: String(doc.sellerId || 'luxora_official'),
      sellerName: String(doc.sellerName || 'Luxora Official'),
      reviews,
      averageRating: avg,
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  private mapMongoOrder(doc: Record<string, unknown>): OrderDTO {
    const items = Array.isArray(doc.items)
      ? (doc.items as Record<string, unknown>[]).map((item) => ({
          productId: String(item.productId),
          title: String(item.title),
          price: Number(item.price),
          quantity: Number(item.quantity),
          color: String(item.color || ''),
          imageUrl: String(item.imageUrl || ''),
          sellerId: String(item.sellerId || 'luxora_official'),
        }))
      : [];
    return {
      id: String(doc._id),
      orderNumber: String(doc.orderNumber),
      userId: String(doc.userId),
      customerName: String(doc.customerName),
      customerEmail: String(doc.customerEmail),
      phone: String(doc.phone),
      province: String(doc.province),
      city: String(doc.city),
      address: String(doc.address),
      paymentMethod: (doc.paymentMethod as 'COD' | 'Card') || 'COD',
      items,
      subtotal: Number(doc.subtotal),
      deliveryFee: Number(doc.deliveryFee),
      totalAmount: Number(doc.totalAmount),
      status: (doc.status as OrderStatus) || 'Pending',
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  private mapMongoNotification(doc: Record<string, unknown>): NotificationDTO {
    return {
      id: String(doc._id),
      recipientRole: (doc.recipientRole as 'admin' | 'seller' | 'buyer') || 'admin',
      recipientUserId: doc.recipientUserId ? String(doc.recipientUserId) : undefined,
      type: (doc.type as NotificationDTO['type']) || 'system',
      title: String(doc.title || ''),
      message: String(doc.message || ''),
      relatedId: doc.relatedId ? String(doc.relatedId) : undefined,
      read: Boolean(doc.read),
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  private mapMongoMessage(doc: Record<string, unknown>): ContactMessageDTO {
    return {
      id: String(doc._id),
      name: String(doc.name || ''),
      email: String(doc.email || ''),
      subject: String(doc.subject || ''),
      message: String(doc.message || ''),
      status: (doc.status as 'open' | 'resolved') || 'open',
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  private mapMongoAudit(doc: Record<string, unknown>): AuditLogDTO {
    return {
      id: String(doc._id),
      actorId: String(doc.actorId || ''),
      actorName: String(doc.actorName || ''),
      actorEmail: String(doc.actorEmail || ''),
      action: String(doc.action || ''),
      targetType: (doc.targetType as AuditLogDTO['targetType']) || 'system',
      targetId: String(doc.targetId || ''),
      targetLabel: String(doc.targetLabel || ''),
      details: String(doc.details || ''),
      createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
    };
  }

  // ==================== USERS ====================

  async hasAdmin(): Promise<boolean> {
    if (this.mode === 'mongodb') {
      const count = await UserModel.countDocuments({ role: 'admin' });
      return count > 0;
    }
    return this.users.some((u) => u.role === 'admin');
  }

  async findUserByEmailWithSecret(email: string): Promise<{
    user: SafeUser;
    passwordHash: string;
    emailVerificationCode: string | null;
    emailVerificationExpires: number | null;
    resetPasswordCode: string | null;
    resetPasswordExpires: number | null;
  } | null> {
    const normalized = email.trim().toLowerCase();
    if (this.mode === 'mongodb') {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      if (!doc) return null;
      const d = doc as Record<string, unknown>;
      return {
        user: this.mapMongoUser(d),
        passwordHash: String(d.passwordHash || ''),
        emailVerificationCode: d.emailVerificationCode ? String(d.emailVerificationCode) : null,
        emailVerificationExpires: d.emailVerificationExpires
          ? new Date(d.emailVerificationExpires as string).getTime()
          : null,
        resetPasswordCode: d.resetPasswordCode ? String(d.resetPasswordCode) : null,
        resetPasswordExpires: d.resetPasswordExpires
          ? new Date(d.resetPasswordExpires as string).getTime()
          : null,
      };
    }
    const found = this.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) return null;
    return {
      user: this.mapLocalUser(found),
      passwordHash: found.passwordHash,
      emailVerificationCode: found.emailVerificationCode,
      emailVerificationExpires: found.emailVerificationExpires,
      resetPasswordCode: found.resetPasswordCode,
      resetPasswordExpires: found.resetPasswordExpires,
    };
  }

  async findUserById(id: string): Promise<SafeUser | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).lean();
      return doc ? this.mapMongoUser(doc as Record<string, unknown>) : null;
    }
    const found = this.users.find((u) => u.id === id);
    return found ? this.mapLocalUser(found) : null;
  }

  async findUserWithPasswordById(id: string): Promise<{ user: SafeUser; passwordHash: string } | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).lean();
      if (!doc) return null;
      const d = doc as Record<string, unknown>;
      return { user: this.mapMongoUser(d), passwordHash: String(d.passwordHash || '') };
    }
    const found = this.users.find((u) => u.id === id);
    if (!found) return null;
    return { user: this.mapLocalUser(found), passwordHash: found.passwordHash };
  }

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    phone: string;
    role: UserRole;
    avatarUrl?: string;
    emailVerified: boolean;
    emailVerificationCode?: string | null;
    emailVerificationExpires?: number | null;
    sellerStatus: SellerStatus;
    storeName?: string;
    storeDescription?: string;
  }): Promise<SafeUser> {
    const email = input.email.trim().toLowerCase();
    if (this.mode === 'mongodb') {
      const created = await UserModel.create({
        name: input.name,
        email,
        passwordHash: input.passwordHash,
        phone: input.phone,
        role: input.role,
        avatarUrl: input.avatarUrl || '',
        emailVerified: input.emailVerified,
        emailVerificationCode: input.emailVerificationCode ?? null,
        emailVerificationExpires: input.emailVerificationExpires
          ? new Date(input.emailVerificationExpires)
          : null,
        sellerStatus: input.sellerStatus,
        storeName: input.storeName || '',
        storeDescription: input.storeDescription || '',
        isSuspended: false,
        wishlist: [],
        cart: [],
      });
      return this.mapMongoUser(created.toObject() as Record<string, unknown>);
    }

    const user: InternalUser = {
      id: `usr_${crypto.randomUUID().slice(0, 8)}`,
      name: input.name,
      email,
      passwordHash: input.passwordHash,
      phone: input.phone,
      role: input.role,
      avatarUrl: input.avatarUrl || '',
      emailVerified: input.emailVerified,
      emailVerificationCode: input.emailVerificationCode ?? null,
      emailVerificationExpires: input.emailVerificationExpires ?? null,
      resetPasswordCode: null,
      resetPasswordExpires: null,
      sellerStatus: input.sellerStatus,
      storeName: input.storeName || '',
      storeDescription: input.storeDescription || '',
      address: '',
      city: '',
      province: 'Sindh',
      isSuspended: false,
      wishlist: [],
      cart: [],
      createdAt: new Date().toISOString(),
    };
    this.users.unshift(user);
    return this.mapLocalUser(user);
  }

  async updateUser(
    id: string,
    updates: Partial<{
      name: string;
      phone: string;
      avatarUrl: string;
      address: string;
      city: string;
      province: string;
      storeName: string;
      storeDescription: string;
      role: UserRole;
      emailVerified: boolean;
      emailVerificationCode: string | null;
      emailVerificationExpires: number | null;
      resetPasswordCode: string | null;
      resetPasswordExpires: number | null;
      passwordHash: string;
      sellerStatus: SellerStatus;
      isSuspended: boolean;
    }>
  ): Promise<SafeUser | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const mongoUpdate: Record<string, unknown> = { ...updates };
      if ('emailVerificationExpires' in updates) {
        mongoUpdate.emailVerificationExpires = updates.emailVerificationExpires
          ? new Date(updates.emailVerificationExpires)
          : null;
      }
      if ('resetPasswordExpires' in updates) {
        mongoUpdate.resetPasswordExpires = updates.resetPasswordExpires
          ? new Date(updates.resetPasswordExpires)
          : null;
      }
      const doc = await UserModel.findByIdAndUpdate(id, { $set: mongoUpdate }, { new: true }).lean();
      return doc ? this.mapMongoUser(doc as Record<string, unknown>) : null;
    }

    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.users[idx] = { ...this.users[idx], ...updates };
    return this.mapLocalUser(this.users[idx]);
  }

  async listUsers(): Promise<SafeUser[]> {
    if (this.mode === 'mongodb') {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => this.mapMongoUser(d as Record<string, unknown>));
    }
    return this.users.map((u) => this.mapLocalUser(u));
  }

  async deleteUser(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await UserModel.findByIdAndDelete(id);
      return Boolean(res);
    }
    const before = this.users.length;
    this.users = this.users.filter((u) => u.id !== id);
    return this.users.length < before;
  }

  // ==================== CART & WISHLIST ====================

  async getCart(userId: string): Promise<{ productId: string; quantity: number; color: string; product: ProductDTO }[]> {
    let rawCart: { productId: string; quantity: number; color: string }[] = [];
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(userId)) return [];
      const user = (await UserModel.findById(userId).lean()) as Record<string, unknown> | null;
      if (!user || !Array.isArray(user.cart)) return [];
      rawCart = user.cart.map((c: Record<string, unknown>) => ({
        productId: String(c.productId),
        quantity: Number(c.quantity || 1),
        color: String(c.color || ''),
      }));
    } else {
      const user = this.users.find((u) => u.id === userId);
      if (!user) return [];
      rawCart = user.cart;
    }

    const enriched: { productId: string; quantity: number; color: string; product: ProductDTO }[] = [];
    for (const item of rawCart) {
      const prod = await this.getProductById(item.productId);
      if (prod && prod.status === 'Active') {
        enriched.push({
          productId: item.productId,
          quantity: item.quantity,
          color: item.color || prod.colors[0] || '',
          product: prod,
        });
      }
    }
    return enriched;
  }

  async setCart(userId: string, items: { productId: string; quantity: number; color: string }[]): Promise<void> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(userId)) return;
      await UserModel.findByIdAndUpdate(userId, { $set: { cart: items } });
      return;
    }
    const user = this.users.find((u) => u.id === userId);
    if (user) {
      user.cart = items;
    }
  }

  async toggleWishlist(userId: string, productId: string, add: boolean): Promise<string[]> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(productId)) return [];
      const update = add
        ? { $addToSet: { wishlist: productId } }
        : { $pull: { wishlist: productId } };
      const doc = (await UserModel.findByIdAndUpdate(userId, update, { new: true }).lean()) as Record<
        string,
        unknown
      > | null;
      return doc && Array.isArray(doc.wishlist) ? doc.wishlist.map(String) : [];
    }
    const user = this.users.find((u) => u.id === userId);
    if (!user) return [];
    if (add) {
      if (!user.wishlist.includes(productId)) user.wishlist.push(productId);
    } else {
      user.wishlist = user.wishlist.filter((id) => id !== productId);
    }
    return [...user.wishlist];
  }

  // ==================== PRODUCTS ====================

  async listProducts(filters?: {
    search?: string;
    category?: string;
    sort?: string;
    arrivalOnly?: boolean;
    includeInactive?: boolean;
    sellerId?: string;
  }): Promise<ProductDTO[]> {
    let items: ProductDTO[] = [];
    if (this.mode === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (!filters?.includeInactive) query.status = 'Active';
      if (filters?.sellerId) query.sellerId = filters.sellerId;
      const docs = await ProductModel.find(query).sort({ createdAt: -1 }).lean();
      items = docs.map((d) => this.mapMongoProduct(d as Record<string, unknown>));
    } else {
      items = this.products.filter((p) => {
        if (!filters?.includeInactive && p.status !== 'Active') return false;
        if (filters?.sellerId && p.sellerId !== filters.sellerId) return false;
        return true;
      });
    }

    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sellerName.toLowerCase().includes(q)
      );
    }
    if (filters?.category && filters.category !== 'All') {
      items = items.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
    }
    if (filters?.arrivalOnly) {
      items = items.filter((p) => p.isNewArrival);
    }

    switch (filters?.sort) {
      case 'price_asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        items.sort((a, b) => b.averageRating - a.averageRating);
        break;
      default:
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return items;
  }

  async getProductById(id: string): Promise<ProductDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ProductModel.findById(id).lean();
      return doc ? this.mapMongoProduct(doc as Record<string, unknown>) : null;
    }
    return this.products.find((p) => p.id === id) || null;
  }

  async createProduct(input: Omit<ProductDTO, 'id' | 'reviews' | 'averageRating' | 'createdAt'>): Promise<ProductDTO> {
    if (this.mode === 'mongodb') {
      const doc = await ProductModel.create({
        ...input,
        reviews: [],
      });
      return this.mapMongoProduct(doc.toObject() as Record<string, unknown>);
    }
    const created: ProductDTO = {
      ...input,
      id: `prod_${crypto.randomUUID().slice(0, 8)}`,
      reviews: [],
      averageRating: 0,
      createdAt: new Date().toISOString(),
    };
    this.products.unshift(created);
    return created;
  }

  async updateProduct(
    id: string,
    updates: Partial<
      Pick<
        ProductDTO,
        | 'title'
        | 'description'
        | 'price'
        | 'category'
        | 'imageUrl'
        | 'imageName'
        | 'images'
        | 'videoUrl'
        | 'videoName'
        | 'colors'
        | 'stock'
        | 'status'
        | 'isNewArrival'
      >
    >
  ): Promise<ProductDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ProductModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
      return doc ? this.mapMongoProduct(doc as Record<string, unknown>) : null;
    }
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.products[idx] = { ...this.products[idx], ...updates };
    return this.products[idx];
  }

  async deleteProduct(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await ProductModel.findByIdAndDelete(id);
      return Boolean(res);
    }
    const before = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    return this.products.length < before;
  }

  async addReview(
    productId: string,
    review: { userId: string; userName: string; rating: number; comment: string }
  ): Promise<ProductDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(productId)) return null;
      const doc = await ProductModel.findByIdAndUpdate(
        productId,
        { $push: { reviews: review } },
        { new: true }
      ).lean();
      return doc ? this.mapMongoProduct(doc as Record<string, unknown>) : null;
    }
    const idx = this.products.findIndex((p) => p.id === productId);
    if (idx === -1) return null;
    const newRev: ProductReview = {
      id: `rev_${crypto.randomUUID().slice(0, 8)}`,
      ...review,
      createdAt: new Date().toISOString(),
    };
    const nextReviews = [newRev, ...this.products[idx].reviews];
    const avg = Number((nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length).toFixed(1));
    this.products[idx] = {
      ...this.products[idx],
      reviews: nextReviews,
      averageRating: avg,
    };
    return this.products[idx];
  }

  async decrementStock(productId: string, quantity: number): Promise<void> {
    const product = await this.getProductById(productId);
    if (!product) return;
    const nextStock = Math.max(0, product.stock - quantity);
    await this.updateProduct(productId, { stock: nextStock });
  }

  async incrementStock(productId: string, quantity: number): Promise<void> {
    const product = await this.getProductById(productId);
    if (!product) return;
    await this.updateProduct(productId, { stock: product.stock + quantity });
  }

  // ==================== ORDERS ====================

  async createOrder(input: Omit<OrderDTO, 'id' | 'createdAt'>): Promise<OrderDTO> {
    if (this.mode === 'mongodb') {
      const doc = await OrderModel.create(input);
      return this.mapMongoOrder(doc.toObject() as Record<string, unknown>);
    }
    const created: OrderDTO = {
      ...input,
      id: `ord_${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.orders.unshift(created);
    return created;
  }

  async listOrders(filter?: { userId?: string; sellerId?: string }): Promise<OrderDTO[]> {
    let orders: OrderDTO[] = [];
    if (this.mode === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (filter?.userId) query.userId = filter.userId;
      if (filter?.sellerId) query['items.sellerId'] = filter.sellerId;
      const docs = await OrderModel.find(query).sort({ createdAt: -1 }).lean();
      orders = docs.map((d) => this.mapMongoOrder(d as Record<string, unknown>));
    } else {
      orders = this.orders.filter((o) => {
        if (filter?.userId && o.userId !== filter.userId) return false;
        if (filter?.sellerId && !o.items.some((i: OrderItemDTO) => i.sellerId === filter.sellerId)) {
          return false;
        }
        return true;
      });
    }
    return orders;
  }

  async getOrderById(id: string): Promise<OrderDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await OrderModel.findById(id).lean();
      return doc ? this.mapMongoOrder(doc as Record<string, unknown>) : null;
    }
    return this.orders.find((o) => o.id === id) || null;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<OrderDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await OrderModel.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
      return doc ? this.mapMongoOrder(doc as Record<string, unknown>) : null;
    }
    const idx = this.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    this.orders[idx] = { ...this.orders[idx], status };
    return this.orders[idx];
  }

  async deleteOrder(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await OrderModel.findByIdAndDelete(id);
      return Boolean(res);
    }
    const before = this.orders.length;
    this.orders = this.orders.filter((o) => o.id !== id);
    return this.orders.length < before;
  }

  // ==================== NOTIFICATIONS ====================

  async createNotification(input: Omit<NotificationDTO, 'id' | 'read' | 'createdAt'>): Promise<NotificationDTO> {
    if (this.mode === 'mongodb') {
      const doc = await NotificationModel.create({ ...input, read: false });
      return this.mapMongoNotification(doc.toObject() as Record<string, unknown>);
    }
    const created: NotificationDTO = {
      ...input,
      id: `ntf_${crypto.randomUUID().slice(0, 8)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.notifications.unshift(created);
    return created;
  }

  async listNotifications(filter: { recipientRole?: 'admin' | 'seller' | 'buyer'; recipientUserId?: string }): Promise<NotificationDTO[]> {
    if (this.mode === 'mongodb') {
      const query: Record<string, unknown> = {};
      if (filter.recipientRole) query.recipientRole = filter.recipientRole;
      if (filter.recipientUserId) query.recipientUserId = filter.recipientUserId;
      const docs = await NotificationModel.find(query).sort({ createdAt: -1 }).limit(100).lean();
      return docs.map((d) => this.mapMongoNotification(d as Record<string, unknown>));
    }
    return this.notifications.filter((n) => {
      if (filter.recipientRole && n.recipientRole !== filter.recipientRole) return false;
      if (filter.recipientUserId && n.recipientUserId !== filter.recipientUserId) return false;
      return true;
    });
  }

  async markNotificationRead(id: string): Promise<void> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return;
      await NotificationModel.findByIdAndUpdate(id, { $set: { read: true } });
      return;
    }
    const n = this.notifications.find((item) => item.id === id);
    if (n) n.read = true;
  }

  async markAllNotificationsRead(filter: { recipientRole?: 'admin' | 'seller' | 'buyer'; recipientUserId?: string }): Promise<void> {
    if (this.mode === 'mongodb') {
      const query: Record<string, unknown> = { read: false };
      if (filter.recipientRole) query.recipientRole = filter.recipientRole;
      if (filter.recipientUserId) query.recipientUserId = filter.recipientUserId;
      await NotificationModel.updateMany(query, { $set: { read: true } });
      return;
    }
    for (const n of this.notifications) {
      if (filter.recipientRole && n.recipientRole !== filter.recipientRole) continue;
      if (filter.recipientUserId && n.recipientUserId !== filter.recipientUserId) continue;
      n.read = true;
    }
  }

  // ==================== CONTACT MESSAGES ====================

  async createMessage(input: Omit<ContactMessageDTO, 'id' | 'status' | 'createdAt'>): Promise<ContactMessageDTO> {
    if (this.mode === 'mongodb') {
      const doc = await ContactMessageModel.create({ ...input, status: 'open' });
      return this.mapMongoMessage(doc.toObject() as Record<string, unknown>);
    }
    const created: ContactMessageDTO = {
      ...input,
      id: `msg_${crypto.randomUUID().slice(0, 8)}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    this.messages.unshift(created);
    return created;
  }

  async listMessages(): Promise<ContactMessageDTO[]> {
    if (this.mode === 'mongodb') {
      const docs = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => this.mapMongoMessage(d as Record<string, unknown>));
    }
    return [...this.messages];
  }

  async updateMessageStatus(id: string, status: 'open' | 'resolved'): Promise<ContactMessageDTO | null> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ContactMessageModel.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
      return doc ? this.mapMongoMessage(doc as Record<string, unknown>) : null;
    }
    const idx = this.messages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    this.messages[idx] = { ...this.messages[idx], status };
    return this.messages[idx];
  }

  async deleteMessage(id: string): Promise<boolean> {
    if (this.mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await ContactMessageModel.findByIdAndDelete(id);
      return Boolean(res);
    }
    const before = this.messages.length;
    this.messages = this.messages.filter((m) => m.id !== id);
    return this.messages.length < before;
  }

  // ==================== AUDIT LOGS ====================

  async logAudit(entry: Omit<AuditLogDTO, 'id' | 'createdAt'>): Promise<void> {
    if (this.mode === 'mongodb') {
      await AuditLogModel.create(entry);
      return;
    }
    this.auditLogs.unshift({
      ...entry,
      id: `aud_${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    });
  }

  async listAuditLogs(): Promise<AuditLogDTO[]> {
    if (this.mode === 'mongodb') {
      const docs = await AuditLogModel.find().sort({ createdAt: -1 }).limit(100).lean();
      return docs.map((d) => this.mapMongoAudit(d as Record<string, unknown>));
    }
    return [...this.auditLogs];
  }
}

export const db = new LuxoraDatabase();
