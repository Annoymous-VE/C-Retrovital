import { FormEvent, useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../authStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { user, token, isCheckingAuth, login, register } = useAuthStore();
  const navigate = useNavigate();
  const redirect = searchParams.get('redirect') || '/store';

  useEffect(() => {
    setIsRegister(searchParams.get('mode') === 'register');
  }, [searchParams]);

  if (isCheckingAuth) {
    return <LoadingState message="Checking session…" />;
  }

  if (token && user) {
    return <Navigate to={redirect} replace />;
  }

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
    <div className="max-w-md mx-auto rounded-2xl border border-[#153534]/12 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
          Retrovital Account
        </p>
        <h1 className="mt-1 font-serif text-3xl text-[#153534]">
          {isRegister ? 'Create Account' : 'Log In'}
        </h1>
        <p className="mt-1.5 text-sm text-[#4E5653]">
          {isRegister
            ? 'Register to purchase e-books or manage your Retrovital membership.'
            : 'Demo member: member@retrovital.demo / member1234'}
        </p>
      </div>

      {error && <ErrorState message={error} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="auth-name" className="block text-sm font-medium text-[#222927]">
              Full name
            </label>
            <input
              id="auth-name"
              name="name"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="block text-sm font-medium text-[#222927]">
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
            className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-sm font-medium text-[#222927]">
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
            className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90 disabled:opacity-50 cursor-pointer transition-colors"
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
        className="text-sm font-semibold text-[#B54E33] hover:underline cursor-pointer"
      >
        {isRegister ? 'Already have an account? Log in' : 'Need an account? Register'}
      </button>
    </div>
  );
}
