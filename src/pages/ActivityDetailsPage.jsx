import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  CalendarClock,
  Edit3,
  Trash2,
  Compass,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { CATEGORIES, LOCATIONS } from '../data/constants';
import { getApiErrorMessage } from '../services/api';

export default function ActivityDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    user,
    fetchPostById,
    joinActivity,
    leaveActivity,
    updateActivity,
    deleteActivity,
    showToast,
  } = useApp();

  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  useEffect(() => {
    const loadPost = async () => {
      setLoading(true);
      try {
        const post = await fetchPostById(id);
        setActivity(post);
      } catch {
        setActivity(null);
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [id, fetchPostById]);

  if (loading) {
    return (
      <DashboardLayout title="Activity Details">
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-10 text-center text-sm text-[#777D77] max-w-5xl mx-auto">
          Loading activity details...
        </div>
      </DashboardLayout>
    );
  }

  if (!activity) {
    return (
      <DashboardLayout title="Activity Details">
        <EmptyState
          title="Activity not found"
          description="This campus activity may have been removed or the link is invalid."
          actionLabel="Back to Explore"
          onAction={() => navigate('/explore')}
        />
      </DashboardLayout>
    );
  }

  const activeUserId = user?.id;
  const participants = activity.participants || [];
  const isJoined = activeUserId
    ? participants.some((p) => p.id === activeUserId)
    : false;
  const isCreator = activeUserId === activity.creator?.id;
  const spotsFilled = activity.registrationCount ?? participants.length;
  const isFull = spotsFilled >= activity.requiredParticipants;
  const progressPercent = Math.min(
    100,
    Math.round((spotsFilled / activity.requiredParticipants) * 100)
  );

  const handleToggleJoin = async () => {
    setActionLoading(true);
    try {
      const updated = isJoined
        ? await leaveActivity(activity.id)
        : await joinActivity(activity.id);
      setActivity(updated);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Action failed.'), 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartEdit = () => {
    setEditForm({
      title: activity.title,
      description: activity.description,
      category: activity.category,
      location: activity.location,
      date: activity.date,
      time: activity.time,
      requiredParticipants: String(activity.requiredParticipants),
      deadline: activity.registrationDeadline || activity.deadline,
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = new FormData();
      payload.append('title', editForm.title.trim());
      payload.append('description', editForm.description.trim());
      payload.append('category', editForm.category);
      payload.append('location', editForm.location);
      payload.append('hostel', editForm.location);
      payload.append('date', editForm.date);
      payload.append('time', editForm.time);
      payload.append('requiredParticipants', editForm.requiredParticipants);
      payload.append('registrationDeadline', editForm.deadline);

      const updated = await updateActivity(activity.id, payload);
      setActivity(updated);
      setIsEditing(false);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to update activity.'), 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return;
    setActionLoading(true);
    try {
      await deleteActivity(activity.id);
      navigate('/my-activities', { replace: true });
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to delete activity.'), 'error');
      setActionLoading(false);
    }
  };

  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'all');
  const locationOptions = LOCATIONS.filter((l) => l !== 'All Locations');

  return (
    <DashboardLayout title="Activity Details">
      <div className="max-w-5xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#424743] hover:text-[#303331] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Cover & Header */}
        <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] overflow-hidden">
          <div className="relative h-64 sm:h-80 w-full bg-[#F5F4EF] border-b border-[#E5E2DA]">
            {activity.image ? (
              <img
                src={activity.image}
                alt={activity.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#F5F4EF] text-[#777D77]">
                <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E2DA] flex items-center justify-center mb-2 text-[#71816C]">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium">
                  {activity.category} • No cover image provided
                </span>
              </div>
            )}
            <span className="absolute top-4 left-4 px-3 py-1 rounded-md text-xs font-medium bg-[#F8F6F0]/95 text-[#303331] border border-[#E5E2DA]">
              {activity.category}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            {isEditing && editForm ? (
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#303331]">
                  Edit Activity
                </h2>
                <Input
                  label="Title"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-[#303331] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="w-full rounded-[10px] border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#303331] mb-1.5">
                      Category
                    </label>
                    <select
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm({ ...editForm, category: e.target.value })
                      }
                      className="w-full rounded-[10px] border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C]"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#303331] mb-1.5">
                      Location
                    </label>
                    <select
                      value={editForm.location}
                      onChange={(e) =>
                        setEditForm({ ...editForm, location: e.target.value })
                      }
                      className="w-full rounded-[10px] border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C]"
                    >
                      {locationOptions.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <Input
                    label="Date"
                    type="date"
                    value={editForm.date}
                    onChange={(e) =>
                      setEditForm({ ...editForm, date: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Time"
                    type="time"
                    value={editForm.time}
                    onChange={(e) =>
                      setEditForm({ ...editForm, time: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Participants"
                    type="number"
                    min="1"
                    value={editForm.requiredParticipants}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        requiredParticipants: e.target.value,
                      })
                    }
                    required
                  />
                  <Input
                    label="Deadline"
                    type="date"
                    value={editForm.deadline}
                    onChange={(e) =>
                      setEditForm({ ...editForm, deadline: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="sage" disabled={actionLoading}>
                    {actionLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331]">
                      {activity.title}
                    </h1>
                    <p className="text-sm sm:text-base text-[#424743] leading-relaxed">
                      {activity.description}
                    </p>
                  </div>

                  <div className="lg:w-64 shrink-0 flex flex-col gap-3">
                    {user ? (
                      isCreator ? (
                        <div className="space-y-2.5">
                          <div className="px-4 py-2.5 rounded-xl bg-[#EEF1EC] border border-[#D8E0D4] text-[#4E5C4A] text-xs font-medium text-center">
                            You are organizing this activity
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={handleStartEdit}
                              className="flex-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="terracotta"
                              size="sm"
                              onClick={handleDelete}
                              disabled={actionLoading}
                              className="flex-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="lg"
                          variant={isJoined ? 'secondary' : 'sage'}
                          disabled={actionLoading || (!isJoined && isFull)}
                          onClick={handleToggleJoin}
                          className="w-full"
                        >
                          {actionLoading ? (
                            'Updating...'
                          ) : isJoined ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#71816C]" />
                              Joined (Leave)
                            </>
                          ) : isFull ? (
                            'Activity Full'
                          ) : (
                            'Join Activity'
                          )}
                        </Button>
                      )
                    ) : (
                      <Link to="/login">
                        <Button size="lg" className="w-full">
                          Sign in to Join
                        </Button>
                      </Link>
                    )}

                    <div className="text-xs text-[#777D77] text-center">
                      Registration closes on{' '}
                      <span className="font-semibold text-[#303331]">
                        {activity.registrationDeadline || activity.deadline}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta Grid */}
                <div className="mt-8 pt-6 border-t border-[#E5E2DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <Calendar className="w-5 h-5 text-[#71816C] shrink-0" />
                    <div>
                      <p className="text-xs text-[#777D77]">Date</p>
                      <p className="text-sm font-semibold text-[#303331]">
                        {activity.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <Clock className="w-5 h-5 text-[#71816C] shrink-0" />
                    <div>
                      <p className="text-xs text-[#777D77]">Time</p>
                      <p className="text-sm font-semibold text-[#303331]">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <MapPin className="w-5 h-5 text-[#71816C] shrink-0" />
                    <div>
                      <p className="text-xs text-[#777D77]">Location</p>
                      <p className="text-sm font-semibold text-[#303331]">
                        {activity.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]">
                    <CalendarClock className="w-5 h-5 text-[#71816C] shrink-0" />
                    <div>
                      <p className="text-xs text-[#777D77]">Deadline</p>
                      <p className="text-sm font-semibold text-[#303331]">
                        {activity.registrationDeadline || activity.deadline}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Creator & Participants */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Creator Card */}
          <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#777D77] mb-4">
              Organized By
            </h2>
            <div className="flex items-center gap-3.5">
              {activity.creator?.avatar ? (
                <img
                  src={activity.creator.avatar}
                  alt={activity.creator?.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#E5E2DA]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#E9E1D2] flex items-center justify-center text-base font-semibold text-[#303331]">
                  {(activity.creator?.name || 'L').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-semibold text-[#303331]">{activity.creator?.name}</p>
                <p className="text-xs text-[#777D77]">{activity.creator?.course}</p>
                <p className="text-xs text-[#71816C] font-medium mt-0.5">
                  {activity.creator?.hostel}
                </p>
              </div>
            </div>
          </div>

          {/* Participants Card */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold text-[#303331] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#71816C]" />
                Participants ({spotsFilled} / {activity.requiredParticipants})
              </h2>
              <span className="text-xs font-medium text-[#777D77]">
                {Math.max(0, activity.requiredParticipants - spotsFilled)} slots remaining
              </span>
            </div>

            <div className="w-full h-2 bg-[#E9E1D2] rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-[#71816C] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {participants.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#E5E2DA] bg-[#F8F6F0]"
                  >
                    {participant.avatar ? (
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-9 h-9 rounded-full object-cover border border-[#E5E2DA]"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#E9E1D2] flex items-center justify-center text-xs font-semibold text-[#303331]">
                        {(participant.name || 'S').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#303331] truncate">
                        {participant.name}
                      </p>
                      <p className="text-xs text-[#777D77] truncate">
                        {participant.course}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#777D77]">
                No participants have joined yet. Be the first!
              </p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
