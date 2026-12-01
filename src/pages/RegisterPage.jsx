import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  User,
  IdCard,
  Mail,
  Lock,
  GraduationCap,
  Home,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const HOSTEL_OPTIONS = [
  'Boys Hostel 1',
  'Boys Hostel 2',
  'Boys Hostel 3',
  'Boys Hostel 4',
  'Boys Hostel 5',
  'Boys Hostel 6',
  'Girls Hostel 1',
  'Girls Hostel 2',
  'Girls Hostel 3',
  'Girls Hostel 4',
  'Girls Hostel 5',
  'Girls Hostel 6',
  'Day Scholar / Off-Campus',
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    registrationId: '',
    email: '',
    course: '',
    hostel: 'Boys Hostel 5',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }
    if (!form.registrationId.trim()) {
      nextErrors.registrationId = 'Registration ID is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'University email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid university email address.';
    }
    if (!form.course.trim()) {
      nextErrors.course = 'Course is required.';
    }
    if (!form.hostel.trim()) {
      nextErrors.hostel = 'Hostel is required.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    const result = await register({
      name: form.name,
      registrationId: form.registrationId.trim(),
      email: form.email,
      password: form.password,
      course: form.course,
      hostel: form.hostel,
    });
    setSubmitting(false);

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] grid lg:grid-cols-2">
      {/* Left Charcoal Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#303331] text-[#F8F6F0] p-12">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#71816C] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display font-semibold text-lg">LPU Hooks</span>
        </Link>

        <div className="space-y-6 max-w-md">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A8B8A2] mb-2">
              Join LPU Hooks
            </p>
            <h2 className="font-display text-3xl font-semibold leading-snug text-[#F8F6F0]">
              Find your people. Make campus count.
            </h2>
            <p className="mt-3 text-[#E9E1D2]/85 text-sm leading-relaxed">
              Create your student account with your Registration ID to join sports
              matches, build hackathon teams, and host campus events.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#424743]">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80"
              alt="Students collaborating on campus"
              className="w-full h-52 object-cover"
            />
          </div>
        </div>

        <p className="text-xs text-[#E9E1D2]/60">
          LPU Hooks • Built for student collaboration across hostels &amp; blocks
        </p>
      </div>

      {/* Right Warm Ivory + White Form Card */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-[#F8F6F0]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_4px_24px_rgba(48,51,49,0.05)] p-7 sm:p-9">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#303331] text-white flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display font-semibold text-lg text-[#303331]">
              LPU <span className="text-[#71816C]">Hooks</span>
            </span>
          </div>

          <h1 className="font-display text-2xl font-semibold text-[#303331]">
            Create your account
          </h1>
          <p className="text-sm text-[#777D77] mt-1">
            Sign up with your LPU student details.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-[#F7ECE5] border border-[#C47B55] text-[#303331] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Full Name"
              type="text"
              icon={User}
              placeholder="Riya Verma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Course"
                type="text"
                icon={GraduationCap}
                placeholder="B.Tech CSE"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                error={errors.course}
              />

              <div>
                <label
                  htmlFor="register-hostel"
                  className="block text-sm font-medium text-[#303331] mb-1.5"
                >
                  Hostel
                </label>
                <div className="relative">
                  <Home className="w-4 h-4 text-[#777D77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="register-hostel"
                    value={form.hostel}
                    onChange={(e) => setForm({ ...form, hostel: e.target.value })}
                    className={`w-full rounded-[10px] border bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:ring-2 focus:ring-[#71816C]/20 ${
                      errors.hostel
                        ? 'border-[#C47B55] focus:border-[#C47B55]'
                        : 'border-[#E5E2DA] focus:border-[#71816C]'
                    }`}
                  >
                    {HOSTEL_OPTIONS.map((hostel) => (
                      <option key={hostel} value={hostel}>
                        {hostel}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.hostel && (
                  <p className="mt-1.5 text-xs font-medium text-[#B26B46]">
                    {errors.hostel}
                  </p>
                )}
              </div>
            </div>

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <Input
              label="Confirm Password"
              type="password"
              icon={Lock}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              error={errors.confirmPassword}
            />

            <Button type="submit" className="w-full mt-2" size="lg" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Sign Up'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#777D77]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#71816C] hover:text-[#303331] transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
