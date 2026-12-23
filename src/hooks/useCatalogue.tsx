import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEMO_PRODUCTS } from '@/config/demoData';
import { DEFAULT_SITE_SETTINGS } from '@/config/siteConfig';
import {
  fetchCategories,
  fetchProducts,
  fetchSiteSettings,
} from '@/services/catalogueService';
import { Category, Product, SiteSettings } from '@/types';

interface CatalogueContextValue {
  products: Product[];
  categories: Category[];
  settings: SiteSettings;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats, sets] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchSiteSettings(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setSettings(sets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <CatalogueContext.Provider value={{ products, categories, settings, loading, error, refresh }}>
      {children}
    </CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const ctx = useContext(CatalogueContext);
  if (!ctx) throw new Error('useCatalogue must be used inside CatalogueProvider');
  return ctx;
}
