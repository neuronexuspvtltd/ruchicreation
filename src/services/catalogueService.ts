import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/firebase/config';
import { DEFAULT_CATEGORIES, DEFAULT_COLLECTIONS, DEMO_PRODUCTS } from '@/config/demoData';
import { DEFAULT_CUSTOM_GIFT_SETTINGS, DEFAULT_SITE_SETTINGS } from '@/config/siteConfig';
import {
  Category,
  Collection,
  CustomEnquiry,
  CustomGiftSettings,
  Product,
  SiteSettings,
} from '@/types';

// Versioned local preview keys; v1 keys are gracefully migrated if found.
const LS_COLLECTIONS = 'rc_demo_collections_v2';
const LS_CATEGORIES = 'rc_demo_categories_v2';
const LS_PRODUCTS = 'rc_demo_products_v3';
const LS_PRODUCTS_LEGACY = 'rc_demo_products_v2';
const LS_SETTINGS = 'rc_demo_settings_v1';
const LS_CUSTOM_GIFT_SETTINGS = 'rc_demo_custom_gift_settings_v1';
const LS_CUSTOM_ENQUIRIES = 'rc_demo_custom_enquiries_v1';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in local preview mode
  }
}

/** Ensures legacy categories without collectionId/coverImage/isActive map cleanly. */
function normalizeCategory(c: Partial<Category> & { id: string; name: string }): Category {
  const defaultMatch = DEFAULT_CATEGORIES.find(
    (d) => d.id === c.id || d.slug === c.slug || d.name.toLowerCase() === c.name.toLowerCase()
  );
  const cover = c.coverImage || c.imageUrl || defaultMatch?.coverImage || '/images/cat-custom.jpg';
  return {
    id: c.id,
    collectionId: c.collectionId || defaultMatch?.collectionId || 'bouquets',
    name: c.name,
    slug: c.slug || defaultMatch?.slug || c.id,
    description: c.description || defaultMatch?.description || '',
    imageUrl: cover,
    coverImage: cover,
    displayOrder: c.displayOrder ?? defaultMatch?.displayOrder ?? 99,
    isActive: c.isActive !== false,
    featured: c.featured ?? defaultMatch?.featured ?? false,
  };
}

/** Ensures existing products without collectionId or pricingType continue to work seamlessly. */
function normalizeProduct(
  p: Partial<Product> & { id: string; name: string },
  categories: Category[]
): Product {
  // Map legacy categoryId aliases gracefully
  const aliasMap: Record<string, string> = {
    'snack-bouquets': 'snacks-bouquets',
    'custom-gifts': 'customized-gift-hampers',
    'birthday-gifts': 'special-bouquets',
    'anniversary-gifts': 'photo-led-heart-bouquets',
    'special-occasion-gifts': 'festival-hampers',
  };
  const resolvedCategoryId = aliasMap[p.categoryId || ''] || p.categoryId || 'chocolate-bouquets';
  const matchedCat =
    categories.find((c) => c.id === resolvedCategoryId || c.slug === resolvedCategoryId) ||
    DEFAULT_CATEGORIES.find((c) => c.id === resolvedCategoryId);

  const images = p.images?.length
    ? p.images
    : p.primaryImage
      ? [p.primaryImage]
      : ['/images/cat-chocolate.jpg'];

  const pricingType =
    p.pricingType || (p.startingPrice ? 'starting_from' : p.price ? 'starting_from' : 'enquiry');

  return {
    id: p.id,
    name: p.name,
    slug: p.slug || p.id,
    collectionId: p.collectionId || matchedCat?.collectionId || 'bouquets',
    categoryId: matchedCat?.id || resolvedCategoryId,
    categoryName: p.categoryName || matchedCat?.name || 'Custom Gifts',
    description: p.description || '',
    shortDescription: p.shortDescription || '',
    pricingType,
    price: p.price ?? null,
    startingPrice: p.startingPrice ?? null,
    isCustomizable: p.isCustomizable ?? true,
    images,
    primaryImage: p.primaryImage || images[0],
    available: p.available !== false,
    featured: Boolean(p.featured),
    displayOrder: p.displayOrder ?? 99,
    tags: p.tags || [],
    isDemo: Boolean(p.isDemo),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

// ============================================================
// COLLECTIONS
// ============================================================

export async function fetchCollections(): Promise<Collection[]> {
  if (!isFirebaseConfigured || !db) {
    const local = readLocal<Collection[]>(LS_COLLECTIONS, DEFAULT_COLLECTIONS);
    return [...local].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
  }

  const q = query(collection(db, 'collections'), orderBy('displayOrder', 'asc'));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return DEFAULT_COLLECTIONS;
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Collection, 'id'>),
  }));
}

export async function saveCollection(item: Collection): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Collection[]>(LS_COLLECTIONS, DEFAULT_COLLECTIONS);
    const exists = list.some((c) => c.id === item.id);
    const next = exists ? list.map((c) => (c.id === item.id ? item : c)) : [...list, item];
    writeLocal(LS_COLLECTIONS, next);
    return;
  }

  await setDoc(doc(db, 'collections', item.id), {
    name: item.name,
    slug: item.slug,
    description: item.description,
    coverImage: item.coverImage,
    displayOrder: item.displayOrder,
    isActive: item.isActive,
  });
}

export async function removeCollection(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Collection[]>(LS_COLLECTIONS, DEFAULT_COLLECTIONS);
    writeLocal(
      LS_COLLECTIONS,
      list.filter((c) => c.id !== id)
    );
    return;
  }
  await deleteDoc(doc(db, 'collections', id));
}

// ============================================================
// CATEGORIES
// ============================================================

export async function fetchCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured || !db) {
    const local = readLocal<Category[]>(LS_CATEGORIES, DEFAULT_CATEGORIES);
    return local
      .map((c) => normalizeCategory(c))
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }

  const q = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return DEFAULT_CATEGORIES;
  return snapshot.docs.map((d) =>
    normalizeCategory({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })
  );
}

export async function saveCategory(category: Category): Promise<void> {
  const cover = category.coverImage || category.imageUrl || '/images/cat-custom.jpg';
  const payload = {
    collectionId: category.collectionId || 'bouquets',
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: cover,
    coverImage: cover,
    displayOrder: category.displayOrder,
    isActive: category.isActive !== false,
    featured: Boolean(category.featured),
  };

  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Category[]>(LS_CATEGORIES, DEFAULT_CATEGORIES);
    const exists = list.some((c) => c.id === category.id);
    const record: Category = { id: category.id, ...payload };
    const next = exists
      ? list.map((c) => (c.id === category.id ? record : c))
      : [...list, record];
    writeLocal(LS_CATEGORIES, next);
    return;
  }

  await setDoc(doc(db, 'categories', category.id), payload);
}

export async function removeCategory(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Category[]>(LS_CATEGORIES, DEFAULT_CATEGORIES);
    writeLocal(
      LS_CATEGORIES,
      list.filter((c) => c.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, 'categories', id));
}

// ============================================================
// PRODUCTS
// ============================================================

export async function fetchProducts(categories: Category[] = DEFAULT_CATEGORIES): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) {
    let local = readLocal<Product[] | null>(LS_PRODUCTS, null);
    if (!local) {
      // Preserve any real items created in v1 before updating to v2
      const legacy = readLocal<Product[] | null>(LS_PRODUCTS_LEGACY, null);
      const customLegacy = legacy ? legacy.filter((p) => !p.isDemo) : [];
      local = [...customLegacy, ...DEMO_PRODUCTS];
    }
    return local
      .map((p) => normalizeProduct(p, categories))
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }

  const q = query(collection(db, 'products'), orderBy('displayOrder', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) =>
    normalizeProduct({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }, categories)
  );
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  const now = new Date().toISOString();
  const payload = { ...data, isDemo: false, createdAt: now, updatedAt: now };

  if (!isFirebaseConfigured || !db) {
    const list = await fetchProducts();
    const created: Product = { ...payload, id: `local-${Date.now()}` };
    writeLocal(LS_PRODUCTS, [created, ...list]);
    return created;
  }

  const ref = await addDoc(collection(db, 'products'), payload);
  return { ...payload, id: ref.id };
}

export async function updateProduct(id: string, data: Partial<Omit<Product, 'id'>>): Promise<void> {
  const now = new Date().toISOString();

  if (!isFirebaseConfigured || !db) {
    const list = await fetchProducts();
    const updated = list.map((p) =>
      p.id === id ? { ...p, ...data, isDemo: false, updatedAt: now } : p
    );
    writeLocal(LS_PRODUCTS, updated);
    return;
  }

  await updateDoc(doc(db, 'products', id), { ...data, isDemo: false, updatedAt: now });
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = await fetchProducts();
    writeLocal(
      LS_PRODUCTS,
      list.filter((p) => p.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, 'products', id));
}

// ============================================================
// SITE SETTINGS
// ============================================================

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!isFirebaseConfigured || !db) {
    return { ...DEFAULT_SITE_SETTINGS, ...readLocal<Partial<SiteSettings>>(LS_SETTINGS, {}) };
  }

  const snap = await getDoc(doc(db, 'settings', 'site'));
  if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
  return { ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    writeLocal(LS_SETTINGS, settings);
    return;
  }

  await setDoc(doc(db, 'settings', 'site'), settings, { merge: true });
}

// ============================================================
// CUSTOM GIFT SETTINGS & ENQUIRIES
// ============================================================

export async function fetchCustomGiftSettings(): Promise<CustomGiftSettings> {
  if (!isFirebaseConfigured || !db) {
    return {
      ...DEFAULT_CUSTOM_GIFT_SETTINGS,
      ...readLocal<Partial<CustomGiftSettings>>(LS_CUSTOM_GIFT_SETTINGS, {}),
    };
  }

  const snap = await getDoc(doc(db, 'settings', 'customGifts'));
  if (!snap.exists()) return DEFAULT_CUSTOM_GIFT_SETTINGS;
  return {
    ...DEFAULT_CUSTOM_GIFT_SETTINGS,
    ...(snap.data() as Partial<CustomGiftSettings>),
  };
}

export async function saveCustomGiftSettings(settings: CustomGiftSettings): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    writeLocal(LS_CUSTOM_GIFT_SETTINGS, settings);
    return;
  }

  await setDoc(doc(db, 'settings', 'customGifts'), settings, { merge: true });
}

export async function submitCustomEnquiry(
  enquiry: Omit<CustomEnquiry, 'id' | 'createdAt'>
): Promise<CustomEnquiry> {
  const payload = {
    ...enquiry,
    createdAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured || !db) {
    const list = readLocal<CustomEnquiry[]>(LS_CUSTOM_ENQUIRIES, []);
    const created: CustomEnquiry = { id: `enq-${Date.now()}`, ...payload };
    writeLocal(LS_CUSTOM_ENQUIRIES, [created, ...list]);
    return created;
  }

  const ref = await addDoc(collection(db, 'customEnquiries'), payload);
  return { id: ref.id, ...payload };
}

export async function fetchCustomEnquiries(): Promise<CustomEnquiry[]> {
  if (!isFirebaseConfigured || !db) {
    return readLocal<CustomEnquiry[]>(LS_CUSTOM_ENQUIRIES, []);
  }

  const q = query(collection(db, 'customEnquiries'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<CustomEnquiry, 'id'>),
  }));
}

export async function deleteCustomEnquiry(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<CustomEnquiry[]>(LS_CUSTOM_ENQUIRIES, []);
    writeLocal(
      LS_CUSTOM_ENQUIRIES,
      list.filter((e) => e.id !== id)
    );
    return;
  }
  await deleteDoc(doc(db, 'customEnquiries', id));
}

// ============================================================
// SEED DEFAULT CATALOGUE TO FIRESTORE (Idempotent — safe to re-run)
// ============================================================

export interface SeedSummary {
  collections: number;
  varieties: number;
  variants: number;
  settings: number;
}

/**
 * Uploads the 3 Collections, 33 Varieties, demo Product Variants, Site Settings,
 * and Custom Gift Settings to Firestore using deterministic document IDs and
 * `merge: true` so re-running never creates duplicates or wipes extra fields.
 */
export async function seedDefaultCatalogueToFirestore(): Promise<SeedSummary> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.local first.');
  }
  const firestore = db;
  const now = new Date().toISOString();

  await Promise.all(
    DEFAULT_COLLECTIONS.map((col) =>
      setDoc(
        doc(firestore, 'collections', col.id),
        {
          name: col.name,
          slug: col.slug,
          description: col.description,
          coverImage: col.coverImage,
          displayOrder: col.displayOrder,
          isActive: col.isActive,
          updatedAt: now,
        },
        { merge: true }
      )
    )
  );

  await Promise.all(
    DEFAULT_CATEGORIES.map((cat) =>
      setDoc(
        doc(firestore, 'categories', cat.id),
        {
          collectionId: cat.collectionId,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          coverImage: cat.coverImage || cat.imageUrl,
          displayOrder: cat.displayOrder,
          isActive: cat.isActive !== false,
          featured: Boolean(cat.featured),
          updatedAt: now,
        },
        { merge: true }
      )
    )
  );

  await Promise.all(
    DEMO_PRODUCTS.map((p) =>
      setDoc(
        doc(firestore, 'products', p.id),
        {
          name: p.name,
          slug: p.slug,
          collectionId: p.collectionId,
          categoryId: p.categoryId,
          categoryName: p.categoryName,
          shortDescription: p.shortDescription || '',
          description: p.description,
          pricingType: p.pricingType || 'custom',
          price: p.price ?? null,
          startingPrice: p.startingPrice ?? null,
          isCustomizable: p.isCustomizable ?? true,
          images: p.images,
          primaryImage: p.primaryImage,
          available: p.available,
          featured: p.featured,
          displayOrder: p.displayOrder,
          tags: p.tags || [],
          isDemo: Boolean(p.isDemo),
          updatedAt: now,
        },
        { merge: true }
      )
    )
  );

  await setDoc(doc(firestore, 'settings', 'site'), DEFAULT_SITE_SETTINGS, { merge: true });
  await setDoc(doc(firestore, 'settings', 'customGifts'), DEFAULT_CUSTOM_GIFT_SETTINGS, {
    merge: true,
  });

  return {
    collections: DEFAULT_COLLECTIONS.length,
    varieties: DEFAULT_CATEGORIES.length,
    variants: DEMO_PRODUCTS.length,
    settings: 2,
  };
}
