import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, IdCard, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ registrationId: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fromPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  const validate = () => {
    const nextErrors = {};
    if (!form.registrationId.trim()) {
      nextErrors.registrationId = 'Registration ID is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'University email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    const result = await login({
      registrationId: form.registrationId.trim(),
      email: form.email,
      password: form.password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate(fromPath, { replace: true });
  };

  return (
    <div className="min-h-screen bg-black grid lg:grid-cols-2">
      {/* Left Charcoal Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0A0A0A] border-r border-[#292929] text-[#CFBFA0] p-12">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display font-semibold text-lg">
            LPU <span className="text-[#FA3518]">Hooks</span>
          </span>
        </Link>

        <div className="space-y-6 max-w-md">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FA3518] mb-2">
              Student Portal
            </p>
            <h2 className="font-display text-3xl font-semibold leading-snug text-[#CFBFA0]">
              Find your people. Make campus count.
            </h2>
            <p className="mt-3 text-[#CFBFA0/75] text-sm leading-relaxed">
              Sign in with your Registration ID and university email to discover hostel
              matches, hackathon squads, and campus workshops.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#CFBFA0/50]">
          LPU Hooks • Built for student collaboration across hostels &amp; blocks
        </p>
      </div>

      {/* Right Dark Form Card */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-black">
        <div className="w-full max-w-md bg-[#111111] rounded-xl border border-[#292929] p-7 sm:p-9">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display font-semibold text-lg text-[#CFBFA0]">
              LPU <span className="text-[#FA3518]">Hooks</span>
            </span>
          </div>

          <h1 className="font-display text-2xl font-semibold text-[#CFBFA0]">
            Sign in to LPU Hooks
          </h1>
          <p className="text-sm text-[#CFBFA0/75] mt-1">
            Enter your student credentials to continue.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Registration ID"
              type="text"
              icon={IdCard}
              placeholder="12204567"
              value={form.registrationId}
              onChange={(e) =>
                setForm({ ...form, registrationId: e.target.value })
              }
              error={errors.registrationId}
            />

            <Input
              label="University Email"
              type="email"
              icon={Mail}
              placeholder="name.regno@lpu.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <Button type="submit" className="w-full mt-2" size="lg" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#CFBFA0/75]">
            New to LPU Hooks?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#FA3518] hover:text-[#D92B14] transition-colors"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
