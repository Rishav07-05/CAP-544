import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ImagePlus,
  Calendar,
  Clock,
  MapPin,
  Users,
  Check,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Input from '../components/Input';
import Button from '../components/Button';
import { CATEGORIES, LOCATIONS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { getApiErrorMessage } from '../services/api';

export default function CreateActivityPage() {
  const navigate = useNavigate();
  const { user, createActivity, showToast } = useApp();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Sports',
    location: 'Boys Hostel 5',
    date: '',
    time: '',
    requiredParticipants: '4',
    deadline: '',
    lookingForTeammates: false,
    requiredSkillsText: '',
    teamSize: '',
    availableTeamPositions: '',
    preferredRolesText: '',
    teamDescription: '',
    imagePreview: '',
    imageName: '',
    imageFile: null,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must not exceed 5 MB.',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: '' }));
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        imagePreview: reader.result,
        imageName: file.name,
        imageFile: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Activity title is required.';
    if (!form.description.trim() || form.description.trim().length < 10) {
      nextErrors.description = 'Please add a short description (at least 10 characters).';
    }
    if (!form.date) nextErrors.date = 'Date is required.';
    if (!form.time) nextErrors.time = 'Time is required.';
    if (!form.deadline) {
      nextErrors.deadline = 'Registration deadline is required.';
    } else if (form.date && form.deadline > form.date) {
      nextErrors.deadline = 'Deadline cannot be after the activity date.';
    }
    if (!form.requiredParticipants || Number(form.requiredParticipants) < 1) {
      nextErrors.requiredParticipants = 'At least 1 participant is needed.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const payload = new FormData();
    payload.append('title', form.title.trim());
    payload.append('description', form.description.trim());
    payload.append('category', form.category);
    payload.append('location', form.location);
    payload.append('hostel', form.location);
    payload.append('date', form.date);
    payload.append('time', form.time);
    payload.append('requiredParticipants', form.requiredParticipants);
    payload.append('registrationDeadline', form.deadline);
    payload.append('lookingForTeammates', String(form.lookingForTeammates));
    if (form.lookingForTeammates) {
      payload.append('requiredSkills', form.requiredSkillsText);
      payload.append('preferredRoles', form.preferredRolesText);
      if (form.teamSize) payload.append('teamSize', form.teamSize);
      if (form.availableTeamPositions) {
        payload.append('availableTeamPositions', form.availableTeamPositions);
      }
      if (form.teamDescription.trim()) {
        payload.append('teamDescription', form.teamDescription.trim());
      }
    }
    if (form.imageFile) {
      payload.append('image', form.imageFile);
    }

    setSubmitting(true);
    try {
      const created = await createActivity(payload);
      navigate(`/activity/${created.id}`);
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to publish activity.');
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'all');
  const locationOptions = LOCATIONS.filter((l) => l !== 'All Locations');

  if (!user) {
    return (
      <DashboardLayout title="Create Activity">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-10 text-center max-w-lg mx-auto">
          <h2 className="font-display text-xl font-semibold text-[#CFBFA0]">
            Sign in to post an activity
          </h2>
          <p className="text-sm text-[#CFBFA0/75] mt-2">
            You need to be signed in so students know who is organizing the activity.
          </p>
          <Link to="/login" className="inline-block mt-5">
            <Button>Sign In</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Create Activity">
      <div className="max-w-3xl mx-auto">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 sm:p-8">
          <div className="mb-6 pb-5 border-b border-[#292929]">
            <h2 className="font-display text-2xl font-semibold text-[#CFBFA0]">
              Post a Campus Activity
            </h2>
            <p className="text-sm text-[#CFBFA0/75] mt-1">
              Share a match, team requirement, workshop, or campus meetup with LPU students.
            </p>
          </div>

          {submitError && (
            <div className="mb-5 p-3.5 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Activity Title"
              placeholder="e.g., Evening Badminton Doubles at Boys Hostel 5"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={errors.title}
            />

            <div>
              <label
                htmlFor="activity-description"
                className="block text-sm font-medium text-[#CFBFA0] mb-1.5"
              >
                Description
              </label>
              <textarea
                id="activity-description"
                rows={4}
                placeholder="Describe what you're organizing, skill level or requirements, and what participants should bring..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={`w-full rounded-lg border bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:ring-2 focus:ring-[#FA3518]/20 ${
                  errors.description
                    ? 'border-[#FA3518] focus:border-[#FA3518]'
                    : 'border-[#292929] focus:border-[#FA3518]'
                }`}
              />
              {errors.description && (
                <p className="mt-1.5 text-xs font-medium text-[#FA3518]">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category-select"
                  className="block text-sm font-medium text-[#CFBFA0] mb-1.5"
                >
                  Category
                </label>
                <select
                  id="category-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="location-select"
                  className="block text-sm font-medium text-[#CFBFA0] mb-1.5"
                >
                  Location / Hostel
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#CFBFA0/50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="location-select"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] pl-10 pr-3.5 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                  >
                    {locationOptions.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Cover Image Upload UI */}
            <div>
              <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                Cover Image (Optional)
              </label>
              <label className="flex flex-col items-center justify-center border border-dashed border-[#292929] hover:border-[#FA3518] rounded-xl p-6 bg-[#0A0A0A] cursor-pointer transition-colors">
                {form.imagePreview ? (
                  <div className="w-full space-y-2 text-center">
                    <img
                      src={form.imagePreview}
                      alt="Preview"
                      className="h-44 w-full object-cover rounded-lg border border-[#292929]"
                    />
                    <p className="text-xs text-[#CFBFA0/75]">
                      Selected: {form.imageName} (click to change)
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-1.5">
                    <div className="w-10 h-10 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center mx-auto">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-[#CFBFA0]">
                      Click to upload a cover image
                    </p>
                    <p className="text-xs text-[#CFBFA0/75]">
                      JPG, PNG, WEBP up to 5MB (uploaded to Cloudinary)
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
              {errors.image && (
                <p className="mt-1.5 text-xs font-medium text-[#FA3518]">
                  {errors.image}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date"
                type="date"
                icon={Calendar}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                error={errors.date}
              />
              <Input
                label="Time"
                type="time"
                icon={Clock}
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                error={errors.time}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Participants Needed"
                type="number"
                min="1"
                max="500"
                icon={Users}
                value={form.requiredParticipants}
                onChange={(e) =>
                  setForm({ ...form, requiredParticipants: e.target.value })
                }
                error={errors.requiredParticipants}
              />
              <Input
                label="Registration Deadline"
                type="date"
                icon={Calendar}
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                error={errors.deadline}
              />
            </div>

            {/* Optional Team Collaboration Requirements */}
            <div className="rounded-xl border border-[#292929] bg-[#0A0A0A] p-4 sm:p-5 space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.lookingForTeammates}
                  onChange={(e) =>
                    setForm({ ...form, lookingForTeammates: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 accent-[#FA3518] rounded"
                />
                <div>
                  <p className="text-sm font-semibold text-[#CFBFA0]">
                    Looking for Teammates / Collaborators
                  </p>
                  <p className="text-xs text-[#CFBFA0/75]">
                    Specify required skills and open team roles so matching students can discover this activity.
                  </p>
                </div>
              </label>

              {form.lookingForTeammates && (
                <div className="space-y-4 pt-2 border-t border-[#292929]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Required Skills (comma separated)"
                      placeholder="e.g. React, Python, Figma"
                      value={form.requiredSkillsText}
                      onChange={(e) =>
                        setForm({ ...form, requiredSkillsText: e.target.value })
                      }
                    />
                    <Input
                      label="Preferred Roles (comma separated)"
                      placeholder="e.g. Frontend Dev, UI Designer"
                      value={form.preferredRolesText}
                      onChange={(e) =>
                        setForm({ ...form, preferredRolesText: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Total Team Size (Optional)"
                      type="number"
                      min="1"
                      max="50"
                      placeholder="e.g. 4"
                      value={form.teamSize}
                      onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                    />
                    <Input
                      label="Open Team Positions (Optional)"
                      type="number"
                      min="0"
                      max="50"
                      placeholder="e.g. 2"
                      value={form.availableTeamPositions}
                      onChange={(e) =>
                        setForm({ ...form, availableTeamPositions: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                      Team Collaboration Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="What kind of teammates are you looking for?"
                      value={form.teamDescription}
                      onChange={(e) =>
                        setForm({ ...form, teamDescription: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#292929] bg-[#111111] px-3.5 py-2 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#292929]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/dashboard')}
              >
                Cancel
              </Button>
              <Button type="submit" size="lg" disabled={submitting}>
                <Check className="w-4 h-4" />
                {submitting ? 'Publishing...' : 'Publish Activity'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
