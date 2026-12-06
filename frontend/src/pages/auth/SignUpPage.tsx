import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import type { AuthTokenResponse } from '@/types/api';

const signUpSchema = z
  .object({
    full_name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    phone_number: z.string().min(10, 'Enter a valid mobile number'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/\d/, 'Include at least one number'),
    confirm_password: z.string(),
    role: z.enum(['customer', 'provider']),
    accept_terms: z.boolean().refine((v) => v === true, 'You must accept the terms'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

type SignUpForm = z.infer<typeof signUpSchema>;

export function SignUpPage() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'provider' ? 'provider' : 'customer';
  const navigate = useNavigate();
  const location = useLocation();
  const fromState = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
  const redirectTarget = fromState ? `${fromState.pathname}${fromState.search || ''}` : null;

  const { setAuth } = useAuthStore();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      role: defaultRole,
      accept_terms: false,
    },
  });

  const passwordVal = watch('password') || '';
  const strengthScore =
    (passwordVal.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(passwordVal) ? 1 : 0) +
    (/[a-z]/.test(passwordVal) ? 1 : 0) +
    (/\d/.test(passwordVal) ? 1 : 0);

  const onSubmit = async (data: SignUpForm) => {
    setApiError(null);
    try {
      const res = await apiClient.post<AuthTokenResponse>('/auth/register', {
        full_name: data.full_name,
        email: data.email,
        phone_number: data.phone_number,
        password: data.password,
        role: data.role,
      });
      setAuth(res.data.access_token, res.data.user);
      if (data.role === 'provider') {
        navigate('/partner/register');
      } else {
        navigate(redirectTarget || '/explore', { replace: true });
      }
    } catch (err: any) {
      setApiError(
        err?.response?.data?.error?.message || 'Registration failed. Please check your details.',
      );
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-[10px] border border-[#E3E6EC] bg-white p-6 shadow-sm sm:p-8">
        <span className="eyebrow inline-block rounded-full border border-[#BFDBFE] bg-[#EBF5FF] px-3 py-0.5 text-[#056CB8]">
          Create Account
        </span>
        <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#010101]">
          Sign Up to Explore RoadConnect
        </h1>
        <p className="mt-1 text-sm text-[#5C626E]">
          Create your free account to access car rentals, cab services, roadside assistance, and AI
          support.
        </p>

        {apiError && (
          <div className="mt-4 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs font-medium text-[#E42527]">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#010101]">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-[#D5DCE6] p-3 text-sm font-medium text-[#010101] has-[:checked]:border-[#056CB8] has-[:checked]:bg-[#E0EDFD]/60">
                <input type="radio" value="customer" {...register('role')} />
                Customer / Traveller
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-[#D5DCE6] p-3 text-sm font-medium text-[#010101] has-[:checked]:border-[#089949] has-[:checked]:bg-[#E6F6EC]">
                <input type="radio" value="provider" {...register('role')} />
                Service Provider
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#010101]">Full Name</label>
            <input
              type="text"
              {...register('full_name')}
              placeholder="Karthik Subramanian"
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-[#E42527]">{errors.full_name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#010101]">Email</label>
              <input
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#E42527]">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#010101]">
                Mobile Number
              </label>
              <input
                type="tel"
                {...register('phone_number')}
                placeholder="+919876543210"
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
              />
              {errors.phone_number && (
                <p className="mt-1 text-xs text-[#E42527]">{errors.phone_number.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#010101]">Password</label>
            <input
              type="password"
              {...register('password')}
              placeholder="Min 8 chars, upper, lower & number"
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1.5 flex-1 rounded-[2px] ${
                    strengthScore >= level
                      ? strengthScore >= 4
                        ? 'bg-[#089949]'
                        : 'bg-[#FED600]'
                      : 'bg-[#E3E6EC]'
                  }`}
                />
              ))}
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[#E42527]">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#010101]">
              Confirm Password
            </label>
            <input
              type="password"
              {...register('confirm_password')}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            />
            {errors.confirm_password && (
              <p className="mt-1 text-xs text-[#E42527]">{errors.confirm_password.message}</p>
            )}
          </div>

          <label className="flex items-start gap-2 text-xs text-[#5C626E]">
            <input type="checkbox" {...register('accept_terms')} className="mt-0.5" />
            <span>
              I agree to the{' '}
              <Link to="/terms" className="text-[#056CB8] underline">
                Terms & Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-[#056CB8] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.accept_terms && (
            <p className="text-xs text-[#E42527]">{errors.accept_terms.message}</p>
          )}

          <Button
            type="submit"
            className="w-full uppercase tracking-wider text-xs font-bold"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Sign Up to Explore'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C626E]">
          Already have an account?{' '}
          <Link
            to="/signin"
            state={{ from: fromState }}
            className="font-semibold text-[#056CB8] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
