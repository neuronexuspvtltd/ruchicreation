import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Lock, Sparkles } from 'lucide-react';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { isFirebaseConfigured } from '@/firebase/config';
import { useAuth } from '@/hooks/useAuth';

export function AdminLoginPage() {
  const { isAdmin, isDemoAdmin, loading, login, enterDemoAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && (isAdmin || isDemoAdmin)) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please check credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterPreview = () => {
    enterDemoAdmin();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF9F0] px-4 py-12 paper-texture">
      <div className="w-full max-w-md border border-[#D6AD62]/45 bg-white p-8 shadow-[0_20px_50px_rgba(84,19,34,0.08)] sm:p-10">
        <div className="text-center">
          <img
            src={BRAND_LOGO_PATH}
            alt="Ruchi Creation Logo"
            className="mx-auto h-20 w-20 rounded-full object-cover ring-2 ring-[#D6AD62]/65"
          />
          <p className="mt-4 text-[10px] font-medium tracking-[0.26em] text-[#761B2D] uppercase">
            Boutique Management Console
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium text-[#541322]">Admin Sign In</h1>
        </div>

        {!isFirebaseConfigured && (
          <div className="mt-6 border border-[#D6AD62]/60 bg-[#F4EBDD]/70 p-4 text-xs leading-relaxed text-[#541322]">
            <p className="font-semibold">Firebase is not yet connected.</p>
            <p className="mt-1 text-[#6A5158]">
              Add your keys in <code className="bg-white px-1 py-0.5">.env</code> to enable live
              Firebase Authentication & Firestore. You can still preview the full Admin Dashboard
              locally right now.
            </p>
            <button
              type="button"
              onClick={handleEnterPreview}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-[#761B2D] bg-[#761B2D] px-4 py-2.5 text-[11px] font-medium tracking-[0.16em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E8CC91]" />
              Enter Preview Admin Mode
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ruchicreation.in"
              className="mt-2 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#541322] px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#761B2D] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5 text-[#E8CC91]" />
            {submitting ? 'Verifying...' : 'Sign In Securely'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#F4EBDD] pt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#6A5158] hover:text-[#761B2D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
