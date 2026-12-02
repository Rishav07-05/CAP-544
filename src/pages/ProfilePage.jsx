import { useMemo, useState } from 'react';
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
  Award,
  Users,
  Code2,
  Sparkles,
  Compass,
  Briefcase,
  CheckCircle2,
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
    technicalSkillsText: (user?.technicalSkills || []).join(', '),
    nonTechnicalSkillsText: (user?.nonTechnicalSkills || []).join(', '),
    preferredCollaborationAreasText: (user?.preferredCollaborationAreas || []).join(', '),
    preferredRolesText: (user?.preferredRoles || []).join(', '),
    lookingForTeammates: Boolean(user?.lookingForTeammates),
    imageFile: null,
    imagePreview: '',
  });

  const profileStrength = useMemo(() => {
    if (!user) return { percent: 0, completed: 0, total: 8, missing: [] };
    const checks = [
      { label: 'Full Name', done: Boolean(user.name?.trim()) },
      { label: 'Short Bio', done: Boolean(user.bio?.trim()) },
      { label: 'Course & Hostel', done: Boolean(user.course?.trim() && user.hostel?.trim()) },
      { label: 'Campus Interests', done: (user.interests || []).length > 0 },
      { label: 'Technical Skills', done: (user.technicalSkills || []).length > 0 },
      { label: 'Non-Technical Skills', done: (user.nonTechnicalSkills || []).length > 0 },
      { label: 'Collaboration Areas', done: (user.preferredCollaborationAreas || []).length > 0 },
      { label: 'Preferred Roles', done: (user.preferredRoles || []).length > 0 },
    ];
    const completed = checks.filter((c) => c.done).length;
    const missing = checks.filter((c) => !c.done).map((c) => c.label);
    return {
      percent: Math.round((completed / checks.length) * 100),
      completed,
      total: checks.length,
      missing,
    };
  }, [user]);

  if (!user) {
    return (
      <DashboardLayout title="Profile">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-10 text-center max-w-lg mx-auto">
          <h2 className="font-heading text-xl text-[#CFBFA0]">
            You are signed out
          </h2>
          <p className="text-sm text-[#CFBFA0]/75 mt-2">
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

  const startEditing = () => {
    setError('');
    setForm({
      name: user.name,
      course: user.course,
      hostel: user.hostel,
      bio: user.bio || '',
      interestsText: (user.interests || []).join(', '),
      technicalSkillsText: (user.technicalSkills || []).join(', '),
      nonTechnicalSkillsText: (user.nonTechnicalSkills || []).join(', '),
      preferredCollaborationAreasText: (user.preferredCollaborationAreas || []).join(', '),
      preferredRolesText: (user.preferredRoles || []).join(', '),
      lookingForTeammates: Boolean(user.lookingForTeammates),
      imageFile: null,
      imagePreview: '',
    });
    setIsEditing(true);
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
    payload.append('technicalSkills', form.technicalSkillsText);
    payload.append('nonTechnicalSkills', form.nonTechnicalSkillsText);
    payload.append('preferredCollaborationAreas', form.preferredCollaborationAreasText);
    payload.append('preferredRoles', form.preferredRolesText);
    payload.append('lookingForTeammates', String(form.lookingForTeammates));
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
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Hero Identity Card */}
        <div className="bg-[#111111] rounded-xl border border-[#292929] overflow-hidden">
          <div className="h-32 bg-[#0A0A0A] border-b border-[#292929] px-6 py-4 flex items-start justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#181818] border border-[#292929] text-[#CFBFA0] text-xs font-semibold">
              <GraduationCap className="w-3.5 h-3.5 text-[#FA3518]" />
              LPU Student Identity
            </span>
            {user.lookingForTeammates && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30">
                <Users className="w-3.5 h-3.5" />
                Looking for Teammates
              </span>
            )}
          </div>

          <div className="px-6 sm:px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 -mt-14 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="relative w-fit">
                  <img
                    src={form.imagePreview || user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-[#111111] bg-[#181818]"
                  />
                  {isEditing && (
                    <label
                      title="Upload profile picture"
                      className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#FA3518] text-black flex items-center justify-center hover:bg-[#D92B14] transition-colors cursor-pointer"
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

                <div className="space-y-1 pb-1">
                  <h1 className="font-heading text-2xl sm:text-3xl text-[#CFBFA0]">
                    {user.name}
                  </h1>
                  <p className="text-sm font-medium text-[#CFBFA0]/80">
                    {user.course} • {user.hostel}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#CFBFA0]/65">
                    <span className="inline-flex items-center gap-1.5">
                      <IdCard className="w-3.5 h-3.5 text-[#FA3518]" />
                      {user.registrationId || 'Not set'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#FA3518]" />
                      {user.email}
                    </span>
                  </div>
                </div>
              </div>

              {!isEditing && (
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link to="/skill-passport">
                    <Button size="sm">
                      <Award className="w-4 h-4" />
                      Skill Passport
                    </Button>
                  </Link>
                  <Button variant="secondary" size="sm" onClick={startEditing}>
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
                    className="text-[#FA3518] hover:text-[#FA3518] hover:bg-[#FA3518]/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-[#292929]">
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
                  <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Share a quick intro about your interests, projects, and campus goals..."
                    className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0]/45 focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                  />
                </div>
                <Input
                  label="Interests (comma separated)"
                  placeholder="e.g. Hackathons, AI, Photography, Volunteering"
                  value={form.interestsText}
                  onChange={(e) =>
                    setForm({ ...form, interestsText: e.target.value })
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Technical Skills (comma separated)"
                    placeholder="e.g. React, Node.js, Python, Figma"
                    value={form.technicalSkillsText}
                    onChange={(e) =>
                      setForm({ ...form, technicalSkillsText: e.target.value })
                    }
                  />
                  <Input
                    label="Non-Technical Skills (comma separated)"
                    placeholder="e.g. Public Speaking, Event Management, Writing"
                    value={form.nonTechnicalSkillsText}
                    onChange={(e) =>
                      setForm({ ...form, nonTechnicalSkillsText: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Preferred Collaboration Areas"
                    placeholder="e.g. Web Apps, SIH Hackathon, Research"
                    value={form.preferredCollaborationAreasText}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        preferredCollaborationAreasText: e.target.value,
                      })
                    }
                  />
                  <Input
                    label="Preferred Team Roles"
                    placeholder="e.g. Frontend Developer, UI/UX Designer, Presenter"
                    value={form.preferredRolesText}
                    onChange={(e) =>
                      setForm({ ...form, preferredRolesText: e.target.value })
                    }
                  />
                </div>
                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.lookingForTeammates}
                    onChange={(e) =>
                      setForm({ ...form, lookingForTeammates: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#FA3518] rounded"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#CFBFA0]">
                      Open to Teaming Up
                    </p>
                    <p className="text-xs text-[#CFBFA0]/70">
                      Show your profile as actively looking for teammates on Find Teammates.
                    </p>
                  </div>
                </label>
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
                  <Button type="submit" size="sm" disabled={saving}>
                    <Check className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 pt-4 border-t border-[#292929]">
                <p className="text-sm text-[#CFBFA0]/85 leading-relaxed">
                  {user.bio?.trim()
                    ? user.bio
                    : 'No bio added yet. Add a short introduction to help teammates know what you enjoy building and joining.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <div className="flex items-center gap-2 text-xs text-[#CFBFA0]/65 mb-1">
                      <IdCard className="w-3.5 h-3.5 text-[#FA3518]" />
                      Registration ID
                    </div>
                    <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                      {user.registrationId || 'Not set'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <div className="flex items-center gap-2 text-xs text-[#CFBFA0]/65 mb-1">
                      <Mail className="w-3.5 h-3.5 text-[#FA3518]" />
                      University Email
                    </div>
                    <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <div className="flex items-center gap-2 text-xs text-[#CFBFA0]/65 mb-1">
                      <GraduationCap className="w-3.5 h-3.5 text-[#FA3518]" />
                      Course
                    </div>
                    <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                      {user.course}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <div className="flex items-center gap-2 text-xs text-[#CFBFA0]/65 mb-1">
                      <Home className="w-3.5 h-3.5 text-[#FA3518]" />
                      Hostel
                    </div>
                    <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                      {user.hostel}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Profile Completion + Campus Interests Row */}
        {!isEditing && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Profile Strength Card */}
              <div className="lg:col-span-5 bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-heading text-lg text-[#CFBFA0]">
                      Profile Strength
                    </h2>
                    <span className="font-heading text-2xl text-[#FA3518]">
                      {profileStrength.percent}%
                    </span>
                  </div>
                  <p className="text-xs text-[#CFBFA0]/70">
                    {profileStrength.completed} of {profileStrength.total} profile sections completed
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="w-full h-2.5 bg-[#181818] rounded-full overflow-hidden border border-[#292929]">
                    <div
                      className="h-full bg-[#FA3518] rounded-full transition-all duration-300"
                      style={{ width: `${profileStrength.percent}%` }}
                    />
                  </div>
                  {profileStrength.missing.length > 0 ? (
                    <p className="text-xs text-[#CFBFA0]/70 leading-relaxed">
                      Add <span className="text-[#CFBFA0] font-semibold">{profileStrength.missing.slice(0, 2).join(' & ')}</span> to boost your smart match accuracy.
                    </p>
                  ) : (
                    <p className="text-xs text-[#FA3518] font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      All profile sections complete!
                    </p>
                  )}
                </div>
              </div>

              {/* Campus Interests Card */}
              <div className="lg:col-span-7 bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-heading text-lg text-[#CFBFA0] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#FA3518]" />
                    Campus Interests
                  </h2>
                  <span className="text-xs text-[#CFBFA0]/60">
                    {(user.interests || []).length} selected
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(user.interests || []).length > 0 ? (
                    user.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#181818] text-[#CFBFA0] border border-[#292929]"
                      >
                        {interest}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CFBFA0]/55">
                      No campus interests added yet. Click Edit Profile to add yours.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Technical & Non-Technical Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg text-[#CFBFA0] flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[#FA3518]" />
                    Technical Skills
                  </h2>
                  <span className="text-xs text-[#CFBFA0]/60">
                    {(user.technicalSkills || []).length} skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(user.technicalSkills || []).length > 0 ? (
                    user.technicalSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0A0A0A] text-[#CFBFA0] border border-[#292929]"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CFBFA0]/55">
                      Add technical skills in Edit Profile to unlock activity &amp; teammate matches.
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg text-[#CFBFA0] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FA3518]" />
                    Non-Technical Skills
                  </h2>
                  <span className="text-xs text-[#CFBFA0]/60">
                    {(user.nonTechnicalSkills || []).length} skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(user.nonTechnicalSkills || []).length > 0 ? (
                    user.nonTechnicalSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0A0A0A] text-[#CFBFA0] border border-[#292929]"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CFBFA0]/55">
                      Add non-technical strengths like speaking, design, or coordination.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Collaboration Areas & Preferred Team Roles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 space-y-4">
                <h2 className="font-heading text-lg text-[#CFBFA0] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#FA3518]" />
                  Collaboration Areas
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(user.preferredCollaborationAreas || []).length > 0 ? (
                    user.preferredCollaborationAreas.map((area) => (
                      <span
                        key={area}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#181818] text-[#CFBFA0] border border-[#292929]"
                      >
                        {area}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CFBFA0]/55">Not specified yet</span>
                  )}
                </div>
              </div>

              <div className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/50 transition-colors p-6 space-y-4">
                <h2 className="font-heading text-lg text-[#CFBFA0] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#FA3518]" />
                  Preferred Team Roles
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(user.preferredRoles || []).length > 0 ? (
                    user.preferredRoles.map((role) => (
                      <span
                        key={role}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30"
                      >
                        {role}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CFBFA0]/55">Not specified yet</span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
