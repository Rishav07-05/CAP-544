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
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-10 text-center max-w-lg mx-auto">
          <h2 className="font-display text-xl font-semibold text-[#303331]">
            Sign in to post an activity
          </h2>
          <p className="text-sm text-[#777D77] mt-2">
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
        <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-6 sm:p-8">
          <div className="mb-6 pb-5 border-b border-[#E5E2DA]">
            <h2 className="font-display text-2xl font-semibold text-[#303331]">
              Post a Campus Activity
            </h2>
            <p className="text-sm text-[#777D77] mt-1">
              Share a match, team requirement, workshop, or campus meetup with LPU students.
            </p>
          </div>

          {submitError && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#F7ECE5] border border-[#C47B55] text-[#303331] text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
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
                className="block text-sm font-medium text-[#303331] mb-1.5"
              >
                Description
              </label>
              <textarea
                id="activity-description"
                rows={4}
                placeholder="Describe what you're organizing, skill level or requirements, and what participants should bring..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-[#303331] placeholder:text-[#777D77]/70 focus:outline-none focus:ring-2 focus:ring-[#71816C]/20 ${
                  errors.description
                    ? 'border-[#C47B55] focus:border-[#C47B55]'
                    : 'border-[#E5E2DA] focus:border-[#71816C]'
                }`}
              />
              {errors.description && (
                <p className="mt-1.5 text-xs font-medium text-[#B26B46]">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category-select"
                  className="block text-sm font-medium text-[#303331] mb-1.5"
                >
                  Category
                </label>
                <select
                  id="category-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-[10px] border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20"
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
                  className="block text-sm font-medium text-[#303331] mb-1.5"
                >
                  Location / Hostel
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#777D77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="location-select"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-[10px] border border-[#E5E2DA] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20"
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
              <label className="block text-sm font-medium text-[#303331] mb-1.5">
                Cover Image (Optional)
              </label>
              <label className="flex flex-col items-center justify-center border border-dashed border-[#D5D0C5] hover:border-[#71816C] rounded-xl p-6 bg-[#F8F6F0] cursor-pointer transition-colors">
                {form.imagePreview ? (
                  <div className="w-full space-y-2 text-center">
                    <img
                      src={form.imagePreview}
                      alt="Preview"
                      className="h-44 w-full object-cover rounded-lg border border-[#E5E2DA]"
                    />
                    <p className="text-xs text-[#777D77]">
                      Selected: {form.imageName} (click to change)
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-1.5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E2DA] text-[#71816C] flex items-center justify-center mx-auto">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-[#303331]">
                      Click to upload a cover image
                    </p>
                    <p className="text-xs text-[#777D77]">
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
                <p className="mt-1.5 text-xs font-medium text-[#B26B46]">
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

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E5E2DA]">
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
