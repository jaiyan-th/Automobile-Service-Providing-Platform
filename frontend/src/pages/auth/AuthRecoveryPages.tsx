import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const res = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
      setMessage(res.data.message);
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || 'Unable to send reset email.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-zoho-card">
        <h1 className="font-heading text-2xl font-bold text-[#010101]">Forgot Password</h1>
        <p className="mt-1 text-sm text-[#5C626E]">
          Enter your email to receive a password reset link.
        </p>
        {message && (
          <div className="mt-4 rounded-[4px] border border-[#B7E4C7] bg-[#E6F6EC] p-3 text-xs text-[#089949]">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs text-[#E42527]">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm focus:border-[#056CB8] focus:bg-white focus:outline-none"
          />
          <Button type="submit" className="w-full">
            Send Reset Link
          </Button>
        </form>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await apiClient.post<{ message: string }>('/auth/reset-password', {
        token,
        new_password: newPassword,
      });
      setStatus(res.data.message);
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || 'Password reset failed.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-zoho-card">
        <h1 className="font-heading text-2xl font-bold text-[#010101]">Reset Password</h1>
        {status && (
          <div className="mt-4 rounded-[4px] border border-[#B7E4C7] bg-[#E6F6EC] p-3 text-xs text-[#089949]">
            {status}{' '}
            <Link to="/signin" className="font-semibold underline">
              Sign In
            </Link>
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs text-[#E42527]">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New strong password"
            className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm focus:border-[#056CB8] focus:bg-white focus:outline-none"
          />
          <Button type="submit" className="w-full">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('Verification token is missing.');
      return;
    }
    apiClient
      .post<{ message: string }>('/auth/verify-email', { token })
      .then((res) => setStatus(res.data.message))
      .catch(() => setStatus('Invalid or expired verification token.'));
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-zoho-card">
        <h1 className="font-heading text-2xl font-bold text-[#010101]">Email Verification</h1>
        <p className="mt-3 text-sm text-[#5C626E]">{status}</p>
        <Link to="/signin" className="mt-6 inline-block">
          <Button>Go to Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
