import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { isFirebaseConfigured } from '@/firebase/config';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products / Variants', to: '/admin/products', icon: Package },
  { label: 'Collections & Varieties', to: '/admin/categories', icon: FolderTree },
  { label: 'Custom Gifts', to: '/admin/custom-gifts', icon: Sparkles },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const { user, isAdmin, isDemoAdmin, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F0]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#D6AD62] border-t-[#761B2D]" />
          <p className="mt-4 text-xs tracking-[0.2em] text-[#541322] uppercase">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin && !isDemoAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#541322] text-[#FFF9F0]">
      <div className="flex items-center justify-between border-b border-[#D6AD62]/20 px-5 py-6">
        <Link to="/admin" className="flex items-center gap-3">
          <img
            src={BRAND_LOGO_PATH}
            alt="Ruchi Creation"
            className="h-11 w-11 rounded-full bg-white object-cover ring-1 ring-[#D6AD62]/60"
          />
          <div>
            <p className="font-display text-base font-semibold leading-tight text-[#FFF9F0]">
              Ruchi Creation
            </p>
            <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">Admin Studio</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="text-[#E8CC91] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Admin navigation">
        {ADMIN_NAV.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'border-l-2 border-[#E8CC91] bg-[#761B2D] text-[#E8CC91]'
                  : 'border-l-2 border-transparent text-[#FFF9F0]/75 hover:bg-[#761B2D]/50 hover:text-[#FFF9F0]'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#D6AD62]/20 p-4">
        <Link
          to="/"
          target="_blank"
          className="mb-2 flex items-center justify-center gap-2 border border-[#D6AD62]/40 px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#E8CC91] uppercase transition-colors hover:bg-[#D6AD62] hover:text-[#541322]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF9F0]/70 uppercase transition-colors hover:text-[#FFF9F0]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF6F0] text-[#352329]">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#352329]/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#D6AD62]/25 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#D6AD62]/40 text-[#541322] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            {!isFirebaseConfigured && (
              <span className="border border-[#D6AD62]/70 bg-[#FFF9F0] px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                Preview Mode (Local Storage)
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-[#6A5158]">
            <span className="hidden sm:inline">{user?.email || 'Preview Administrator'}</span>
            <span className="h-2 w-2 rounded-full bg-[#25D366]" title="Session Active" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
