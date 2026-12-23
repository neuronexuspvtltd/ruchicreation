import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  addDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/firebase/config';
import { DEFAULT_CATEGORIES, DEMO_PRODUCTS } from '@/config/demoData';
import { DEFAULT_SITE_SETTINGS } from '@/config/siteConfig';
import { Category, Product, SiteSettings } from '@/types';

const LS_PRODUCTS = 'rc_demo_products_v1';
const LS_CATEGORIES = 'rc_demo_categories_v1';
const LS_SETTINGS = 'rc_demo_settings_v1';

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
    // Ignore quota errors in demo mode
  }
}

// ============================================================
// PRODUCTS
// ============================================================

export async function fetchProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) {
    const local = readLocal<Product[]>(LS_PRODUCTS, DEMO_PRODUCTS);
    return [...local].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }

  const q = query(collection(db, 'products'), orderBy('displayOrder', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  const now = new Date().toISOString();
  const payload = { ...data, isDemo: false, createdAt: now, updatedAt: now };

  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Product[]>(LS_PRODUCTS, DEMO_PRODUCTS);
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
    const list = readLocal<Product[]>(LS_PRODUCTS, DEMO_PRODUCTS);
    const updated = list.map((p) => (p.id === id ? { ...p, ...data, isDemo: false, updatedAt: now } : p));
    writeLocal(LS_PRODUCTS, updated);
    return;
  }

  await updateDoc(doc(db, 'products', id), { ...data, isDemo: false, updatedAt: now });
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Product[]>(LS_PRODUCTS, DEMO_PRODUCTS);
    writeLocal(
      LS_PRODUCTS,
      list.filter((p) => p.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, 'products', id));
}

// ============================================================
// CATEGORIES
// ============================================================

export async function fetchCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured || !db) {
    const local = readLocal<Category[]>(LS_CATEGORIES, DEFAULT_CATEGORIES);
    return [...local].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }

  const q = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return DEFAULT_CATEGORIES;
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
}

export async function saveCategory(category: Category): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const list = readLocal<Category[]>(LS_CATEGORIES, DEFAULT_CATEGORIES);
    const exists = list.some((c) => c.id === category.id);
    const next = exists
      ? list.map((c) => (c.id === category.id ? category : c))
      : [...list, category];
    writeLocal(LS_CATEGORIES, next);
    return;
  }

  await setDoc(doc(db, 'categories', category.id), {
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    displayOrder: category.displayOrder,
    featured: Boolean(category.featured),
  });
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
