import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  IdCard,
  GraduationCap,
  Home,
  Edit3,
  Check,
  X,
  LogOut,
  Camera,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { user, updateUserProfile, logout } = useAuth();
  const { showToast } = useApp();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: user?.name || '',
    course: user?.course || '',
    hostel: user?.hostel || '',
    bio: user?.bio || '',
    interestsText: (user?.interests || []).join(', '),
    imageFile: null,
    imagePreview: '',
  });

  if (!user) {
    return (
      <DashboardLayout title="Profile">
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-10 text-center max-w-lg mx-auto">
          <h2 className="font-display text-xl font-semibold text-[#303331]">
            You are signed out
          </h2>
          <p className="text-sm text-[#777D77] mt-2">
            Sign in to view and customize your LPU Hooks student profile.
          </p>
          <Link to="/login" className="inline-block mt-5">
            <Button>Sign In</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile image must not exceed 5 MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const payload = new FormData();
    payload.append('name', form.name.trim() || user.name);
    payload.append('course', form.course.trim() || user.course);
    payload.append('hostel', form.hostel.trim() || user.hostel);
    payload.append('bio', form.bio.trim());
    payload.append('interests', form.interestsText);
    if (form.imageFile) {
      payload.append('profileImage', form.imageFile);
    }

    const result = await updateUserProfile(payload);
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      showToast(result.error, 'error');
      return;
    }

    showToast('Profile updated successfully!');
    setIsEditing(false);
  };

  return (
    <DashboardLayout title="Profile">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] overflow-hidden">
          {/* Subtle Charcoal Header Strip */}
          <div className="h-28 bg-[#303331] px-6 flex items-center justify-end">
            <span className="px-3 py-1 rounded-md bg-[#424743] text-[#F8F6F0] text-xs font-medium">
              LPU Student
            </span>
          </div>

          <div className="px-6 sm:px-8 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-6">
              <div className="flex items-end gap-4">
                <div className="relative">
                  <img
                    src={form.imagePreview || user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-white bg-white shadow-sm"
                  />
                  {isEditing && (
                    <label
                      title="Upload profile picture"
                      className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#71816C] text-white flex items-center justify-center shadow-sm hover:bg-[#5F6E5A] transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <div className="pb-1">
                  <h2 className="font-display text-2xl font-semibold text-[#303331]">
                    {user.name}
                  </h2>
                  <p className="text-sm text-[#777D77]">{user.course}</p>
                </div>
              </div>

              {!isEditing && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setError('');
                      setForm({
                        name: user.name,
                        course: user.course,
                        hostel: user.hostel,
                        bio: user.bio || '',
                        interestsText: (user.interests || []).join(', '),
                        imageFile: null,
                        imagePreview: '',
                      });
                      setIsEditing(true);
                    }}
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Profile
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      logout();
                      navigate('/', { replace: true });
                    }}
                    className="text-[#C47B55] hover:text-[#B26B46] hover:bg-[#F7ECE5]"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#F7ECE5] border border-[#C47B55] text-[#303331] text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Student Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <Input
                    label="Hostel / Residence"
                    value={form.hostel}
                    onChange={(e) => setForm({ ...form, hostel: e.target.value })}
                  />
                </div>
                <Input
                  label="Course & Year"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                />
                <div>
                  <label className="block text-sm font-medium text-[#303331] mb-1.5">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="w-full rounded-[10px] border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20"
                  />
                </div>
                <Input
                  label="Interests (comma separated)"
                  value={form.interestsText}
                  onChange={(e) =>
                    setForm({ ...form, interestsText: e.target.value })
                  }
                />
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setIsEditing(false);
                      setError('');
                    }}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </Button>
                  <Button type="submit" variant="sage" size="sm" disabled={saving}>
                    <Check className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                {user.bio && (
                  <p className="text-sm text-[#424743] leading-relaxed">
                    {user.bio}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <div className="flex items-center gap-2 text-xs text-[#777D77] mb-1">
                      <IdCard className="w-3.5 h-3.5 text-[#71816C]" />
                      Registration ID
                    </div>
                    <p className="text-sm font-semibold text-[#303331] truncate">
                      {user.registrationId || 'Not set'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <div className="flex items-center gap-2 text-xs text-[#777D77] mb-1">
                      <Mail className="w-3.5 h-3.5 text-[#71816C]" />
                      University Email
                    </div>
                    <p className="text-sm font-semibold text-[#303331] truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <div className="flex items-center gap-2 text-xs text-[#777D77] mb-1">
                      <GraduationCap className="w-3.5 h-3.5 text-[#71816C]" />
                      Course
                    </div>
                    <p className="text-sm font-semibold text-[#303331] truncate">
                      {user.course}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <div className="flex items-center gap-2 text-xs text-[#777D77] mb-1">
                      <Home className="w-3.5 h-3.5 text-[#71816C]" />
                      Hostel
                    </div>
                    <p className="text-sm font-semibold text-[#303331] truncate">
                      {user.hostel}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#303331] mb-3">
                    Campus Interests
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(user.interests || []).map((interest) => (
                      <span
                        key={interest}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#E9E1D2]/70 text-[#303331] border border-[#E5E2DA]"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
