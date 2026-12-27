import 'dotenv/config';
import express, { type NextFunction, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { db } from './server/db.ts';
import {
  clearSessionCookie,
  comparePassword,
  extractToken,
  generateSixDigitCode,
  hasDoubleConfirmHeader,
  hashPassword,
  passesCsrfCheck,
  sanitizeImageUrl,
  sanitizeVideoUrl,
  setSessionCookie,
  signToken,
  verifyToken,
  type AuthedRequest,
} from './server/auth.ts';
import {
  isCloudinaryConfigured,
  isSmtpConfigured,
  sendMailIfConfigured,
  uploadImageAsset,
  uploadVideoAsset,
} from './server/storage.ts';
import {
  DELIVERY_FEE,
  type OrderItemDTO,
  type OrderStatus,
  type SellerStatus,
  type UserRole,
} from './server/types.ts';
import { validateEmailWithMx, validatePhoneNumber } from './server/validation.ts';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadAvatar = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

const uploadVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const isVercel = Boolean(process.env.VERCEL);

async function ensureDbReady(): Promise<void> {
  await db.init();
}

// Serve uploaded local fallback images safely (skipped on Vercel read-only filesystem)
const uploadsPath = path.resolve(process.cwd(), 'public', 'uploads');
if (!isVercel) {
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsPath));
}

app.use('/api', async (_req, res, next) => {
  try {
    await ensureDbReady();
    next();
  } catch (err) {
    console.error('Database initialization error:', err);
    res.status(500).json({ error: 'Database initialization failed. Please try again.' });
  }
});

// ==================== AUTH MIDDLEWARE ====================

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const { token, source } = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  if (!passesCsrfCheck(req, source)) {
    res.status(403).json({ error: 'Request verification failed.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  const user = await db.findUserById(payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  if (user.isSuspended) {
    res.status(403).json({ error: 'This account has been suspended by the administrator.' });
    return;
  }
  req.user = user;
  next();
}

function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}

function requireDoubleConfirm(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!hasDoubleConfirmHeader(req)) {
    res.status(400).json({
      error: 'Double confirmation required. Please type "yes confirm" to authorize this action.',
    });
    return;
  }
  next();
}

// ==================== VALIDATION SCHEMAS ====================

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(100),
  phone: z.string().trim().min(7).max(20),
  role: z.enum(['buyer', 'seller']).default('buyer'),
  storeName: z.string().trim().max(100).optional(),
  storeDescription: z.string().trim().max(400).optional(),
  avatarUrl: z.string().trim().max(1000).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const productSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(2000),
  price: z.coerce.number().min(1).max(10_000_000),
  category: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().max(1000).optional(),
  imageName: z.string().trim().max(160).optional(),
  images: z.array(z.string().trim().min(1).max(1000)).max(4, 'Maximum 4 images allowed per product.').optional(),
  videoUrl: z.string().trim().max(1000).optional().default(''),
  videoName: z.string().trim().max(160).optional().default(''),
  colors: z.array(z.string().trim().max(30)).min(1).max(8),
  stock: z.coerce.number().int().min(0).max(100_000).default(10),
  status: z.enum(['Active', 'Inactive']).default('Active'),
  isNewArrival: z.boolean().default(false),
});

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  province: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(400),
  paymentMethod: z.enum(['COD']).default('COD'),
  buyNowItem: z
    .object({
      productId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).max(50),
      color: z.string().max(30).optional(),
    })
    .optional(),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5).max(2000),
});

// ==================== HEALTH & CONFIG ====================

app.get('/api/health', async (_req, res) => {
  const hasAdmin = await db.hasAdmin();
  res.json({
    ok: true,
    dbMode: db.mode,
    mongoConfigured: Boolean(process.env.MONGODB_URI?.trim()),
    hasAdmin,
    cloudinaryConfigured: isCloudinaryConfigured(),
    smtpConfigured: isSmtpConfigured(),
    adminSetupCodeConfigured: Boolean(process.env.ADMIN_SETUP_CODE?.trim()),
  });
});

// ==================== AUTH ROUTES ====================

function sanitizeAvatarUrl(url: string | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function maybeParseAvatarUpload(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.is('multipart/form-data')) {
    next();
    return;
  }
  uploadAvatar.single('avatar')(req, res, (err) => {
    if (err) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Profile photo must be 2 MB or smaller.'
          : err.message || 'Could not process profile photo.';
      res.status(400).json({ error: msg });
      return;
    }
    next();
  });
}

app.post('/api/auth/register', maybeParseAvatarUpload, async (req: AuthedRequest, res) => {
  const rawRole = String(req.body?.role || 'buyer').toLowerCase();
  if (rawRole === 'admin') {
    res.status(403).json({
      error: 'Admin accounts cannot be created through public registration.',
    });
    return;
  }

  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }

  const data = parsed.data;
  const emailValidationError = await validateEmailWithMx(data.email);
  if (emailValidationError) {
    res.status(400).json({ error: emailValidationError });
    return;
  }
  const phoneValidationError = validatePhoneNumber(data.phone);
  if (phoneValidationError) {
    res.status(400).json({ error: phoneValidationError });
    return;
  }

  const existing = await db.findUserByEmailWithSecret(data.email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  let finalAvatarUrl = sanitizeAvatarUrl(data.avatarUrl);
  if (req.file) {
    try {
      const uploaded = await uploadImageAsset(req.file.buffer, req.file.mimetype, req.file.originalname);
      finalAvatarUrl = uploaded.url;
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Profile photo upload failed. Please choose a valid image.',
      });
      return;
    }
  }

  const passwordHash = await hashPassword(data.password);
  const isSeller = data.role === 'seller';
  const verificationCode = generateSixDigitCode();
  const verificationExpires = Date.now() + 30 * 60 * 1000;

  const user = await db.createUser({
    name: data.name,
    email: data.email,
    passwordHash,
    phone: data.phone,
    role: data.role,
    avatarUrl: finalAvatarUrl,
    emailVerified: false,
    emailVerificationCode: verificationCode,
    emailVerificationExpires: verificationExpires,
    sellerStatus: isSeller ? 'pending_approval' : 'none',
    storeName: isSeller ? data.storeName || `${data.name}'s Store` : '',
    storeDescription: isSeller ? data.storeDescription || '' : '',
  });

  const smtpConfigured = isSmtpConfigured();
  let emailSent = false;
  let verificationWarning: string | undefined;

  if (smtpConfigured) {
    try {
      const mailResult = await sendMailIfConfigured({
        to: user.email,
        subject: isSeller
          ? 'Verify your Luxora Seller Account'
          : 'Verify your Luxora Account',
        text: `Your Luxora verification code is ${verificationCode}. It expires in 30 minutes.`,
        html: `<div style="font-family:sans-serif"><h2>Verify your Luxora Email</h2><p>Use this 6-digit code to verify your email address (${user.email}):</p><h1 style="color:#4f46e5;letter-spacing:6px">${verificationCode}</h1><p>This code expires in 30 minutes.${
          isSeller
            ? ' After verification, an admin will review and approve your store.'
            : ' Once verified, you can place orders on Luxora.'
        }</p></div>`,
      });
      emailSent = mailResult.sent;
    } catch (err) {
      console.warn(
        '[auth/register] Verification email delivery failed:',
        err instanceof Error ? err.message : err
      );
      verificationWarning =
        'We could not deliver the verification email right now. Please make sure your email address exists and can receive messages, then click Resend Code.';
    }
  }

  if (isSeller) {
    await db.createNotification({
      recipientRole: 'admin',
      type: 'seller_request',
      title: 'New Seller Approval Request',
      message: `${user.name} (${user.email}) registered store "${user.storeName}" and must verify their email before admin approval.`,
      relatedId: user.id,
    });
  }

  const token = signToken(user);
  setSessionCookie(req, res, token);

  res.status(201).json({
    token,
    user,
    verificationSent: emailSent,
    verificationWarning,
    devVerificationCode: !smtpConfigured ? verificationCode : undefined,
  });
});

app.post('/api/auth/verify-email', requireAuth, async (req: AuthedRequest, res) => {
  const code = String(req.body?.code || '').trim();
  if (!code || code.length !== 6) {
    res.status(400).json({ error: 'Please enter a valid 6-digit verification code.' });
    return;
  }

  const record = await db.findUserByEmailWithSecret(req.user!.email);
  if (!record) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (record.user.emailVerified) {
    res.json({ user: record.user, message: 'Email is already verified.' });
    return;
  }
  if (
    !record.emailVerificationCode ||
    record.emailVerificationCode !== code ||
    !record.emailVerificationExpires ||
    Date.now() > record.emailVerificationExpires
  ) {
    res.status(400).json({ error: 'Invalid or expired verification code.' });
    return;
  }

  const updated = await db.updateUser(record.user.id, {
    emailVerified: true,
    emailVerificationCode: null,
    emailVerificationExpires: null,
  });

  if (updated && updated.role === 'seller') {
    await db.createNotification({
      recipientRole: 'admin',
      type: 'seller_verified',
      title: 'Seller Email Verified — Ready for Review',
      message: `${updated.name} (${updated.email}) verified their email for "${updated.storeName}". You can now approve or reject their seller account.`,
      relatedId: updated.id,
    });
  }

  res.json({ user: updated, message: 'Email verified successfully.' });
});

app.post('/api/auth/resend-verification', requireAuth, async (req: AuthedRequest, res) => {
  if (req.user!.emailVerified) {
    res.json({ message: 'Email is already verified.' });
    return;
  }
  const code = generateSixDigitCode();
  await db.updateUser(req.user!.id, {
    emailVerificationCode: code,
    emailVerificationExpires: Date.now() + 30 * 60 * 1000,
  });
  const smtpConfigured = isSmtpConfigured();
  let emailSent = false;
  if (smtpConfigured) {
    try {
      const mailResult = await sendMailIfConfigured({
        to: req.user!.email,
        subject: 'Your new Luxora verification code',
        text: `Your new Luxora verification code is ${code}. It expires in 30 minutes.`,
        html: `<p>Your new Luxora verification code is <strong style="font-size:20px;color:#4f46e5">${code}</strong>. It expires in 30 minutes.</p>`,
      });
      emailSent = mailResult.sent;
    } catch (err) {
      console.warn(
        '[auth/resend-verification] Email delivery failed:',
        err instanceof Error ? err.message : err
      );
      res.status(502).json({
        error:
          'Could not deliver the verification email. Please check that your email address exists and can receive messages.',
      });
      return;
    }
  }

  res.json({
    message: emailSent
      ? `Verification code sent to ${req.user!.email}. Check your inbox and spam folder.`
      : 'New verification code generated.',
    verificationSent: emailSent,
    devVerificationCode: !smtpConfigured ? code : undefined,
  });
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }

  const record = await db.findUserByEmailWithSecret(parsed.data.email);
  if (!record) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const ok = await comparePassword(parsed.data.password, record.passwordHash);
  if (!ok) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (record.user.isSuspended) {
    res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    return;
  }

  const token = signToken(record.user);
  setSessionCookie(req, res, token);
  res.json({ token, user: record.user });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, async (req: AuthedRequest, res) => {
  const token = signToken(req.user!);
  res.json({ token, user: req.user });
});

app.get('/api/auth/session', async (req: AuthedRequest, res) => {
  const { token, source } = extractToken(req);
  if (!token || !passesCsrfCheck(req, source)) {
    res.json({ token: null, user: null });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.json({ token: null, user: null });
    return;
  }
  const user = await db.findUserById(payload.sub);
  if (!user || user.isSuspended) {
    res.json({ token: null, user: null });
    return;
  }
  res.json({ token: signToken(user), user });
});

// One-time Admin claim when zero admins exist in the database
app.post('/api/auth/claim-admin', async (req, res) => {
  const alreadyHasAdmin = await db.hasAdmin();
  if (alreadyHasAdmin) {
    res.status(403).json({
      error: 'An admin account already exists. To maintain a single admin, role changes to admin are disabled.',
    });
    return;
  }

  const setupCodeEnv = process.env.ADMIN_SETUP_CODE?.trim();
  if (setupCodeEnv) {
    const provided = String(req.body?.setupCode || '').trim();
    if (provided !== setupCodeEnv) {
      res.status(403).json({ error: 'Invalid admin setup code.' });
      return;
    }
  }

  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6).max(100),
    phone: z.string().trim().min(7).max(20).optional().default('03000000000'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid admin details.' });
    return;
  }

  const existing = await db.findUserByEmailWithSecret(parsed.data.email);
  if (existing) {
    const updated = await db.updateUser(existing.user.id, {
      role: 'admin',
      emailVerified: true,
      sellerStatus: 'none',
    });
    const token = signToken(updated!);
    setSessionCookie(req, res, token);
    res.json({ token, user: updated });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const adminUser = await db.createUser({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash,
    phone: parsed.data.phone,
    role: 'admin',
    emailVerified: true,
    sellerStatus: 'none',
  });
  const token = signToken(adminUser);
  setSessionCookie(req, res, token);
  res.status(201).json({ token, user: adminUser });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const record = await db.findUserByEmailWithSecret(email);
  if (!record) {
    // Avoid user enumeration
    res.json({ message: 'If an account matches this email, a reset code has been sent.' });
    return;
  }

  const resetCode = generateSixDigitCode();
  await db.updateUser(record.user.id, {
    resetPasswordCode: resetCode,
    resetPasswordExpires: Date.now() + 20 * 60 * 1000,
  });

  const mailResult = await sendMailIfConfigured({
    to: email,
    subject: 'Luxora Password Reset Code',
    text: `Your password reset code is ${resetCode}. It expires in 20 minutes.`,
    html: `<p>Your Luxora password reset code is <strong style="color:#4f46e5;font-size:20px">${resetCode}</strong>. It expires in 20 minutes.</p>`,
  }).catch(() => ({ sent: false }));

  res.json({
    message: mailResult.sent
      ? 'Password reset code sent to your email.'
      : 'Password reset code generated.',
    devResetCode: mailResult.sent ? undefined : resetCode,
  });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const schema = z.object({
    email: z.string().trim().email(),
    code: z.string().trim().length(6),
    newPassword: z.string().min(6).max(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reset request.' });
    return;
  }

  const record = await db.findUserByEmailWithSecret(parsed.data.email);
  if (
    !record ||
    !record.resetPasswordCode ||
    record.resetPasswordCode !== parsed.data.code ||
    !record.resetPasswordExpires ||
    Date.now() > record.resetPasswordExpires
  ) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.updateUser(record.user.id, {
    passwordHash,
    resetPasswordCode: null,
    resetPasswordExpires: null,
  });

  res.json({ message: 'Password updated successfully. You can now log in.' });
});

app.patch('/api/auth/profile', requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().min(7).max(20).optional(),
    address: z.string().trim().max(400).optional(),
    city: z.string().trim().max(80).optional(),
    province: z.string().trim().max(60).optional(),
    storeName: z.string().trim().max(100).optional(),
    storeDescription: z.string().trim().max(400).optional(),
    avatarUrl: z.string().trim().max(1000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }
  const updates = { ...parsed.data };
  if (updates.phone !== undefined) {
    const phoneValidationError = validatePhoneNumber(updates.phone);
    if (phoneValidationError) {
      res.status(400).json({ error: phoneValidationError });
      return;
    }
  }
  if (updates.avatarUrl !== undefined) {
    updates.avatarUrl = sanitizeAvatarUrl(updates.avatarUrl);
  }
  const updated = await db.updateUser(req.user!.id, updates);
  res.json({ user: updated });
});

app.patch('/api/auth/change-password', requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(6).max(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password details.' });
    return;
  }
  const record = await db.findUserWithPasswordById(req.user!.id);
  if (!record) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const ok = await comparePassword(parsed.data.currentPassword, record.passwordHash);
  if (!ok) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.updateUser(req.user!.id, { passwordHash });
  res.json({ message: 'Password updated successfully.' });
});

// ==================== IMAGE UPLOAD (CLOUDINARY + FALLBACK) ====================

app.post('/api/upload', requireAuth, upload.single('image'), async (req: AuthedRequest, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Please select an image file.' });
    return;
  }
  try {
    const result = await uploadImageAsset(file.buffer, file.mimetype, file.originalname);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Image upload failed.' });
  }
});

app.post('/api/upload-video', requireAuth, (req: AuthedRequest, res: Response) => {
  uploadVideo.single('video')(req, res, async (multerErr) => {
    if (multerErr) {
      const msg =
        multerErr.code === 'LIMIT_FILE_SIZE'
          ? 'Video must be 15 MB or smaller. Please upload a shorter clip.'
          : multerErr.message || 'Video upload failed.';
      res.status(400).json({ error: msg });
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Please select a short video file.' });
      return;
    }
    try {
      const result = await uploadVideoAsset(file.buffer, file.mimetype, file.originalname);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Video upload failed.' });
    }
  });
});

// ==================== PRODUCTS ====================

app.get('/api/products', async (req: AuthedRequest, res) => {
  const { token, source } = extractToken(req);
  let viewerRole: UserRole | null = null;
  let viewerId: string | null = null;

  if (token && passesCsrfCheck(req, source)) {
    const payload = verifyToken(token);
    if (payload) {
      viewerRole = payload.role;
      viewerId = payload.sub;
    }
  }

  const includeInactive =
    req.query.includeInactive === 'true' && (viewerRole === 'admin' || req.query.mine === 'true');
  const mineOnly = req.query.mine === 'true' && Boolean(viewerId);

  const products = await db.listProducts({
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    category: typeof req.query.category === 'string' ? req.query.category : undefined,
    sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
    arrivalOnly: req.query.arrival === 'true',
    includeInactive,
    sellerId: mineOnly ? viewerId! : undefined,
  });

  res.json({ products });
});

app.get('/api/products/:id', async (req, res) => {
  const product = await db.getProductById(req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ product });
});

app.post('/api/products', requireAuth, async (req: AuthedRequest, res) => {
  const user = req.user!;
  if (user.role === 'buyer') {
    res.status(403).json({ error: 'Only approved sellers or admins can publish products.' });
    return;
  }
  if (user.role === 'seller') {
    if (!user.emailVerified) {
      res.status(403).json({ error: 'Please verify your email address before selling products.' });
      return;
    }
    if (user.sellerStatus !== 'approved') {
      res.status(403).json({
        error: 'Your seller account is awaiting admin approval before you can publish products.',
      });
      return;
    }
  }

  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product details.' });
    return;
  }

  const rawImages =
    parsed.data.images && parsed.data.images.length > 0
      ? parsed.data.images
      : parsed.data.imageUrl
      ? [parsed.data.imageUrl]
      : [];

  if (rawImages.length === 0) {
    res.status(400).json({ error: 'At least 1 product image is required.' });
    return;
  }
  if (rawImages.length > 4) {
    res.status(400).json({ error: 'Maximum 4 images allowed per product.' });
    return;
  }

  const sanitizedImages = rawImages.map(sanitizeImageUrl).slice(0, 4);
  const created = await db.createProduct({
    ...parsed.data,
    imageUrl: sanitizedImages[0],
    imageName: parsed.data.imageName || 'product-image',
    images: sanitizedImages,
    videoUrl: sanitizeVideoUrl(parsed.data.videoUrl),
    videoName: parsed.data.videoUrl ? parsed.data.videoName || 'product-video' : '',
    sellerId: user.id,
    sellerName: user.role === 'admin' ? 'Luxora Official' : user.storeName || user.name,
  });

  if (user.role === 'admin') {
    await db.logAudit({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'CREATE_PRODUCT',
      targetType: 'product',
      targetId: created.id,
      targetLabel: created.title,
      details: `Published product at Rs. ${created.price}`,
    });
  }

  res.status(201).json({ product: created });
});

app.put('/api/products/:id', requireAuth, async (req: AuthedRequest, res) => {
  const user = req.user!;
  const existing = await db.getProductById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const isOwnerSeller =
    user.role === 'seller' &&
    user.emailVerified &&
    user.sellerStatus === 'approved' &&
    existing.sellerId === user.id;

  if (user.role !== 'admin' && !isOwnerSeller) {
    res.status(403).json({ error: 'You do not have permission to edit this product.' });
    return;
  }

  if (user.role === 'admin' && !hasDoubleConfirmHeader(req)) {
    res.status(400).json({
      error: 'Double confirmation required. Please type "yes confirm" to update this product.',
    });
    return;
  }

  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
    return;
  }

  const updates = { ...parsed.data };
  if (updates.images) {
    if (updates.images.length === 0) {
      res.status(400).json({ error: 'At least 1 product image is required.' });
      return;
    }
    if (updates.images.length > 4) {
      res.status(400).json({ error: 'Maximum 4 images allowed per product.' });
      return;
    }
    updates.images = updates.images.map(sanitizeImageUrl).slice(0, 4);
    updates.imageUrl = updates.images[0];
  } else if (updates.imageUrl) {
    updates.imageUrl = sanitizeImageUrl(updates.imageUrl);
    updates.images = [updates.imageUrl];
  }
  if ('videoUrl' in updates) {
    updates.videoUrl = sanitizeVideoUrl(updates.videoUrl);
    updates.videoName = updates.videoUrl ? updates.videoName || 'product-video' : '';
  }

  const updated = await db.updateProduct(existing.id, updates);

  if (user.role === 'admin') {
    await db.logAudit({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'UPDATE_PRODUCT',
      targetType: 'product',
      targetId: existing.id,
      targetLabel: updated?.title || existing.title,
      details: `Updated fields: ${Object.keys(updates).join(', ')}`,
    });
  }

  res.json({ product: updated });
});

app.delete('/api/products/:id', requireAuth, requireDoubleConfirm, async (req: AuthedRequest, res) => {
  const user = req.user!;
  const existing = await db.getProductById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const isOwnerSeller = user.role === 'seller' && existing.sellerId === user.id;
  if (user.role !== 'admin' && !isOwnerSeller) {
    res.status(403).json({ error: 'You do not have permission to delete this product.' });
    return;
  }

  await db.deleteProduct(existing.id);

  if (user.role === 'admin') {
    await db.logAudit({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'DELETE_PRODUCT',
      targetType: 'product',
      targetId: existing.id,
      targetLabel: existing.title,
      details: 'Permanently removed product from catalog',
    });
  }

  res.json({ ok: true });
});

app.post('/api/products/:id/reviews', requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(800),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid review.' });
    return;
  }
  const updated = await db.addReview(req.params.id, {
    userId: req.user!.id,
    userName: req.user!.name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });
  if (!updated) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.status(201).json({ product: updated });
});

// ==================== CART & WISHLIST ====================

app.get('/api/cart', requireAuth, async (req: AuthedRequest, res) => {
  const items = await db.getCart(req.user!.id);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  res.json({ items, subtotal, deliveryFee: items.length > 0 ? DELIVERY_FEE : 0 });
});

app.post('/api/cart', requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    productId: z.string().min(1),
    quantity: z.coerce.number().int().min(1).max(50).default(1),
    color: z.string().max(30).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cart item.' });
    return;
  }
  const product = await db.getProductById(parsed.data.productId);
  if (!product || product.status !== 'Active') {
    res.status(404).json({ error: 'Product is not available.' });
    return;
  }
  if (product.stock < 1) {
    res.status(400).json({ error: 'This product is currently out of stock.' });
    return;
  }

  const current = await db.getCart(req.user!.id);
  const next = current.map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color }));
  const chosenColor = parsed.data.color || product.colors[0] || '';
  const idx = next.findIndex((i) => i.productId === product.id && i.color === chosenColor);
  if (idx >= 0) {
    next[idx].quantity = Math.min(product.stock, next[idx].quantity + parsed.data.quantity);
  } else {
    next.push({
      productId: product.id,
      quantity: Math.min(product.stock, parsed.data.quantity),
      color: chosenColor,
    });
  }
  await db.setCart(req.user!.id, next);
  const enriched = await db.getCart(req.user!.id);
  const subtotal = enriched.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  res.json({ items: enriched, subtotal, deliveryFee: enriched.length > 0 ? DELIVERY_FEE : 0 });
});

app.patch('/api/cart/:productId', requireAuth, async (req: AuthedRequest, res) => {
  const quantity = Number(req.body?.quantity ?? 0);
  const color = typeof req.body?.color === 'string' ? req.body.color : undefined;
  const current = await db.getCart(req.user!.id);
  const next = current
    .map((i) => {
      const match =
        i.productId === req.params.productId && (color === undefined || i.color === color);
      if (match) {
        return { productId: i.productId, quantity: Math.min(i.product.stock, quantity), color: i.color };
      }
      return { productId: i.productId, quantity: i.quantity, color: i.color };
    })
    .filter((i) => i.quantity > 0);

  await db.setCart(req.user!.id, next);
  const enriched = await db.getCart(req.user!.id);
  const subtotal = enriched.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  res.json({ items: enriched, subtotal, deliveryFee: enriched.length > 0 ? DELIVERY_FEE : 0 });
});

app.delete('/api/cart/:productId', requireAuth, async (req: AuthedRequest, res) => {
  const current = await db.getCart(req.user!.id);
  const next = current
    .filter((i) => i.productId !== req.params.productId)
    .map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color }));
  await db.setCart(req.user!.id, next);
  const enriched = await db.getCart(req.user!.id);
  const subtotal = enriched.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  res.json({ items: enriched, subtotal, deliveryFee: enriched.length > 0 ? DELIVERY_FEE : 0 });
});

app.delete('/api/cart', requireAuth, async (req: AuthedRequest, res) => {
  await db.setCart(req.user!.id, []);
  res.json({ items: [], subtotal: 0, deliveryFee: 0 });
});

app.post('/api/wishlist/:productId', requireAuth, async (req: AuthedRequest, res) => {
  const product = await db.getProductById(req.params.productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const wishlist = await db.toggleWishlist(req.user!.id, req.params.productId, true);
  res.json({ wishlist });
});

app.delete('/api/wishlist/:productId', requireAuth, async (req: AuthedRequest, res) => {
  const wishlist = await db.toggleWishlist(req.user!.id, req.params.productId, false);
  res.json({ wishlist });
});

// ==================== ORDERS ====================

app.post('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
  if (!req.user!.emailVerified) {
    res.status(403).json({
      error:
        'Please verify your email address with the 6-digit code sent to your inbox before placing an order.',
    });
    return;
  }
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete delivery details.' });
    return;
  }
  const orderPhoneError = validatePhoneNumber(parsed.data.phone);
  if (orderPhoneError) {
    res.status(400).json({ error: orderPhoneError });
    return;
  }

  let orderItems: OrderItemDTO[] = [];

  if (parsed.data.buyNowItem) {
    const product = await db.getProductById(parsed.data.buyNowItem.productId);
    if (!product || product.status !== 'Active') {
      res.status(404).json({ error: 'Selected product is unavailable.' });
      return;
    }
    if (product.stock < parsed.data.buyNowItem.quantity) {
      res.status(400).json({ error: `Only ${product.stock} left in stock for ${product.title}.` });
      return;
    }
    orderItems = [
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: parsed.data.buyNowItem.quantity,
        color: parsed.data.buyNowItem.color || product.colors[0] || '',
        imageUrl: product.imageUrl,
        sellerId: product.sellerId,
      },
    ];
  } else {
    const cart = await db.getCart(req.user!.id);
    if (cart.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }
    for (const item of cart) {
      if (item.product.stock < item.quantity) {
        res.status(400).json({
          error: `Only ${item.product.stock} left in stock for ${item.product.title}.`,
        });
        return;
      }
    }
    orderItems = cart.map((item) => ({
      productId: item.productId,
      title: item.product.title,
      price: item.product.price,
      quantity: item.quantity,
      color: item.color,
      imageUrl: item.product.imageUrl,
      sellerId: item.product.sellerId,
    }));
  }

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalAmount = subtotal + DELIVERY_FEE;
  const orderNumber = `LUX-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

  const order = await db.createOrder({
    orderNumber,
    userId: req.user!.id,
    customerName: parsed.data.customerName,
    customerEmail: req.user!.email,
    phone: parsed.data.phone,
    province: parsed.data.province,
    city: parsed.data.city,
    address: parsed.data.address,
    paymentMethod: parsed.data.paymentMethod,
    items: orderItems,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    totalAmount,
    status: 'Pending',
  });

  for (const item of orderItems) {
    await db.decrementStock(item.productId, item.quantity);
  }
  if (!parsed.data.buyNowItem) {
    await db.setCart(req.user!.id, []);
  }

  // Notify admin & unique sellers
  await db.createNotification({
    recipientRole: 'admin',
    type: 'new_order',
    title: `New Order ${order.orderNumber}`,
    message: `${order.customerName} placed an order worth Rs. ${order.totalAmount.toLocaleString()}.`,
    relatedId: order.id,
  });

  const sellerIds = Array.from(new Set(orderItems.map((i) => i.sellerId))).filter(
    (sid) => sid && sid !== 'luxora_official'
  );
  for (const sellerId of sellerIds) {
    await db.createNotification({
      recipientRole: 'seller',
      recipientUserId: sellerId,
      type: 'new_order',
      title: `New Store Order ${order.orderNumber}`,
      message: `A customer ordered items from your store (Rs. ${order.totalAmount.toLocaleString()}).`,
      relatedId: order.id,
    });
  }

  res.status(201).json({ order });
});

app.get('/api/orders/my', requireAuth, async (req: AuthedRequest, res) => {
  const orders = await db.listOrders({ userId: req.user!.id });
  res.json({ orders });
});

app.get('/api/orders/seller', requireAuth, requireRole('seller', 'admin'), async (req: AuthedRequest, res) => {
  const orders = await db.listOrders({ sellerId: req.user!.id });
  res.json({ orders });
});

app.patch('/api/orders/:id/status', requireAuth, requireRole('admin', 'seller'), async (req: AuthedRequest, res) => {
  const schema = z.object({
    status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  const existing = await db.getOrderById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  if (req.user!.role === 'seller') {
    const ownsPart = existing.items.some((i) => i.sellerId === req.user!.id);
    if (!ownsPart) {
      res.status(403).json({ error: 'You do not have permission to update this order.' });
      return;
    }
  }

  if (req.user!.role === 'admin' && !hasDoubleConfirmHeader(req)) {
    res.status(400).json({
      error: 'Double confirmation required. Please type "yes confirm" to update order status.',
    });
    return;
  }

  const updated = await db.updateOrderStatus(existing.id, parsed.data.status as OrderStatus);

  await db.createNotification({
    recipientRole: 'buyer',
    recipientUserId: existing.userId,
    type: 'order_update',
    title: `Order ${existing.orderNumber} Updated`,
    message: `Your order status is now ${parsed.data.status}.`,
    relatedId: existing.id,
  });

  if (req.user!.role === 'admin') {
    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'UPDATE_ORDER_STATUS',
      targetType: 'order',
      targetId: existing.id,
      targetLabel: existing.orderNumber,
      details: `${existing.status} -> ${parsed.data.status}`,
    });
  }

  res.json({ order: updated });
});

app.post('/api/orders/:id/cancel', requireAuth, async (req: AuthedRequest, res) => {
  const existing = await db.getOrderById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (existing.userId !== req.user!.id) {
    res.status(403).json({ error: 'You can only cancel your own orders.' });
    return;
  }
  if (existing.status === 'Cancelled') {
    res.status(400).json({ error: 'This order has already been cancelled.' });
    return;
  }
  if (existing.status === 'Shipped' || existing.status === 'Delivered') {
    res.status(400).json({ error: `Cannot cancel an order that is already ${existing.status.toLowerCase()}.` });
    return;
  }

  const updated = await db.updateOrderStatus(existing.id, 'Cancelled');
  for (const item of existing.items) {
    await db.incrementStock(item.productId, item.quantity);
  }

  await db.createNotification({
    recipientRole: 'admin',
    type: 'order_update',
    title: `Order ${existing.orderNumber} Cancelled`,
    message: `${req.user!.name} cancelled order ${existing.orderNumber}.`,
    relatedId: existing.id,
  });

  const sellerIds = Array.from(new Set(existing.items.map((i) => i.sellerId))).filter(
    (sid) => sid && sid !== 'luxora_official'
  );
  for (const sellerId of sellerIds) {
    await db.createNotification({
      recipientRole: 'seller',
      recipientUserId: sellerId,
      type: 'order_update',
      title: `Order ${existing.orderNumber} Cancelled`,
      message: `Customer cancelled order ${existing.orderNumber}. Stock has been restored.`,
      relatedId: existing.id,
    });
  }

  res.json({ order: updated });
});

// ==================== USER NOTIFICATIONS ====================

app.get('/api/notifications/my', requireAuth, async (req: AuthedRequest, res) => {
  const notifications = await db.listNotifications({
    recipientRole: req.user!.role,
    recipientUserId: req.user!.role === 'admin' ? undefined : req.user!.id,
  });
  res.json({ notifications });
});

app.post('/api/notifications/read-all', requireAuth, async (req: AuthedRequest, res) => {
  await db.markAllNotificationsRead({
    recipientRole: req.user!.role,
    recipientUserId: req.user!.role === 'admin' ? undefined : req.user!.id,
  });
  res.json({ ok: true });
});

// ==================== CONTACT MESSAGES ====================

app.post('/api/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all fields.' });
    return;
  }
  const contactEmailError = await validateEmailWithMx(parsed.data.email);
  if (contactEmailError) {
    res.status(400).json({ error: contactEmailError });
    return;
  }
  const msg = await db.createMessage(parsed.data);
  await db.createNotification({
    recipientRole: 'admin',
    type: 'contact_message',
    title: `New Inquiry: ${msg.subject}`,
    message: `${msg.name} (${msg.email}) sent a message via the Contact page.`,
    relatedId: msg.id,
  });
  res.status(201).json({ message: msg });
});

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/overview', requireAuth, requireRole('admin'), async (_req, res) => {
  const [users, products, orders, notifications, messages] = await Promise.all([
    db.listUsers(),
    db.listProducts({ includeInactive: true }),
    db.listOrders(),
    db.listNotifications({ recipientRole: 'admin' }),
    db.listMessages(),
  ]);

  const revenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    stats: {
      revenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status === 'Active').length,
      totalBuyers: users.filter((u) => u.role === 'buyer').length,
      totalSellers: users.filter((u) => u.role === 'seller').length,
      pendingSellers: users.filter(
        (u) => u.role === 'seller' && u.sellerStatus === 'pending_approval'
      ).length,
      unreadNotifications: notifications.filter((n) => !n.read).length,
      openMessages: messages.filter((m) => m.status === 'open').length,
    },
    dbMode: db.mode,
    cloudinaryConfigured: isCloudinaryConfigured(),
    smtpConfigured: isSmtpConfigured(),
  });
});

app.get('/api/admin/users', requireAuth, requireRole('admin'), async (_req, res) => {
  const users = await db.listUsers();
  res.json({ users });
});

app.patch(
  '/api/admin/users/:id/role',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const requestedRole = String(req.body?.role || '').toLowerCase();
    if (requestedRole === 'admin') {
      res.status(403).json({
        error: 'Admins cannot assign the admin role to any user. Only one admin account is permitted.',
      });
      return;
    }
    if (requestedRole !== 'buyer' && requestedRole !== 'seller') {
      res.status(400).json({ error: 'Role must be either buyer or seller.' });
      return;
    }

    const target = await db.findUserById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(403).json({ error: 'The admin account role cannot be modified.' });
      return;
    }

    const updated = await db.updateUser(target.id, {
      role: requestedRole,
      sellerStatus: requestedRole === 'seller' ? 'pending_approval' : 'none',
    });

    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'CHANGE_USER_ROLE',
      targetType: 'user',
      targetId: target.id,
      targetLabel: target.email,
      details: `Role changed from ${target.role} to ${requestedRole}`,
    });

    res.json({ user: updated });
  }
);

app.patch(
  '/api/admin/users/:id/seller-status',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const schema = z.object({
      sellerStatus: z.enum(['approved', 'rejected', 'suspended', 'pending_approval']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid seller status.' });
      return;
    }

    const target = await db.findUserById(req.params.id);
    if (!target || target.role !== 'seller') {
      res.status(404).json({ error: 'Seller account not found.' });
      return;
    }
    if (parsed.data.sellerStatus === 'approved' && !target.emailVerified) {
      res.status(400).json({
        error:
          'Cannot approve this seller because their email address has not been verified yet.',
      });
      return;
    }

    const updated = await db.updateUser(target.id, {
      sellerStatus: parsed.data.sellerStatus as SellerStatus,
    });

    await db.createNotification({
      recipientRole: 'seller',
      recipientUserId: target.id,
      type: 'seller_decision',
      title: `Seller Application ${parsed.data.sellerStatus.replace('_', ' ')}`,
      message:
        parsed.data.sellerStatus === 'approved'
          ? 'Your seller store has been approved by the admin! You can now publish products.'
          : `Your seller account status has been updated to: ${parsed.data.sellerStatus.replace('_', ' ')}.`,
      relatedId: target.id,
    });

    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'UPDATE_SELLER_STATUS',
      targetType: 'user',
      targetId: target.id,
      targetLabel: target.storeName || target.email,
      details: `Seller status set to ${parsed.data.sellerStatus}`,
    });

    res.json({ user: updated });
  }
);

app.patch(
  '/api/admin/users/:id/suspend',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const target = await db.findUserById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(403).json({ error: 'The admin account cannot be suspended.' });
      return;
    }

    const nextSuspended = Boolean(req.body?.isSuspended);
    const updated = await db.updateUser(target.id, { isSuspended: nextSuspended });

    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: nextSuspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
      targetType: 'user',
      targetId: target.id,
      targetLabel: target.email,
      details: nextSuspended ? 'Account suspended' : 'Account restored',
    });

    res.json({ user: updated });
  }
);

app.delete(
  '/api/admin/users/:id',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const target = await db.findUserById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(403).json({ error: 'The admin account cannot be deleted.' });
      return;
    }

    await db.deleteUser(target.id);

    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'DELETE_USER',
      targetType: 'user',
      targetId: target.id,
      targetLabel: target.email,
      details: `Removed ${target.role} account`,
    });

    res.json({ ok: true });
  }
);

app.get('/api/admin/orders', requireAuth, requireRole('admin'), async (_req, res) => {
  const orders = await db.listOrders();
  res.json({ orders });
});

app.delete(
  '/api/admin/orders/:id',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const existing = await db.getOrderById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    await db.deleteOrder(existing.id);
    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'DELETE_ORDER',
      targetType: 'order',
      targetId: existing.id,
      targetLabel: existing.orderNumber,
      details: `Deleted order worth Rs. ${existing.totalAmount}`,
    });
    res.json({ ok: true });
  }
);

app.get('/api/admin/notifications', requireAuth, requireRole('admin'), async (_req, res) => {
  const notifications = await db.listNotifications({ recipientRole: 'admin' });
  res.json({ notifications });
});

app.patch('/api/admin/notifications/:id/read', requireAuth, requireRole('admin'), async (req, res) => {
  await db.markNotificationRead(req.params.id);
  res.json({ ok: true });
});

app.post('/api/admin/notifications/read-all', requireAuth, requireRole('admin'), async (_req, res) => {
  await db.markAllNotificationsRead({ recipientRole: 'admin' });
  res.json({ ok: true });
});

app.get('/api/admin/messages', requireAuth, requireRole('admin'), async (_req, res) => {
  const messages = await db.listMessages();
  res.json({ messages });
});

app.patch('/api/admin/messages/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const status = req.body?.status === 'resolved' ? 'resolved' : 'open';
  const msg = await db.updateMessageStatus(req.params.id, status);
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  res.json({ message: msg });
});

app.delete(
  '/api/admin/messages/:id',
  requireAuth,
  requireRole('admin'),
  requireDoubleConfirm,
  async (req: AuthedRequest, res) => {
    const ok = await db.deleteMessage(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    await db.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      action: 'DELETE_MESSAGE',
      targetType: 'message',
      targetId: req.params.id,
      targetLabel: `Inquiry ${req.params.id}`,
      details: 'Deleted contact message',
    });
    res.json({ ok: true });
  }
);

app.get('/api/admin/audit-logs', requireAuth, requireRole('admin'), async (_req, res) => {
  const logs = await db.listAuditLogs();
  res.json({ logs });
});

// ==================== API 404 & VITE / STATIC SERVING ====================

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function bootstrap() {
  await ensureDbReady();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Luxora server running on http://localhost:${PORT}`);
  });
}

if (!isVercel) {
  bootstrap().catch((err) => {
    console.error('Failed to start Luxora server:', err);
    process.exit(1);
  });
}

export { app, ensureDbReady };
export default app;
