import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Info, Loader2 } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import Card from '../components/ui/Card';
import { useHydration } from '../context/HydrationContext';

/**
 * Login screen backed by Supabase Auth when configured, or local preview mode otherwise.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn, sendPasswordReset, isSupabaseConfigured, state } = useHydration();

  const [email, setEmail] = useState(state.user.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.');
      return;
    }

    setError('');
    setInfoMessage('');
    setSubmitting(true);

    const { error: authError } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (authError) {
      setError(authError);
      return;
    }

    navigate('/');
  };

  const handleForgotPassword = async () => {
    setError('');
    setInfoMessage('');

    if (isSupabaseConfigured && !email.trim()) {
      setError('Enter your email address above first, then click Forgot password?');
      return;
    }

    setResetting(true);
    const { error: resetError, message } = await sendPasswordReset(email.trim());
    setResetting(false);

    if (resetError) {
      setError(resetError);
    } else if (message) {
      setInfoMessage(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-aqua-bg px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink-main dark:text-slate-100">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
            Sign in to keep your daily hydration streak alive.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            {infoMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-aqua-light/70 px-3.5 py-2.5 text-xs text-aqua-dark dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMessage}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 py-2.5 pl-10 pr-4 text-sm text-ink-main placeholder:text-slate-400 focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-sm font-medium text-ink-main dark:text-slate-200"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-xs font-medium text-aqua-primary hover:text-aqua-dark disabled:opacity-50"
                >
                  {resetting ? 'Sending...' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 py-2.5 pl-10 pr-10 text-sm text-ink-main placeholder:text-slate-400 focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-main"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-aqua-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm aqua-transition hover:bg-aqua-dark focus:outline-none focus:ring-2 focus:ring-aqua-primary/40 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Log In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted dark:text-slate-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-aqua-primary hover:text-aqua-dark">
              Create one
            </Link>
          </p>
        </Card>

        <p className="mt-5 text-center text-xs text-ink-muted dark:text-slate-500">
          {isSupabaseConfigured
            ? 'Connected to Supabase authentication & cloud sync.'
            : 'Local demo mode — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local to enable cloud sync.'}
        </p>
      </div>
    </div>
  );
}
