import { zodResolver } from '@hookform/resolvers/zod';
import { Car, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import type { AuthTokenResponse } from '@/types/api';

const signInSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type SignInForm = z.infer<typeof signInSchema>;

export function SignInPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = async (data: SignInForm) => {
    setApiError(null);
    try {
      const res = await apiClient.post<AuthTokenResponse>('/auth/login', data);
      setAuth(res.data.access_token, res.data.user);
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'provider') navigate('/partner/dashboard');
      else navigate('/dashboard');
    } catch (err: any) {
      setApiError(err?.response?.data?.error?.message || 'Sign in failed. Check your credentials.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-brand-border bg-white shadow-lg lg:grid-cols-2">
        <div className="hidden flex-col justify-between border-r border-slate-200 bg-gradient-to-br from-blue-50 via-slate-50 to-teal-50 p-10 text-slate-900 lg:flex">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-white text-brand-blue shadow-sm">
              <Car className="h-5 w-5" />
            </div>
            <span className="font-heading text-xl font-bold text-slate-900">RoadConnect</span>
          </div>
          <div className="space-y-4">
            <h2 className="font-heading text-3xl font-bold leading-snug text-slate-900">
              Welcome back to your travel & roadside companion.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in to access saved providers, manage your business availability, or chat with
              RoadConnect AI.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Tamil Nadu Car Rentals · Cabs · Roadside Support
          </p>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-heading text-2xl font-bold text-brand-navy">Sign In</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Enter your email and password to continue.
          </p>

          {apiError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-brand-text">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-brand-muted" />
                <input
                  type="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-brand-border py-2.5 pl-10 pr-3 text-sm focus:border-brand-blue focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-brand-text">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-brand-blue">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-brand-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-brand-border py-2.5 pl-10 pr-10 text-sm focus:border-brand-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-brand-muted hover:text-brand-text"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-brand-muted">
            New to RoadConnect?{' '}
            <Link to="/signup" className="font-semibold text-brand-blue hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
