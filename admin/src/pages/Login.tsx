import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  QrCode,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// File lives in the public/ folder
const logo = '/visitinglink-logo-black.png';

const features = [
  { icon: BookOpen, text: 'Create and manage portfolio books' },
  { icon: ImagePlus, text: 'Upload covers, logos and pages' },
  { icon: QrCode, text: 'Generate shareable QR codes' },
];

const inputClass =
  'w-full h-11 rounded-lg border border-slate-300 bg-white pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-50 disabled:text-slate-500';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white lg:grid lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <aside className="hidden lg:flex flex-col justify-between bg-slate-950 p-12 xl:p-16 text-white">
        {/* brightness-0 invert turns the black logo white on the dark panel */}
        <img
          src={logo}
          alt="VisitingLink"
          className="h-10 w-auto self-start object-contain brightness-0 invert"
        />

        <div className="max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Manage your portfolio in one place.
          </h2>
          <ul className="mt-10 space-y-5">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4 text-slate-300">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
                  <Icon className="h-5 w-5 text-blue-400" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} VisitingLink. All rights reserved.
        </p>
      </aside>

      {/* Sign-in form */}
      <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <img src={logo} alt="VisitingLink" className="mb-8 h-9 w-auto object-contain lg:hidden" />

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Sign in to your account
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your credentials to access the admin panel.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={`${inputClass} pr-3`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Authorised users only.
          </p>
        </div>
      </main>
    </div>
  );
}