import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../authStore';
import { ErrorState } from '../../../components/common/StatusStates';

export function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await register(email, password, fullName);
      } else {
        await login(email, password);
      }
      navigate(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto rounded-2xl border border-[#183B3A]/10 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
          Retrovital Account
        </p>
        <h1 className="mt-1 font-serif text-3xl text-[#183B3A]">
          {isRegister ? 'Create Account' : 'Log In'}
        </h1>
        <p className="mt-1.5 text-sm text-[#343A38]/80">
          {isRegister
            ? 'Register to purchase e-books or manage your Retrovital membership.'
            : 'Demo member: member@retrovital.demo / member1234'}
        </p>
      </div>

      {error && <ErrorState message={error} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="auth-name" className="block text-sm font-medium text-[#343A38]">
              Full name
            </label>
            <input
              id="auth-name"
              name="name"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#183B3A]/20 px-3.5 py-2 text-sm text-[#343A38]"
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="block text-sm font-medium text-[#343A38]">
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#183B3A]/20 px-3.5 py-2 text-sm text-[#343A38]"
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-sm font-medium text-[#343A38]">
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#183B3A]/20 px-3.5 py-2 text-sm text-[#343A38]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#183B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#183B3A]/90 disabled:opacity-50 cursor-pointer transition-colors"
        >
          {loading
            ? isRegister
              ? 'Creating account…'
              : 'Signing in…'
            : isRegister
              ? 'Create Account'
              : 'Log In'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setIsRegister(!isRegister)}
        className="text-sm font-medium text-[#D77D61] hover:underline cursor-pointer"
      >
        {isRegister ? 'Already have an account? Log in' : 'Need an account? Register'}
      </button>
    </div>
  );
}
