import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { BrandLogo } from '@/components/common/BrandLogo';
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
  const location = useLocation();
  const fromState = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
  const redirectTarget = fromState ? `${fromState.pathname}${fromState.search || ''}` : null;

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
      if (redirectTarget && role === 'customer') {
        navigate(redirectTarget, { replace: true });
      } else if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'provider') {
        navigate(redirectTarget || '/partner/dashboard');
      } else {
        navigate(redirectTarget || '/dashboard');
      }
    } catch (err: any) {
      setApiError(err?.response?.data?.error?.message || 'Sign in failed. Check your credentials.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-5xl items-center px-4 py-12 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-[6px] border border-[#E3E6EC] bg-white shadow-zoho-float lg:grid-cols-2">
        <div className="hidden flex-col justify-between border-r border-[#E3E6EC] bg-[#F3F5F9] p-10 text-[#010101] lg:flex">
          <BrandLogo />
          <div className="space-y-4">
            <div className="h-[3px] w-10 bg-[#E42527]" />
            <h2 className="font-heading text-3xl font-bold leading-snug text-[#010101]">
              Sign in to explore RoadConnect services.
            </h2>
            <p className="text-sm leading-relaxed text-[#5C626E]">
              Sign in to search verified car rentals, cab services, on-site mechanics, and
              RoadConnect AI.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C626E]">
            Car Rentals · Cab Services · Roadside Support
          </p>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-heading text-2xl font-bold text-[#010101]">Sign In</h1>
          <p className="mt-1 text-sm text-[#5C626E]">
            {redirectTarget
              ? 'Sign in or create an account to explore this feature.'
              : 'Enter your email and password to continue.'}
          </p>

          {apiError && (
            <div className="mt-4 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs font-medium text-[#E42527]">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#010101]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C626E]" />
                <input
                  type="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] py-2.5 pl-10 pr-3 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-[#E42527]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#010101]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#056CB8] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C626E]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] py-2.5 pl-10 pr-10 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-[#5C626E] hover:text-[#010101]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#E42527]">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full uppercase tracking-wider text-xs font-bold"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-4 text-center">
            <p className="text-xs text-[#5C626E]">New to RoadConnect?</p>
            <Link
              to="/signup"
              state={{ from: fromState }}
              className="mt-1 inline-block text-sm font-bold text-[#F0483E] hover:underline"
            >
              Sign Up to Explore →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
