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
  images: string[];
  videoUrl: string;
  videoName: string;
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
export const MAX_PRODUCT_IMAGES = 4;
export const DOUBLE_CONFIRM_PHRASE = 'yes confirm';
export const PRODUCT_CATEGORIES = [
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

export interface SeedSeller {
  name: string;
  email: string;
  phone: string;
  storeName: string;
  storeDescription: string;
  city: string;
  province: string;
  address: string;
}

export interface SeedProduct {
  title: string;
  description: string;
  price: number;
  category: (typeof PRODUCT_CATEGORIES)[number];
  imageUrl: string;
  imageName: string;
  images?: string[];
  videoUrl?: string;
  videoName?: string;
  colors: string[];
  stock: number;
  status: ProductStatus;
  isNewArrival: boolean;
  sellerEmail: string;
  sellerName: string;
  reviews: { userName: string; rating: number; comment: string }[];
}

export const DEFAULT_PRODUCT_IMAGE = '/src/assets/images/aesthetic_backpack_studio_1798303475488.jpg';

// 19 distinct real aesthetic studio photographs across richly varied colors & moods
const IMG_PERFUME = '/src/assets/images/vibrant_perfume_emerald_1798306340791.jpg';
const IMG_JEWELRY = '/src/assets/images/vibrant_jewelry_slate_1798306342372.jpg';
const IMG_MUG = '/src/assets/images/vibrant_ceramic_mug_1798306341131.jpg';
const IMG_PLANT = '/src/assets/images/vibrant_indoor_plant_1798306341299.jpg';
const IMG_JOURNAL = '/src/assets/images/vibrant_journal_pen_1798306341112.jpg';
const IMG_SCARF = '/src/assets/images/vibrant_silk_scarf_1798306342236.jpg';
const IMG_SWEATER = '/src/assets/images/aesthetic_knit_sweater_1798305754552.jpg';
const IMG_BOOKS = '/src/assets/images/aesthetic_books_stack_1798305332037.jpg';
const IMG_GIFT = '/src/assets/images/aesthetic_gift_box_1798305333714.jpg';
const IMG_CANDLE = '/src/assets/images/aesthetic_scented_candle_1798305334186.jpg';
const IMG_SKINCARE = '/src/assets/images/aesthetic_skincare_set_1798305335571.jpg';
const IMG_CLOTHES = '/src/assets/images/aesthetic_wardrobe_clothes_1798305334636.jpg';
const IMG_BACKPACK = '/src/assets/images/aesthetic_backpack_studio_1798303475488.jpg';
const IMG_SNEAKERS = '/src/assets/images/aesthetic_sneakers_studio_1798303448444.jpg';
const IMG_HEADPHONES = '/src/assets/images/aesthetic_headphones_studio_1798303449328.jpg';
const IMG_TOTE = '/src/assets/images/aesthetic_leather_tote_1798304135904.jpg';
const IMG_LAMP = '/src/assets/images/aesthetic_ceramic_lamp_1798303450037.jpg';
const IMG_SUNGLASSES = '/src/assets/images/aesthetic_sunglasses_apparel_1798303480398.jpg';
const IMG_WATCH = '/assets/aistudio/4_7f51bebf.jpg';

export const SEED_SELLERS: SeedSeller[] = [
  {
    name: 'Zainab Farooq',
    email: 'official@luxora.pk',
    phone: '0300-4128901',
    storeName: 'Luxora Official',
    storeDescription: 'Flagship curated essentials spanning minimalist wardrobe, carry goods, and serene living pieces.',
    city: 'Karachi',
    province: 'Sindh',
    address: 'Block 4, Clifton Studio District',
  },
  {
    name: 'Bilal Siddiqui',
    email: 'hello@aurelialeather.pk',
    phone: '0321-5567812',
    storeName: 'Aurelia Leather',
    storeDescription: 'Small-batch structured totes, weekender bags, and full-grain accessories finished with brushed brass.',
    city: 'Lahore',
    province: 'Punjab',
    address: '14-B Gulberg III Design Lane',
  },
  {
    name: 'Saad Mahmood',
    email: 'care@verveathletics.pk',
    phone: '0333-8912044',
    storeName: 'Verve Athletics',
    storeDescription: 'Engineered knit footwear and lightweight everyday trainers tuned for urban comfort and motion.',
    city: 'Islamabad',
    province: 'Islamabad',
    address: 'Plot 22, F-7 Markaz',
  },
  {
    name: 'Hira Qureshi',
    email: 'studio@nordicacoustic.pk',
    phone: '0312-7745309',
    storeName: 'Nordic Acoustic',
    storeDescription: 'Warm-tuned wireless audio, desk acoustics, and tactile studio hardware for focused workspaces.',
    city: 'Lahore',
    province: 'Punjab',
    address: 'DHA Phase 5 Creative Quarter',
  },
  {
    name: 'Omar Sheikh',
    email: 'orders@atelierterra.pk',
    phone: '0301-9981234',
    storeName: 'Atelier Terra',
    storeDescription: 'Hand-thrown stoneware lighting, scented candles, coffee mugs, and indoor greenery.',
    city: 'Karachi',
    province: 'Sindh',
    address: 'Zamzama Commercial Lane 6',
  },
  {
    name: 'Mariam Kamal',
    email: 'concierge@solsticeeyewear.pk',
    phone: '0345-6120987',
    storeName: 'Solstice Eyewear',
    storeDescription: 'Sculpted acetate polarized eyewear, silk scarves, and sun-ready minimal accessories.',
    city: 'Rawalpindi',
    province: 'Punjab',
    address: 'Bahria Town Phase 7 Boulevard',
  },
  {
    name: 'Danish Raza',
    email: 'atelier@chronoatelier.pk',
    phone: '0322-4410876',
    storeName: 'Chrono Atelier',
    storeDescription: 'Precision everyday smart watches, sapphire-glass dress dials, and interchangeable straps.',
    city: 'Karachi',
    province: 'Sindh',
    address: 'Shahrah-e-Faisal Business Hub',
  },
  {
    name: 'Amina Tariq',
    email: 'kanso@kansostudio.pk',
    phone: '0315-3309821',
    storeName: 'Kanso Studio',
    storeDescription: 'Quiet, utilitarian clothes, chunky knit sweaters, and thoughtfully proportioned essentials for slow living.',
    city: 'Peshawar',
    province: 'KPK',
    address: 'University Town Arcade',
  },
  {
    name: 'Sana Javed',
    email: 'hello@paperandspine.pk',
    phone: '0304-7782310',
    storeName: 'Paper & Spine',
    storeDescription: 'Linen-bound coffee table books, leather journals, brass pens, and curated bookish gifts.',
    city: 'Lahore',
    province: 'Punjab',
    address: 'Liberty Market Book Lane',
  },
  {
    name: 'Mehwish Alam',
    email: 'care@maisonlumiere.pk',
    phone: '0324-6619450',
    storeName: 'Maison Lumière',
    storeDescription: 'Bespoke gift hampers, fine fragrances, brushed gold jewelry, and clean botanical skincare.',
    city: 'Islamabad',
    province: 'Islamabad',
    address: 'Kohsar Market, F-6/3',
  },
];

// First 19 products each have a 100% UNIQUE primary photograph covering every category & mood.
// Remaining 38 listings continue round-robin across the 19 photos (57 total across 10 stores).
export const SEED_PRODUCTS: SeedProduct[] = [
  // ==================== 19 Flagship Unique-Photo Products (ZERO duplicates) ====================
  {
    title: 'Jasmine Reserve Eau de Parfum',
    description: 'Long-lasting botanical fragrance blending night-blooming white jasmine, soft ambergris, and warm sandalwood housed in cut emerald-tinted glass.',
    price: 7600,
    category: 'Fragrance',
    imageUrl: IMG_PERFUME,
    imageName: 'vibrant_perfume_emerald.jpg',
    images: [IMG_PERFUME, IMG_GIFT, IMG_SKINCARE],
    colors: ['#065f46', '#fde68a', '#f8fafc'],
    stock: 21,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [{ userName: 'Zara Siddiqui', rating: 5, comment: 'Elegant jasmine scent that lingers softly all day without being sharp.' }],
  },
  {
    title: 'Brushed 18k Gold Jewelry Set',
    description: 'Minimalist tarnish-resistant jewelry suite featuring satin-brushed hoop earrings, vertical bar pendant chain, and sculpted signet ring.',
    price: 5400,
    category: 'Jewelry',
    imageUrl: IMG_JEWELRY,
    imageName: 'vibrant_jewelry_slate.jpg',
    images: [IMG_JEWELRY, IMG_GIFT],
    colors: ['#d97706', '#eab308', '#1e293b'],
    stock: 29,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [{ userName: 'Hina Aslam', rating: 5, comment: 'Gorgeous satin finish — looks genuinely fine gold on the skin.' }],
  },
  {
    title: 'Artisan Terracotta Latte Mug',
    description: 'Wheel-thrown speckled stoneware coffee mug dipped in slate-blue glaze over raw terracotta clay, paired with a hammered brass espresso spoon.',
    price: 1850,
    category: 'Kitchen',
    imageUrl: IMG_MUG,
    imageName: 'vibrant_ceramic_mug.jpg',
    images: [IMG_MUG, IMG_CANDLE],
    colors: ['#334155', '#92400e', '#f5f5f4'],
    stock: 46,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [{ userName: 'Bilal Ahmed', rating: 5, comment: 'Best morning coffee mug I own. Holds heat wonderfully.' }],
  },
  {
    title: 'Rubber Fig Plant in Terracotta Pot',
    description: 'Lush glossy indoor Ficus elastica plant potted in breathable handmade terracotta clay for effortless modern corner greenery.',
    price: 3450,
    category: 'Plants',
    imageUrl: IMG_PLANT,
    imageName: 'vibrant_indoor_plant.jpg',
    images: [IMG_PLANT, IMG_LAMP],
    colors: ['#14532d', '#b45309', '#94a3b8'],
    stock: 16,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [{ userName: 'Anum Khalid', rating: 5, comment: 'Arrived healthy and glossy with zero leaf damage.' }],
  },
  {
    title: 'Forest Leather Journal & Brass Pen',
    description: 'Refillable forest-green stitched leather notebook with thick cream fountain-pen pages, weighted solid brass pen, and wooden wax seal stamp.',
    price: 3950,
    category: 'Stationery',
    imageUrl: IMG_JOURNAL,
    imageName: 'vibrant_journal_pen.jpg',
    images: [IMG_JOURNAL, IMG_BOOKS, IMG_GIFT],
    colors: ['#14532d', '#78350f', '#f5f5f4'],
    stock: 34,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [{ userName: 'Omer Farooq', rating: 5, comment: 'No ink bleed at all and the brass pen has lovely balance.' }],
  },
  {
    title: 'Dusty Rose & Navy Silk Scarf',
    description: 'Lustrous hand-rolled mulberry silk square scarf patterned in dusty rose, warm ochre gold, and deep midnight navy tones.',
    price: 3250,
    category: 'Accessories',
    imageUrl: IMG_SCARF,
    imageName: 'vibrant_silk_scarf.jpg',
    images: [IMG_SCARF, IMG_CLOTHES],
    colors: ['#be123c', '#d97706', '#1e3a8a'],
    stock: 27,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [{ userName: 'Maham Riaz', rating: 5, comment: 'Drape and sheen feel truly designer.' }],
  },
  {
    title: 'Ivory Cable-Knit Wool Sweater',
    description: 'Soft heavyweight merino-blend cable-knit sweater featuring a muted indigo chest stripe and relaxed drop-shoulder silhouette for crisp evenings.',
    price: 5400,
    category: 'Sweaters',
    imageUrl: IMG_SWEATER,
    imageName: 'aesthetic_knit_sweater.jpg',
    images: [IMG_SWEATER, IMG_CLOTHES],
    colors: ['#f5f5f4', '#334155', '#4f46e5'],
    stock: 24,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [{ userName: 'Hina Aslam', rating: 5, comment: 'So cozy and warm, the knit texture feels genuinely boutique.' }],
  },
  {
    title: 'The Minimal Home Hardcover Set',
    description: 'Curated quartet of linen-bound interior design and slow-living coffee table books featuring timeless photography and calm matte endpapers.',
    price: 4950,
    category: 'Books',
    imageUrl: IMG_BOOKS,
    imageName: 'aesthetic_books_stack.jpg',
    images: [IMG_BOOKS, IMG_JOURNAL],
    colors: ['#f5f5f4', '#d6d3d1', '#334155'],
    stock: 19,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [{ userName: 'Taha Naeem', rating: 5, comment: 'Stunning linen covers — instantly upgrades any living room table.' }],
  },
  {
    title: 'Indigo Ribbon Luxury Gift Box',
    description: 'Hand-wrapped textured ivory gift box sealed with deep indigo satin ribbon and dried eucalyptus sprig, ready for birthdays, weddings, or housewarmings.',
    price: 3850,
    category: 'Gifts',
    imageUrl: IMG_GIFT,
    imageName: 'aesthetic_gift_box.jpg',
    images: [IMG_GIFT, IMG_CANDLE, IMG_PERFUME],
    colors: ['#fafaf9', '#312e81', '#cbd5e1'],
    stock: 36,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [{ userName: 'Ayesha Noor', rating: 5, comment: 'Arrived wrapped like a dream — my sister loved every single detail.' }],
  },
  {
    title: 'Amber Soy Scented Candle & Vase',
    description: 'Hand-poured warm cedar and fig soy candle in reusable amber apothecary glass paired with a minimalist stoneware bud vase and dried pampas.',
    price: 2950,
    category: 'Home Living',
    imageUrl: IMG_CANDLE,
    imageName: 'aesthetic_scented_candle.jpg',
    images: [IMG_CANDLE, IMG_MUG, IMG_PLANT],
    colors: ['#92400e', '#f5f5f4', '#d6d3d1'],
    stock: 42,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [{ userName: 'Sadia Khan', rating: 5, comment: 'Subtle woody scent that fills the room without ever feeling overpowering.' }],
  },
  {
    title: 'Luminous Glass Skincare Ritual Set',
    description: 'Clean botanical skincare bundle with three frosted dropper serums (hydrating, vitamin C, barrier oil) and whipped ceramide cream for dewy calm skin.',
    price: 6200,
    category: 'Skincare',
    imageUrl: IMG_SKINCARE,
    imageName: 'aesthetic_skincare_set.jpg',
    images: [IMG_SKINCARE, IMG_PERFUME],
    colors: ['#fafaf9', '#fde68a', '#e2e8f0'],
    stock: 27,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [{ userName: 'Maryam Tariq', rating: 5, comment: 'Lightweight, gentle, and looks gorgeous on my vanity shelf.' }],
  },
  {
    title: 'Tailored Linen Capsule Wardrobe',
    description: 'Effortless sunlit capsule edit featuring a cream linen blazer, sage cotton button-down, oatmeal knit cardigan, and tailored navy trousers.',
    price: 12800,
    category: 'Clothes',
    imageUrl: IMG_CLOTHES,
    imageName: 'aesthetic_wardrobe_clothes.jpg',
    images: [IMG_CLOTHES, IMG_SWEATER, IMG_SCARF],
    colors: ['#f5f5f4', '#86efac', '#1e293b'],
    stock: 14,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [{ userName: 'Nadia Saleem', rating: 5, comment: 'Every piece mixes and matches cleanly with zero fuss.' }],
  },
  {
    title: 'Minimal Urban Backpack',
    description: 'Water-resistant matte canvas backpack with padded 16-inch laptop compartment, magnetic flap buckle, and ergonomic shoulder straps crafted for everyday commuting.',
    price: 4850,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'aesthetic_backpack_studio.jpg',
    images: [IMG_BACKPACK, IMG_TOTE],
    colors: ['#1e293b', '#4f46e5', '#64748b'],
    stock: 28,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [{ userName: 'Hamza Tariq', rating: 5, comment: 'Very clean silhouette and sturdy zippers. Holds my laptop and charger comfortably.' }],
  },
  {
    title: 'Aero Performance Running Shoes',
    description: 'Breathable engineered knit running shoes with responsive foam midsole cushioning, heel air support, and high-grip rubber outsole for urban runs.',
    price: 6450,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'aesthetic_sneakers_studio.jpg',
    colors: ['#4f46e5', '#1e1b4b', '#e2e8f0'],
    stock: 34,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [{ userName: 'Usman Raza', rating: 4, comment: 'Lightweight and supportive right out of the box.' }],
  },
  {
    title: 'Studio Wireless Headphones',
    description: 'Active noise-canceling over-ear wireless headphones tuned for warm balanced sound, plush memory-foam ear cushions, and 38-hour USB-C playback.',
    price: 11200,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'aesthetic_headphones_studio.jpg',
    colors: ['#1e293b', '#475569', '#4f46e5'],
    stock: 15,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [{ userName: 'Sana Mir', rating: 5, comment: 'Warm bass and super crisp vocals during studio editing sessions.' }],
  },
  {
    title: 'Structured Leather Tote',
    description: 'Full-grain textured vegan leather tote with reinforced brass hardware, interior zip pocket, and balanced shoulder drop tailored for office and travel.',
    price: 5600,
    category: 'Bags',
    imageUrl: IMG_TOTE,
    imageName: 'aesthetic_leather_tote.jpg',
    colors: ['#78350f', '#0f172a', '#4f46e5'],
    stock: 22,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [{ userName: 'Nadia Hussain', rating: 5, comment: 'The cognac finish photographs even better in natural daylight.' }],
  },
  {
    title: 'Architectural Ceramic Lamp',
    description: 'Hand-finished matte ceramic table lamp paired with a brushed brass collar and pleated linen shade casting warm diffused evening light.',
    price: 7300,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'aesthetic_ceramic_lamp.jpg',
    colors: ['#f8fafc', '#4f46e5', '#1e293b'],
    stock: 12,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [{ userName: 'Kamran Ali', rating: 5, comment: 'Instantly elevated my bedside corner with a soft warm glow.' }],
  },
  {
    title: 'Classic Polarized Sunglasses',
    description: 'UV400 polarized lenses housed in sculpted matte acetate frames with spring hinges for glare-free comfort on bright city afternoons.',
    price: 3400,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'aesthetic_sunglasses_apparel.jpg',
    colors: ['#0f172a', '#78350f', '#312e81'],
    stock: 40,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Chrono Obsidian Smart Watch',
    description: 'Sleek anodized bezel smart watch featuring all-day heart rate monitoring, crisp OLED glass display, IP68 water resistance, and 10-day battery life.',
    price: 8900,
    category: 'Watches',
    imageUrl: IMG_WATCH,
    imageName: 'chrono-smart-watch.jpg',
    colors: ['#0f172a', '#334155', '#94a3b8'],
    stock: 19,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [{ userName: 'Ayesha Malik', rating: 5, comment: 'Looks remarkably sleek on the wrist and the strap is super comfortable.' }],
  },

  // ==================== Additional 38 Store Catalog Listings (Total = 57) ====================
  {
    title: 'Neroli & Cedarwood Eau de Parfum',
    description: 'Crisp sunlit citrus opening softening into Moroccan cedar and dry white musk for clean everyday wear.',
    price: 6850,
    category: 'Fragrance',
    imageUrl: IMG_PERFUME,
    imageName: 'neroli-parfum.jpg',
    colors: ['#065f46', '#f5f5f4'],
    stock: 18,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Minimal Gold Signet & Hoops Duo',
    description: 'Lightweight water-safe vermeil hoops paired with an understated flat-top signet ring sized for daily stacking.',
    price: 3950,
    category: 'Jewelry',
    imageUrl: IMG_JEWELRY,
    imageName: 'gold-signet-duo.jpg',
    colors: ['#d97706', '#eab308'],
    stock: 31,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Speckled Pour-Over Ceramic Cup',
    description: 'Hand-glazed flat-white mug sized neatly for espresso bars with raw stoneware rim for tactile warmth.',
    price: 1650,
    category: 'Kitchen',
    imageUrl: IMG_MUG,
    imageName: 'pour-over-cup.jpg',
    colors: ['#334155', '#92400e'],
    stock: 44,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Desk Ficus & Stoneware Planter',
    description: 'Compact air-purifying tabletop plant nested in a breathable matte terracotta planter with drainage saucer.',
    price: 2650,
    category: 'Plants',
    imageUrl: IMG_PLANT,
    imageName: 'desk-ficus.jpg',
    colors: ['#14532d', '#b45309'],
    stock: 20,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Scribe Brass Fountain Pen Set',
    description: 'Machined unlacquered brass fountain pen that develops a unique patina over time, boxed with forest green ink cartridges.',
    price: 3450,
    category: 'Stationery',
    imageUrl: IMG_JOURNAL,
    imageName: 'brass-fountain-pen.jpg',
    colors: ['#14532d', '#d97706'],
    stock: 28,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [],
  },
  {
    title: 'Botanical Printed Satin Neck Scarf',
    description: 'Versatile silky neckerchief made to tie around handbags, ponytails, or crisp collared linen shirts.',
    price: 2250,
    category: 'Accessories',
    imageUrl: IMG_SCARF,
    imageName: 'satin-neck-scarf.jpg',
    colors: ['#be123c', '#1e3a8a'],
    stock: 35,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Chunky Oatmeal Knit Pullover',
    description: 'Breathable alpaca-cotton blend pullover with ribbed mock neckline and lantern sleeves designed to layer effortlessly over crisp shirting.',
    price: 4950,
    category: 'Sweaters',
    imageUrl: IMG_SWEATER,
    imageName: 'oatmeal-pullover.jpg',
    colors: ['#e7e5e4', '#a8a29e', '#334155'],
    stock: 18,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Sculpture & Form Art Monograph',
    description: 'Large-format hardcover study celebrating modern architectural form, stone textures, and minimalist Nordic craft across 260 matte pages.',
    price: 3650,
    category: 'Books',
    imageUrl: IMG_BOOKS,
    imageName: 'sculpture-monograph.jpg',
    colors: ['#d6d3d1', '#78716c', '#1e293b'],
    stock: 22,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [],
  },
  {
    title: 'Birthday Celebration Gift Hamper',
    description: 'Thoughtfully boxed gift hamper pairing artisan linen notebook, brass bookmark, herbal tea tin, and handwritten wax-sealed message card.',
    price: 4650,
    category: 'Gifts',
    imageUrl: IMG_GIFT,
    imageName: 'birthday-hamper.jpg',
    colors: ['#fafaf9', '#312e81', '#d6d3d1'],
    stock: 25,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Vanilla Santal Apothecary Candle',
    description: 'Triple-wick slow-burning soy wax candle blending toasted sandalwood, Madagascar vanilla bean, and crisp bergamot for 55-hour ambiance.',
    price: 2450,
    category: 'Gifts',
    imageUrl: IMG_CANDLE,
    imageName: 'vanilla-santal-candle.jpg',
    colors: ['#78350f', '#f5f5f4'],
    stock: 38,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Botanical Vitamin C Glow Serum',
    description: 'Cold-pressed radiance serum combining 15% stabilized vitamin C, squalane, and hyaluronic acid to brighten dull morning skin.',
    price: 2850,
    category: 'Skincare',
    imageUrl: IMG_SKINCARE,
    imageName: 'vit-c-serum.jpg',
    colors: ['#fef3c7', '#fafaf9'],
    stock: 44,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Sage Relaxed Cotton Button-Down',
    description: 'Airy longline organic cotton shirt finished in soft washed sage green with mother-of-pearl buttons and subtle rounded hem.',
    price: 3900,
    category: 'Clothes',
    imageUrl: IMG_CLOTHES,
    imageName: 'sage-cotton-shirt.jpg',
    colors: ['#a7f3d0', '#fafaf9', '#334155'],
    stock: 29,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Slate Commuter Rolltop Pack',
    description: 'Expandable rolltop daypack crafted from tightly woven waxed twill with concealed passport pocket and weather-sealed matte zippers.',
    price: 5900,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'slate-rolltop.jpg',
    colors: ['#334155', '#0f172a', '#64748b'],
    stock: 18,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Cloudstride Knit Sneakers',
    description: 'Featherweight chalk-white knit trainer with sculpted EVA cradle sole and breathable tongue mesh engineered for all-day walking.',
    price: 6950,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'cloudstride-knit.jpg',
    colors: ['#f8fafc', '#4f46e5', '#1e293b'],
    stock: 26,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },
  {
    title: 'Reference ANC Pro Headphones',
    description: 'Flagship hybrid active noise-canceling over-ear cans with spatial audio mode, aluminum yokes, and 45-hour battery.',
    price: 15900,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'reference-anc-pro.jpg',
    colors: ['#0f172a', '#334155', '#94a3b8'],
    stock: 10,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },
  {
    title: 'Cognac Atelier Shopper Tote',
    description: 'Supple pebble-grain shopper bag cut in generous architectural proportions with hand-painted edges and inner card organizer.',
    price: 7450,
    category: 'Bags',
    imageUrl: IMG_TOTE,
    imageName: 'cognac-shopper.jpg',
    colors: ['#92400e', '#451a03', '#0f172a'],
    stock: 11,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Travertine Pleat Table Lamp',
    description: 'Sculptural matte stone lamp base topped with a crisp pleated ivory shade giving balanced ambient light to reading nooks.',
    price: 8900,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'travertine-pleat-lamp.jpg',
    colors: ['#f5f5f4', '#e7e5e4', '#92400e'],
    stock: 9,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Tortoise Oval Sunglasses',
    description: 'Vintage-inspired narrow oval frames cut from plant-based amber tortoiseshell acetate with green polarized lenses.',
    price: 3750,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'tortoise-oval.jpg',
    colors: ['#78350f', '#451a03', '#0f172a'],
    stock: 32,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Eclipse Titanium Smart Watch',
    description: 'Ultra-thin grade-2 titanium smart watch housing a sapphire-glass AMOLED dial, GPS pacing, and dual-week standby.',
    price: 18900,
    category: 'Watches',
    imageUrl: IMG_WATCH,
    imageName: 'eclipse-titanium-watch.jpg',
    colors: ['#0f172a', '#64748b', '#94a3b8'],
    stock: 8,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },
  {
    title: 'Indigo Stripe Fisherman Sweater',
    description: 'Heritage fisherman-rib knit crafted from soft brushed wool yarn providing breathable warmth without bulk for daily layering.',
    price: 5850,
    category: 'Sweaters',
    imageUrl: IMG_SWEATER,
    imageName: 'fisherman-sweater.jpg',
    colors: ['#312e81', '#f5f5f4', '#64748b'],
    stock: 16,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Nature’s Essence Botanical Book',
    description: 'Serene clothbound guide exploring calm indoor plants, dried florals, and biophilic styling through full-bleed studio spreads.',
    price: 2750,
    category: 'Books',
    imageUrl: IMG_BOOKS,
    imageName: 'natures-essence-book.jpg',
    colors: ['#fafaf9', '#d6d3d1'],
    stock: 31,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [],
  },
  {
    title: 'Bridal & Anniversary Gift Keepsake',
    description: 'Curated ivory keepsake box wrapped with satin bow holding a silk eye mask, scented wax tablet, and miniature ceramic dish.',
    price: 5200,
    category: 'Gifts',
    imageUrl: IMG_GIFT,
    imageName: 'anniversary-keepsake.jpg',
    colors: ['#f5f5f4', '#312e81', '#e2e8f0'],
    stock: 17,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Dried Pampas & Matte Ceramic Vase',
    description: 'Wheel-thrown unglazed stoneware vessel styled with a fluffy neutral plume bundle tailored for sideboards and shelves.',
    price: 3150,
    category: 'Home Living',
    imageUrl: IMG_CANDLE,
    imageName: 'pampas-ceramic-vase.jpg',
    colors: ['#f5f5f4', '#d6d3d1', '#a8a29e'],
    stock: 21,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Ceramide Barrier Night Moisturizer',
    description: 'Velvety fragrance-free night cream formulated with triple ceramides and oat lipids to deeply restore dry skin overnight.',
    price: 3250,
    category: 'Skincare',
    imageUrl: IMG_SKINCARE,
    imageName: 'ceramide-moisturizer.jpg',
    colors: ['#fafaf9', '#e7e5e4'],
    stock: 33,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Cream Tailored Linen Blazer',
    description: 'Single-breasted unlined summer blazer cut from European flax linen with soft shoulder structure and deep patch pockets.',
    price: 7850,
    category: 'Clothes',
    imageUrl: IMG_CLOTHES,
    imageName: 'cream-linen-blazer.jpg',
    colors: ['#fafaf9', '#e7e5e4', '#1e293b'],
    stock: 12,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Kanso Structured Daypack',
    description: 'Boxy minimalist canvas backpack engineered to stand upright on studio floors with soft felt-lined tablet divider.',
    price: 5250,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'kanso-daypack.jpg',
    colors: ['#1e293b', '#57534e', '#4f46e5'],
    stock: 21,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Indigo Tempo Court Trainers',
    description: 'Low-profile court silhouette pairing matte suede heel tabs with deep indigo accents and dual-density insole cushioning.',
    price: 7200,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'tempo-court.jpg',
    colors: ['#312e81', '#e2e8f0', '#0f172a'],
    stock: 17,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },
  {
    title: 'Monolith Wireless Headset',
    description: 'Minimalist Bluetooth 5.4 headset with dual-device pairing, soft lambskin-feel pads, and crisp voice pickup for daily calls.',
    price: 9800,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'monolith-headset.jpg',
    colors: ['#0f172a', '#475569', '#e2e8f0'],
    stock: 21,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Espresso Mini Crossbody Tote',
    description: 'Petite upright leather tote with detachable shoulder strap, brushed gold swivel clasps, and soft suede-lined interior.',
    price: 4950,
    category: 'Bags',
    imageUrl: IMG_TOTE,
    imageName: 'espresso-mini-tote.jpg',
    colors: ['#3b2f2f', '#78350f', '#d6d3d1'],
    stock: 19,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Linen Pleated Bedside Lamp',
    description: 'Compact stoneware bedside lamp topped with a softly flared oatmeal linen drum shade and braided cotton cord.',
    price: 6250,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'linen-bedside-lamp.jpg',
    colors: ['#f5f5f4', '#d6d3d1', '#1e293b'],
    stock: 14,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Noir Square Polarized Shades',
    description: 'Architectural bold-brow square sunglasses delivering sharp contrast, hydrophobic lens coating, and five-barrel hinges.',
    price: 4100,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'noir-square-shades.jpg',
    colors: ['#0f172a', '#334155', '#78350f'],
    stock: 28,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Midnight Steel Minimal Watch',
    description: 'Clean 40mm stainless steel timepiece with sunray obsidian dial, Japanese quartz sweep, and quick-release silicone strap.',
    price: 7400,
    category: 'Watches',
    imageUrl: IMG_WATCH,
    imageName: 'midnight-steel-watch.jpg',
    colors: ['#0f172a', '#475569'],
    stock: 16,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },
  {
    title: 'Open-Front Beige Knit Cardigan',
    description: 'Relaxed chunky-ribbed cotton cardigan with deep front pockets made for cozy coffee mornings and crisp studio afternoons.',
    price: 4600,
    category: 'Sweaters',
    imageUrl: IMG_SWEATER,
    imageName: 'beige-cardigan.jpg',
    colors: ['#d6d3d1', '#f5f5f4', '#78350f'],
    stock: 23,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Modern Living Design Almanac',
    description: 'Annual editorial anthology profiling independent architects, ceramicists, and sunlit living spaces across Asia and Europe.',
    price: 3100,
    category: 'Books',
    imageUrl: IMG_BOOKS,
    imageName: 'modern-living-book.jpg',
    colors: ['#334155', '#d6d3d1'],
    stock: 26,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [],
  },
  {
    title: 'Cozy Evening Reading Gift Set',
    description: 'Ribbon-tied care package bundling a linen hardcover journal, cedar soy candle, brass pen clip, and chamomile tea blend.',
    price: 4200,
    category: 'Gifts',
    imageUrl: IMG_GIFT,
    imageName: 'evening-reading-gift.jpg',
    colors: ['#fafaf9', '#312e81', '#92400e'],
    stock: 20,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@paperandspine.pk',
    sellerName: 'Paper & Spine',
    reviews: [],
  },
  {
    title: 'Rosehip Calming Facial Oil',
    description: 'Cold-pressed golden rosehip and jojoba elixir restoring silky radiance without clogging pores during dry winter months.',
    price: 2650,
    category: 'Skincare',
    imageUrl: IMG_SKINCARE,
    imageName: 'rosehip-oil.jpg',
    colors: ['#fde68a', '#fafaf9'],
    stock: 30,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@maisonlumiere.pk',
    sellerName: 'Maison Lumière',
    reviews: [],
  },
  {
    title: 'Navy Tailored Pleated Trousers',
    description: 'High-waist straight-leg wool-blend trousers with crisp pressed front creases designed to anchor smart-casual outfits.',
    price: 5150,
    category: 'Clothes',
    imageUrl: IMG_CLOTHES,
    imageName: 'navy-trousers.jpg',
    colors: ['#1e293b', '#334155', '#d6d3d1'],
    stock: 21,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Hammered Espresso Gift Mug Duo',
    description: 'Gift-ready pair of two-tone slate-blue and raw clay stoneware mugs bundled with brass stir spoons.',
    price: 3350,
    category: 'Kitchen',
    imageUrl: IMG_MUG,
    imageName: 'mug-duo.jpg',
    colors: ['#334155', '#92400e'],
    stock: 25,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
];
