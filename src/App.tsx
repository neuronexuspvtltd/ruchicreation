import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/hooks/useAuth';
import { CatalogueProvider } from '@/hooks/useCatalogue';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/HomePage';
import { LogoSplashIntro } from '@/components/LogoSplashIntro';

// Code-split secondary & admin routes for fast initial load
const CataloguePage = lazy(() =>
  import('@/pages/CataloguePage').then((m) => ({ default: m.CataloguePage }))
);
const CollectionPage = lazy(() =>
  import('@/pages/CollectionPage').then((m) => ({ default: m.CollectionPage }))
);
const SubCategoryProductsPage = lazy(() =>
  import('@/pages/SubCategoryProductsPage').then((m) => ({ default: m.SubCategoryProductsPage }))
);
const CustomGiftsPage = lazy(() =>
  import('@/pages/CustomGiftsPage').then((m) => ({ default: m.CustomGiftsPage }))
);
const ProductDetailPage = lazy(() =>
  import('@/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);

const AdminLoginPage = lazy(() =>
  import('@/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('@/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverviewPage = lazy(() =>
  import('@/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminProductsPage = lazy(() =>
  import('@/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminCustomGiftsPage = lazy(() =>
  import('@/admin/AdminCustomGiftsPage').then((m) => ({ default: m.AdminCustomGiftsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF9F0]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#D6AD62] border-t-[#761B2D]" />
    </div>
  );
}

function LegacyCollectionRedirect() {
  const { collectionSlug } = useParams<{ collectionSlug: string }>();
  const [searchParams] = useSearchParams();
  const sub = searchParams.get('category');
  const target = sub
    ? `/category/${collectionSlug}/${encodeURIComponent(sub)}`
    : `/category/${collectionSlug}`;
  return <Navigate to={target} replace />;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CatalogueProvider>
          <LogoSplashIntro />
          <BrowserRouter>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                {/* Public Boutique Storefront */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/collection" element={<CataloguePage />} />
                  <Route path="/collection/:slug" element={<ProductDetailPage />} />
                  <Route path="/category/:categorySlug" element={<CollectionPage />} />
                  <Route
                    path="/category/:categorySlug/:subCategorySlug"
                    element={<SubCategoryProductsPage />}
                  />
                  {/* Backward-compatible redirect for previously shared links */}
                  <Route
                    path="/collections/:collectionSlug"
                    element={<LegacyCollectionRedirect />}
                  />
                  <Route path="/custom-gifts" element={<CustomGiftsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>

                {/* Admin Console */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="custom-gifts" element={<AdminCustomGiftsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </CatalogueProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
