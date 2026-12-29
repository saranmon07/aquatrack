import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import Card from '../components/ui/Card';
import { useHydration } from '../context/HydrationContext';

/**
 * Registration screen backed by Supabase Auth when configured, or local preview mode otherwise.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { signUp } = useHydration();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage('');

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields to create your account.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);

    const { error: authError, needsEmailConfirmation } = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (authError) {
      setError(authError);
      return;
    }

    if (needsEmailConfirmation) {
      setSuccessMessage(
        'Account created! Please check your email inbox to confirm your address before signing in.'
      );
      return;
    }

    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-aqua-bg px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink-main dark:text-slate-100">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
            Start tracking your hydration and growing your virtual plant.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 py-2.5 pl-10 pr-4 text-sm text-ink-main placeholder:text-slate-400 focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="reg-email"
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
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 py-2.5 pl-10 pr-4 text-sm text-ink-main placeholder:text-slate-400 focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 py-2.5 pl-10 pr-4 text-sm text-ink-main placeholder:text-slate-400 focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-aqua-primary hover:text-aqua-dark">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
