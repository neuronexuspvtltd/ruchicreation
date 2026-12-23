import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_COLLECTIONS, DEMO_PRODUCTS } from '@/config/demoData';
import { DEFAULT_CUSTOM_GIFT_SETTINGS, DEFAULT_SITE_SETTINGS } from '@/config/siteConfig';
import {
  fetchCategories,
  fetchCollections,
  fetchCustomGiftSettings,
  fetchProducts,
  fetchSiteSettings,
} from '@/services/catalogueService';
import { Category, Collection, CustomGiftSettings, Product, SiteSettings } from '@/types';

interface CatalogueContextValue {
  collections: Collection[];
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
  customGiftSettings: CustomGiftSettings;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [collections, setCollections] = useState<Collection[]>(DEFAULT_COLLECTIONS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [customGiftSettings, setCustomGiftSettings] = useState<CustomGiftSettings>(
    DEFAULT_CUSTOM_GIFT_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cols, cats, sets, customSets] = await Promise.all([
        fetchCollections(),
        fetchCategories(),
        fetchSiteSettings(),
        fetchCustomGiftSettings(),
      ]);
      const prods = await fetchProducts(cats);
      setCollections(cols);
      setCategories(cats);
      setProducts(prods);
      setSettings(sets);
      setCustomGiftSettings(customSets);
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
    <CatalogueContext.Provider
      value={{
        collections,
        categories,
        products,
        settings,
        customGiftSettings,
        loading,
        error,
        refresh,
      }}
    >
      {children}
    </CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const ctx = useContext(CatalogueContext);
  if (!ctx) throw new Error('useCatalogue must be used inside CatalogueProvider');
  return ctx;
}
