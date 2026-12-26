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
  colors: string[];
  stock: number;
  status: ProductStatus;
  isNewArrival: boolean;
  sellerEmail: string;
  sellerName: string;
  reviews: { userName: string; rating: number; comment: string }[];
}

export const DEFAULT_PRODUCT_IMAGE = '/src/assets/images/aesthetic_backpack_studio_1798303475488.jpg';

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
    storeDescription: 'Flagship curated essentials spanning minimalist carry goods, timepieces, and serene living pieces.',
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
    storeDescription: 'Hand-thrown stoneware lighting, linen shades, and calm home accents crafted in earthy palettes.',
    city: 'Karachi',
    province: 'Sindh',
    address: 'Zamzama Commercial Lane 6',
  },
  {
    name: 'Mariam Kamal',
    email: 'concierge@solsticeeyewear.pk',
    phone: '0345-6120987',
    storeName: 'Solstice Eyewear',
    storeDescription: 'Sculpted acetate polarized eyewear, refined travel apparel, and sun-ready minimal accessories.',
    city: 'Rawalpindi',
    province: 'Punjab',
    address: 'Bahria Town Phase 7 Boulevard',
  },
  {
    name: 'Danish Raza',
    email: 'atelier@chronoatelier.pk',
    phone: '0322-4410876',
    storeName: 'Chrono Atelier',
    storeDescription: 'Precision everyday smart watches, sapphire-glass dress dials, and interchangeable leather straps.',
    city: 'Karachi',
    province: 'Sindh',
    address: 'Shahrah-e-Faisal Business Hub',
  },
  {
    name: 'Amina Tariq',
    email: 'kanso@kansostudio.pk',
    phone: '0315-3309821',
    storeName: 'Kanso Studio',
    storeDescription: 'Quiet, utilitarian apparel, daily canvas bags, and thoughtfully proportioned essentials for slow living.',
    city: 'Peshawar',
    province: 'KPK',
    address: 'University Town Arcade',
  },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  // ==================== 7 Original Products (Updated with real aesthetic studio photos) ====================
  {
    title: 'Minimal Urban Backpack',
    description: 'Water-resistant matte canvas backpack with padded 16-inch laptop compartment, magnetic flap buckle, and ergonomic shoulder straps crafted for everyday commuting.',
    price: 4850,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'aesthetic_backpack_studio.jpg',
    colors: ['#1e293b', '#4f46e5', '#64748b'],
    stock: 28,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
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
    imageUrl: IMG_WATCH,
    imageName: 'chrono-smart-watch.jpg',
    colors: ['#0f172a', '#334155', '#94a3b8'],
    stock: 19,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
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
    imageUrl: IMG_SNEAKERS,
    imageName: 'aesthetic_sneakers_studio.jpg',
    colors: ['#4f46e5', '#1e1b4b', '#e2e8f0'],
    stock: 34,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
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
    imageUrl: IMG_HEADPHONES,
    imageName: 'aesthetic_headphones_studio.jpg',
    colors: ['#1e293b', '#475569', '#4f46e5'],
    stock: 15,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [
      {
        userName: 'Sana Mir',
        rating: 5,
        comment: 'Warm bass and super crisp vocals during studio editing sessions.',
      },
    ],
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
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [
      {
        userName: 'Nadia Hussain',
        rating: 5,
        comment: 'The cognac finish photographs even better in natural daylight.',
      },
    ],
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
    reviews: [
      {
        userName: 'Kamran Ali',
        rating: 5,
        comment: 'Instantly elevated my bedside corner with a soft warm glow.',
      },
    ],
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
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },

  // ==================== 50 Additional Products across 8 distinct seller accounts ====================
  // Luxora Official (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [
      { userName: 'Taha Naeem', rating: 5, comment: 'Expands easily for weekend trips without feeling bulky.' },
    ],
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
    title: 'Monolith Wireless Headset',
    description: 'Minimalist Bluetooth 5.4 headset with dual-device pairing, soft lambskin-feel pads, and crisp voice pickup for daily calls.',
    price: 9800,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'monolith-headset.jpg',
    colors: ['#0f172a', '#475569', '#e2e8f0'],
    stock: 21,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Saddle Carry Work Tote',
    description: 'Structured daily work tote with gusseted sides, magnetic snap closure, and dedicated padded sleeve for 14-inch notebooks.',
    price: 6850,
    category: 'Bags',
    imageUrl: IMG_TOTE,
    imageName: 'saddle-work-tote.jpg',
    colors: ['#92400e', '#1c1917', '#44403c'],
    stock: 16,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Riviera Acetate Sun Frames',
    description: 'Hand-polished medium-fit frames with amber gradient CR-39 lenses and subtle titanium temple rivets.',
    price: 3950,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'riviera-frames.jpg',
    colors: ['#78350f', '#1c1917', '#475569'],
    stock: 27,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },
  {
    title: 'Relaxed Organic Linen Overshirt',
    description: 'Breathable pre-washed linen overshirt tailored with concealed placket buttons and tonal horn trims for effortless layering.',
    price: 5400,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'linen-overshirt.jpg',
    colors: ['#e7e5e4', '#475569', '#1e293b'],
    stock: 23,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'official@luxora.pk',
    sellerName: 'Luxora Official',
    reviews: [],
  },

  // Aurelia Leather (7 more = 8 total)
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
    isNewArrival: true,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [
      { userName: 'Maham Riaz', rating: 5, comment: 'Feels timeless and holds my planner, tablet, and water bottle effortlessly.' },
    ],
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
    title: 'Saddle Stitch Laptop Satchel',
    description: 'Minimalist structured satchel engineered for 15-inch devices with trolley pass-through strap and quick-access front slip.',
    price: 8200,
    category: 'Bags',
    imageUrl: IMG_TOTE,
    imageName: 'laptop-satchel.jpg',
    colors: ['#78350f', '#0f172a', '#64748b'],
    stock: 9,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Charcoal Canvas Weekender',
    description: 'Cabin-friendly weekend carryall combining heavy cotton canvas body with vegetable-tanned handles and brass base studs.',
    price: 7850,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'canvas-weekender.jpg',
    colors: ['#1e293b', '#57534e', '#78350f'],
    stock: 13,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Ochre Slim Leather Cardholder',
    description: 'Pocket-friendly five-slot card wallet crafted from smooth aniline leather with RFID lining and crisp blind-debossed seam.',
    price: 1850,
    category: 'Accessories',
    imageUrl: IMG_TOTE,
    imageName: 'slim-cardholder.jpg',
    colors: ['#92400e', '#0f172a', '#4f46e5'],
    stock: 46,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Heritage Belt & Buckle Set',
    description: 'Reversible full-grain strap finished with a low-profile satin nickel pin buckle transitioning cleanly from work to weekend.',
    price: 2650,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'heritage-belt.jpg',
    colors: ['#451a03', '#0f172a'],
    stock: 30,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },
  {
    title: 'Nomad Leather Tech Pouch',
    description: 'Clamshell cable and charger organizer keeping adapters, earbuds, and SSD drives neatly anchored with elastic woven loops.',
    price: 3150,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'tech-pouch.jpg',
    colors: ['#1e293b', '#78350f', '#475569'],
    stock: 25,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'hello@aurelialeather.pk',
    sellerName: 'Aurelia Leather',
    reviews: [],
  },

  // Verve Athletics (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [
      { userName: 'Fahad Ahmed', rating: 5, comment: 'Walked 14k steps on day one with zero break-in discomfort.' },
    ],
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
    title: 'Drift Slip-On Recovery Shoes',
    description: 'Effortless knit slip-on featuring an anatomically contoured footbed and collapsible heel for post-workout errands.',
    price: 5200,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'drift-slip-on.jpg',
    colors: ['#f1f5f9', '#64748b', '#1e293b'],
    stock: 29,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },
  {
    title: 'Summit Trail Hybrid Runners',
    description: 'All-terrain runner fitted with directional lug traction, reinforced toe bumper, and quick-cinch reflective laces.',
    price: 8450,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'summit-trail.jpg',
    colors: ['#1e293b', '#475569', '#4f46e5'],
    stock: 15,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },
  {
    title: 'AeroCore Gym Backpack',
    description: 'Ventilated athletic pack with separated bottom shoe tunnel, side bottle holster, and sweat-resistant coated base.',
    price: 5350,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'aerocore-pack.jpg',
    colors: ['#0f172a', '#4f46e5', '#64748b'],
    stock: 22,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },
  {
    title: 'Motion Performance Crewneck',
    description: 'Four-way stretch technical knit pullover with subtle raglan seams and moisture-wicking brushed interior.',
    price: 3850,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'motion-crewneck.jpg',
    colors: ['#e2e8f0', '#334155', '#0f172a'],
    stock: 31,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'care@verveathletics.pk',
    sellerName: 'Verve Athletics',
    reviews: [],
  },

  // Nordic Acoustic (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [
      { userName: 'Zohaib Khan', rating: 5, comment: 'Blocks out café noise completely and feels featherlight.' },
    ],
  },
  {
    title: 'Aura Open-Back Desk Headphones',
    description: 'Wide-soundstage studio headphones tuned for natural mid-range clarity during long editing and vinyl listening sessions.',
    price: 13400,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'aura-open-back.jpg',
    colors: ['#1e293b', '#78350f', '#cbd5e1'],
    stock: 8,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },
  {
    title: 'Fjord Foldable Travel Headphones',
    description: 'Compact fold-flat wireless headphones bundled with a hard linen travel case and dual-aux airplane adapter.',
    price: 8950,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'fjord-travel.jpg',
    colors: ['#334155', '#e2e8f0', '#4f46e5'],
    stock: 18,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },
  {
    title: 'Solid Oak Headphone Desk Stand',
    description: 'Minimalist curved oak cradle weighted with matte steel base to preserve earpad shape on tidy studio desks.',
    price: 3450,
    category: 'Home Living',
    imageUrl: IMG_HEADPHONES,
    imageName: 'oak-headphone-stand.jpg',
    colors: ['#92400e', '#1e293b'],
    stock: 24,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },
  {
    title: 'Echo USB-C Studio DAC Cable',
    description: 'Braided lossless audio cable featuring a built-in 32-bit DAC chip for crisp low-noise laptop and phone listening.',
    price: 2950,
    category: 'Electronics',
    imageUrl: IMG_HEADPHONES,
    imageName: 'echo-dac-cable.jpg',
    colors: ['#0f172a', '#475569'],
    stock: 35,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },
  {
    title: 'QuietDesk Ceramic Mug Set',
    description: 'Pair of hand-glazed matte stoneware espresso mugs sized for acoustic desk trays with heat-retaining thick walls.',
    price: 2250,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'quietdesk-mugs.jpg',
    colors: ['#f5f5f4', '#d6d3d1', '#334155'],
    stock: 29,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'studio@nordicacoustic.pk',
    sellerName: 'Nordic Acoustic',
    reviews: [],
  },

  // Atelier Terra (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [
      { userName: 'Anam Javed', rating: 5, comment: 'Pure Pinterest aesthetic — looks bespoke on my console table.' },
    ],
  },
  {
    title: 'Ivory Fluted Column Lamp',
    description: 'Wheel-thrown fluted ceramic column coated in a chalky satin glaze with tactile brass rotary dimmer switch.',
    price: 7650,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'ivory-fluted-lamp.jpg',
    colors: ['#fafaf9', '#d6d3d1', '#78350f'],
    stock: 13,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Solace Dimmable Ambient Lamp',
    description: 'Cordless rechargeable table lamp offering three warm Kelvin color steps for dining tables, balconies, and shelves.',
    price: 5800,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'solace-ambient-lamp.jpg',
    colors: ['#f5f5f4', '#1e293b', '#b45309'],
    stock: 20,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Sculpted Linen Floor Shade',
    description: 'Replacement wide-cone European linen shade diffused with parchment backing to soften glare in bright living rooms.',
    price: 3600,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'linen-floor-shade.jpg',
    colors: ['#f5f5f4', '#d6d3d1'],
    stock: 16,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Terra Ceramic Catchall Tray',
    description: 'Low-rimmed matte stoneware valet tray designed to hold watches, glasses, and daily keys neatly beside the bed.',
    price: 1950,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'terra-catchall.jpg',
    colors: ['#e7e5e4', '#a8a29e', '#1e293b'],
    stock: 38,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },
  {
    title: 'Brushed Brass Desk Task Lamp',
    description: 'Articulated neck desk lamp with matte ivory dome reflector casting focused glare-free light across notebooks.',
    price: 6750,
    category: 'Home Living',
    imageUrl: IMG_LAMP,
    imageName: 'brass-task-lamp.jpg',
    colors: ['#d97706', '#f5f5f4', '#0f172a'],
    stock: 11,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'orders@atelierterra.pk',
    sellerName: 'Atelier Terra',
    reviews: [],
  },

  // Solstice Eyewear (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [
      { userName: 'Esha Noor', rating: 5, comment: 'Lightweight on the nose bridge and comes with a gorgeous linen pouch.' },
    ],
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
    title: 'Clear Slate Blue-Light Glasses',
    description: 'Featherweight translucent optical frames blocking harsh screen glare for late-evening design and coding sessions.',
    price: 2950,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'blue-light-glasses.jpg',
    colors: ['#cbd5e1', '#475569', '#0f172a'],
    stock: 42,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Coastal Linen Blend Scarf',
    description: 'Airy frayed-edge scarf spun from soft cotton-linen yarn in sunlit neutrals ideal for layering across seasons.',
    price: 2450,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'coastal-linen-scarf.jpg',
    colors: ['#f5f5f4', '#d6d3d1', '#64748b'],
    stock: 27,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Woven Eyewear Travel Case',
    description: 'Rigid snap-shut glasses case wrapped in soft oatmeal bookcloth with microfiber interior cushion.',
    price: 1450,
    category: 'Accessories',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'woven-glasses-case.jpg',
    colors: ['#e7e5e4', '#78350f', '#1e293b'],
    stock: 50,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },
  {
    title: 'Sunlit Tailored Resort Shirt',
    description: 'Relaxed camp-collar shirt woven from breathable slub cotton with mother-of-pearl buttons for crisp warm-weather style.',
    price: 4650,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'resort-shirt.jpg',
    colors: ['#fafaf9', '#cbd5e1', '#1e293b'],
    stock: 20,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'concierge@solsticeeyewear.pk',
    sellerName: 'Solstice Eyewear',
    reviews: [],
  },

  // Chrono Atelier (6 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [
      { userName: 'Saqib Mehmood', rating: 5, comment: 'Feels genuinely luxury next to traditional dress watches.' },
    ],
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
    title: 'Pulse Active Fitness Watch',
    description: 'Lightweight round-face wellness tracker with sleep staging, SpO2 monitoring, silent alarms, and 5ATM swim rating.',
    price: 6900,
    category: 'Watches',
    imageUrl: IMG_WATCH,
    imageName: 'pulse-fitness-watch.jpg',
    colors: ['#1e293b', '#4f46e5', '#94a3b8'],
    stock: 25,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },
  {
    title: 'Vellum Dial Dress Watch',
    description: 'Refined slimline watch pairing brushed bezel contours with baton indices built to slip smoothly under shirt cuffs.',
    price: 9600,
    category: 'Watches',
    imageUrl: IMG_WATCH,
    imageName: 'vellum-dress-watch.jpg',
    colors: ['#0f172a', '#78350f', '#cbd5e1'],
    stock: 12,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },
  {
    title: 'Milanese Quick-Release Strap',
    description: 'Woven stainless steel 22mm magnetic loop strap adding breathable tailored sheen to any Chrono or smart watch.',
    price: 1950,
    category: 'Accessories',
    imageUrl: IMG_WATCH,
    imageName: 'milanese-strap.jpg',
    colors: ['#0f172a', '#94a3b8', '#475569'],
    stock: 44,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },
  {
    title: 'Magnetic Watch Charging Puck',
    description: 'Low-profile matte aluminum USB-C dock delivering stable overnight magnetic charging with braided 1.5m cord.',
    price: 2400,
    category: 'Electronics',
    imageUrl: IMG_WATCH,
    imageName: 'watch-charging-puck.jpg',
    colors: ['#0f172a', '#e2e8f0'],
    stock: 33,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'atelier@chronoatelier.pk',
    sellerName: 'Chrono Atelier',
    reviews: [],
  },

  // Kanso Studio (7 more = 7 total)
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
    isNewArrival: true,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [
      { userName: 'Rabia Shah', rating: 5, comment: 'Standing upright by itself makes desk days so much cleaner.' },
    ],
  },
  {
    title: 'Heavyweight Canvas Field Pack',
    description: 'Weather-treated 18oz cotton canvas pack reinforced with anodized D-rings, dual side sleeves, and airflow back panel.',
    price: 6150,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'field-pack.jpg',
    colors: ['#334155', '#0f172a', '#78350f'],
    stock: 15,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Studio Utility Crossbody Bag',
    description: 'Slim architectural sling pack holding phone, sketchbook, and compact camera with instant-adjust aluminum buckle.',
    price: 3650,
    category: 'Bags',
    imageUrl: IMG_BACKPACK,
    imageName: 'utility-crossbody.jpg',
    colors: ['#1e293b', '#475569', '#64748b'],
    stock: 29,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Relaxed Cotton Chino Trousers',
    description: 'Soft-twill straight-leg trousers cut with deep front pleats and clean ankle taper for effortless work-to-evening dressing.',
    price: 4900,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'cotton-chinos.jpg',
    colors: ['#d6d3d1', '#334155', '#0f172a'],
    stock: 24,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Soft Knit Merino Beanie',
    description: 'Breathable fine-gauge ribbed knit beanie in warm muted tones built for brisk morning commutes and winter travel.',
    price: 1750,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'merino-beanie.jpg',
    colors: ['#475569', '#0f172a', '#78350f'],
    stock: 36,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Minimal Chalk Canvas Trainers',
    description: 'Unbranded everyday low-top sneakers with natural gum sole edge, organic cotton laces, and cushioned cork footbed.',
    price: 5850,
    category: 'Shoes',
    imageUrl: IMG_SNEAKERS,
    imageName: 'chalk-canvas-trainers.jpg',
    colors: ['#f8fafc', '#e2e8f0', '#334155'],
    stock: 22,
    status: 'Active',
    isNewArrival: true,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
  {
    title: 'Boxy Organic Cotton Tee',
    description: 'Substantial 240gsm combed cotton tee with wide neckline rib and relaxed drop shoulder that holds shape wash after wash.',
    price: 2150,
    category: 'Apparel',
    imageUrl: IMG_SUNGLASSES,
    imageName: 'boxy-cotton-tee.jpg',
    colors: ['#fafaf9', '#0f172a', '#64748b'],
    stock: 48,
    status: 'Active',
    isNewArrival: false,
    sellerEmail: 'kanso@kansostudio.pk',
    sellerName: 'Kanso Studio',
    reviews: [],
  },
];
