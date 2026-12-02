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
  Bookmark,
  Download,
  Lock,
  Unlock,
  Ban,
  Share2,
  QrCode,
  UserCheck,
  Copy,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import ActivityQA from '../components/ActivityQA';
import { useApp } from '../context/AppContext';
import { CATEGORIES, LOCATIONS } from '../data/constants';
import { getActivityStatusInfo } from '../utils/activityStatus';
import { checkInService, getApiErrorMessage } from '../services/api';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function ActivityDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    user,
    bookmarkedIds,
    toggleBookmark,
    fetchPostById,
    joinActivity,
    leaveActivity,
    updateActivity,
    updateActivityStatus,
    deleteActivity,
    showToast,
  } = useApp();

  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [attendance, setAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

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

  useEffect(() => {
    if (!activity?.id || !user?.id || activity.creator?.id !== user.id) return;
    const loadAttendance = async () => {
      setAttendanceLoading(true);
      try {
        const { data } = await checkInService.getAttendance(activity.id);
        setAttendance(data);
      } catch {
        // Ignore if not yet generated
      } finally {
        setAttendanceLoading(false);
      }
    };
    loadAttendance();
  }, [activity?.id, activity?.creator?.id, user?.id]);

  if (loading) {
    return (
      <DashboardLayout title="Activity Details">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-10 text-center text-sm text-[#CFBFA0/75] max-w-5xl mx-auto">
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
  const isSaved = bookmarkedIds.includes(activity.id);
  const statusInfo = getActivityStatusInfo(activity);
  const progressPercent = Math.min(
    100,
    Math.round(
      (statusInfo.spotsFilled / (Number(activity.requiredParticipants) || 1)) * 100
    )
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

  const handleToggleBookmark = async () => {
    try {
      await toggleBookmark(activity.id);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not update bookmark.'), 'error');
    }
  };

  const handleShareLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      showToast('Activity link copied to clipboard!');
    } catch {
      showToast('Could not copy link automatically.', 'error');
    }
  };

  const handleStatusChange = async (nextStatus) => {
    setActionLoading(true);
    try {
      const updated = await updateActivityStatus(activity.id, nextStatus);
      setActivity(updated);
      setCancelModalOpen(false);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to update status.'), 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Name',
      'Registration ID',
      'Email',
      'Course',
      'Hostel',
      'Registered At',
    ];
    const rows = participants.map((p) => [
      escapeCsvCell(p.name),
      escapeCsvCell(p.registrationId || ''),
      escapeCsvCell(p.email || ''),
      escapeCsvCell(p.course || ''),
      escapeCsvCell(p.hostel || ''),
      escapeCsvCell(
        p.registeredAt ? new Date(p.registeredAt).toISOString() : ''
      ),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `participants-${activity.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Participants CSV downloaded.');
  };

  const handleGenerateQR = async () => {
    setQrLoading(true);
    try {
      const { data } = await checkInService.generateQR(activity.id);
      setQrData(data);
      showToast('Check-in QR code generated!');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to generate QR code.'), 'error');
    } finally {
      setQrLoading(false);
    }
  };

  const handleRefreshAttendance = async () => {
    setAttendanceLoading(true);
    try {
      const { data } = await checkInService.getAttendance(activity.id);
      setAttendance(data);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to refresh attendance.'), 'error');
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleDownloadAttendanceCsv = () => {
    const list = attendance?.attendees || [];
    const headers = ['Name', 'Registration ID', 'Course', 'Hostel', 'Checked In At'];
    const rows = list.map((item) => [
      escapeCsvCell(item.user?.name || ''),
      escapeCsvCell(item.user?.registrationId || ''),
      escapeCsvCell(item.user?.course || ''),
      escapeCsvCell(item.user?.hostel || ''),
      escapeCsvCell(item.checkedInAt ? new Date(item.checkedInAt).toISOString() : ''),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance-${activity.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Attendance CSV downloaded.');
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
      lookingForTeammates: Boolean(activity.lookingForTeammates),
      requiredSkillsText: (activity.requiredSkills || []).join(', '),
      teamSize: activity.teamSize ? String(activity.teamSize) : '',
      availableTeamPositions:
        activity.availableTeamPositions !== undefined && activity.availableTeamPositions !== null
          ? String(activity.availableTeamPositions)
          : '',
      preferredRolesText: (activity.preferredRoles || []).join(', '),
      teamDescription: activity.teamDescription || '',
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
      payload.append('lookingForTeammates', String(editForm.lookingForTeammates));
      payload.append('requiredSkills', editForm.lookingForTeammates ? editForm.requiredSkillsText : '');
      payload.append('preferredRoles', editForm.lookingForTeammates ? editForm.preferredRolesText : '');
      payload.append('teamSize', editForm.lookingForTeammates ? editForm.teamSize : '');
      payload.append(
        'availableTeamPositions',
        editForm.lookingForTeammates ? editForm.availableTeamPositions : ''
      );
      payload.append(
        'teamDescription',
        editForm.lookingForTeammates ? editForm.teamDescription.trim() : ''
      );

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
    setActionLoading(true);
    try {
      await deleteActivity(activity.id);
      setDeleteModalOpen(false);
      navigate('/my-activities', { replace: true });
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to delete activity.'), 'error');
      setActionLoading(false);
    }
  };

  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'all');
  const locationOptions = LOCATIONS.filter((l) => l !== 'All Locations');

  const joinDisabledReason =
    statusInfo.key === 'cancelled'
      ? 'Activity Cancelled'
      : statusInfo.key === 'closed'
      ? 'Registrations Closed'
      : statusInfo.key === 'expired'
      ? 'Deadline Passed'
      : 'Activity Full';

  return (
    <DashboardLayout title="Activity Details">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#CFBFA0/75] hover:text-[#CFBFA0] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleShareLink}>
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            {user && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleToggleBookmark}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#FA3518] text-[#FA3518]' : ''}`} />
                {isSaved ? 'Saved' : 'Save Activity'}
              </Button>
            )}
          </div>
        </div>

        {/* Cover & Header */}
        <div className="bg-[#111111] rounded-xl border border-[#292929] overflow-hidden">
          <div className="relative h-64 sm:h-80 w-full bg-[#0A0A0A] border-b border-[#292929]">
            {activity.image ? (
              <img
                src={activity.image}
                alt={activity.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#0A0A0A] text-[#CFBFA0/50]">
                <div className="w-12 h-12 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center mb-2 text-[#FA3518]">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium">
                  {activity.category} • No cover image provided
                </span>
              </div>
            )}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-md text-xs font-medium bg-[#111111]/95 text-[#CFBFA0] border border-[#292929]">
                {activity.category}
              </span>
              <span className={`px-3 py-1 rounded-md text-xs font-medium ${statusInfo.badgeClass}`}>
                {statusInfo.label}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {isEditing && editForm ? (
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#CFBFA0]">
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
                  <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                      Category
                    </label>
                    <select
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm({ ...editForm, category: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518]"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                      Location
                    </label>
                    <select
                      value={editForm.location}
                      onChange={(e) =>
                        setEditForm({ ...editForm, location: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518]"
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

                {/* Team Collaboration Requirements */}
                <div className="rounded-xl border border-[#292929] bg-[#0A0A0A] p-4 space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.lookingForTeammates}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          lookingForTeammates: e.target.checked,
                        })
                      }
                      className="mt-0.5 w-4 h-4 accent-[#FA3518] rounded"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
                        Looking for Teammates / Collaborators
                      </p>
                      <p className="text-xs text-[#CFBFA0/75]">
                        Update required skills, team size, open positions, and preferred roles.
                      </p>
                    </div>
                  </label>

                  {editForm.lookingForTeammates && (
                    <div className="space-y-4 pt-2 border-t border-[#292929]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          label="Required Skills (comma separated)"
                          placeholder="e.g. React, Python, Figma"
                          value={editForm.requiredSkillsText}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              requiredSkillsText: e.target.value,
                            })
                          }
                        />
                        <Input
                          label="Preferred Roles (comma separated)"
                          placeholder="e.g. Frontend Dev, UI Designer"
                          value={editForm.preferredRolesText}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              preferredRolesText: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          label="Total Team Size (Optional)"
                          type="number"
                          min="0"
                          max="50"
                          placeholder="e.g. 4"
                          value={editForm.teamSize}
                          onChange={(e) =>
                            setEditForm({ ...editForm, teamSize: e.target.value })
                          }
                        />
                        <Input
                          label="Open Team Positions (Optional)"
                          type="number"
                          min="0"
                          max="50"
                          placeholder="e.g. 2"
                          value={editForm.availableTeamPositions}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              availableTeamPositions: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                          Team Collaboration Note (Optional)
                        </label>
                        <textarea
                          rows={2}
                          maxLength={500}
                          placeholder="What kind of teammates are you looking for?"
                          value={editForm.teamDescription}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              teamDescription: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#292929] bg-[#111111] px-3.5 py-2 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={actionLoading}>
                    {actionLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0]">
                      {activity.title}
                    </h1>
                    <p className="text-sm sm:text-base text-[#CFBFA0/75] leading-relaxed">
                      {activity.description}
                    </p>
                  </div>

                  <div className="lg:w-72 shrink-0 flex flex-col gap-3">
                    {user ? (
                      isCreator ? (
                        <div className="space-y-2.5 p-4 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#CFBFA0/75]">
                              Organizer Controls
                            </span>
                            <span className="font-semibold uppercase text-[#FA3518]">
                              {activity.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={handleStartEdit}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteModalOpen(true)}
                              disabled={actionLoading}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </Button>
                          </div>

                          {activity.status !== 'cancelled' && (
                            <div className="grid grid-cols-2 gap-2">
                              {activity.status === 'open' ? (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleStatusChange('closed')}
                                  disabled={actionLoading}
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  Close Regs
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => handleStatusChange('open')}
                                  disabled={actionLoading}
                                >
                                  <Unlock className="w-3.5 h-3.5" />
                                  Reopen
                                </Button>
                              )}
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setCancelModalOpen(true)}
                                disabled={actionLoading}
                                className="text-[#FA3518] hover:bg-[#FA3518]/10"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                Cancel Event
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <Button
                          size="lg"
                          variant={isJoined ? 'secondary' : 'primary'}
                          disabled={actionLoading || (!isJoined && !statusInfo.canJoin)}
                          onClick={handleToggleJoin}
                          className="w-full"
                        >
                          {actionLoading ? (
                            'Updating...'
                          ) : isJoined ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#FA3518]" />
                              Joined (Leave)
                            </>
                          ) : !statusInfo.canJoin ? (
                            joinDisabledReason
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

                    <div className="text-xs text-[#CFBFA0/75] text-center">
                      Registration closes on{' '}
                      <span className="font-semibold text-[#CFBFA0]">
                        {activity.registrationDeadline || activity.deadline}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta Grid */}
                <div className="mt-8 pt-6 border-t border-[#292929] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <Calendar className="w-5 h-5 text-[#FA3518] shrink-0" />
                    <div>
                      <p className="text-xs text-[#CFBFA0/75]">Date</p>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
                        {activity.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <Clock className="w-5 h-5 text-[#FA3518] shrink-0" />
                    <div>
                      <p className="text-xs text-[#CFBFA0/75]">Time</p>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <MapPin className="w-5 h-5 text-[#FA3518] shrink-0" />
                    <div>
                      <p className="text-xs text-[#CFBFA0/75]">Location</p>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
                        {activity.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <CalendarClock className="w-5 h-5 text-[#FA3518] shrink-0" />
                    <div>
                      <p className="text-xs text-[#CFBFA0/75]">Deadline</p>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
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
          <div className="bg-[#111111] rounded-xl border border-[#292929] p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#CFBFA0/75] mb-4">
              Organized By
            </p>
            <div className="flex items-center gap-3.5">
              {activity.creator?.avatar ? (
                <img
                  src={activity.creator.avatar}
                  alt={activity.creator?.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#292929]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-base font-semibold text-[#CFBFA0]">
                  {(activity.creator?.name || 'L').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-semibold text-[#CFBFA0]">{activity.creator?.name}</p>
                <p className="text-xs text-[#CFBFA0/75]">{activity.creator?.course}</p>
                <p className="text-xs text-[#FA3518] font-medium mt-0.5">
                  {activity.creator?.hostel}
                </p>
              </div>
            </div>
          </div>

          {/* Participants Card */}
          <div className="md:col-span-2 bg-[#111111] rounded-xl border border-[#292929] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="font-display text-base font-semibold text-[#CFBFA0] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#FA3518]" />
                Participants ({statusInfo.spotsFilled} / {activity.requiredParticipants})
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#CFBFA0/75]">
                  {statusInfo.spotsLeft} slots remaining
                </span>
                {isCreator && participants.length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDownloadCsv}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download CSV
                  </Button>
                )}
              </div>
            </div>

            <div className="w-full h-2 bg-[#181818] rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-[#FA3518] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {participants.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#292929] bg-[#0A0A0A]"
                  >
                    {participant.avatar ? (
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-9 h-9 rounded-full object-cover border border-[#292929]"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-xs font-semibold text-[#CFBFA0]">
                        {(participant.name || 'S').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                        {participant.name}
                      </p>
                      <p className="text-xs text-[#CFBFA0/75] truncate">
                        {participant.course}
                        {participant.hostel ? ` • ${participant.hostel}` : ''}
                      </p>
                      {isCreator && (participant.registrationId || participant.email) && (
                        <p className="text-[11px] text-[#FA3518] truncate mt-0.5">
                          {participant.registrationId ? `${participant.registrationId} • ` : ''}
                          {participant.email}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#CFBFA0/75]">
                No participants have joined yet. Be the first!
              </p>
            )}
          </div>
        </div>

        {/* Team Collaboration Requirements */}
        {activity.lookingForTeammates && (
          <div className="bg-[#111111] rounded-xl border border-[#292929] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 mb-2">
                  <Users className="w-3.5 h-3.5" />
                  Team Collaboration Open
                </span>
                <h2 className="font-display text-lg font-semibold text-[#CFBFA0]">
                  Team Requirements
                </h2>
              </div>
              <Link to="/find-teammates">
                <Button variant="secondary" size="sm">
                  Find Matching Teammates
                </Button>
              </Link>
            </div>

            {activity.teamDescription && (
              <p className="text-sm text-[#CFBFA0/75] mb-4">{activity.teamDescription}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activity.teamSize && (
                <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75]">Team Size</p>
                  <p className="text-sm font-semibold text-[#CFBFA0] mt-0.5">
                    {activity.teamSize} members
                  </p>
                </div>
              )}
              {activity.availableTeamPositions !== null &&
                activity.availableTeamPositions !== undefined && (
                  <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                    <p className="text-xs text-[#CFBFA0/75]">Open Positions</p>
                    <p className="text-sm font-semibold text-[#CFBFA0] mt-0.5">
                      {activity.availableTeamPositions} spots open
                    </p>
                  </div>
                )}
              {(activity.requiredSkills || []).length > 0 && (
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75] mb-2">Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activity.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#181818] text-[#CFBFA0] border border-[#292929]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(activity.preferredRoles || []).length > 0 && (
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75] mb-2">Preferred Roles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activity.preferredRoles.map((role) => (
                      <span
                        key={role}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#181818] text-[#CFBFA0/75] border border-[#292929]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Creator-only Event Check-In QR & Verified Attendance */}
        {isCreator && (
          <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#CFBFA0] flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-[#FA3518]" />
                  Event Check-In & Attendance
                </h2>
                <p className="text-xs text-[#CFBFA0/75] mt-0.5">
                  Generate a QR code for registered students to verify attendance on the event date ({activity.date} IST).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleGenerateQR}
                  disabled={qrLoading || activity.status === 'cancelled'}
                >
                  <QrCode className="w-4 h-4" />
                  {qrLoading
                    ? 'Generating...'
                    : qrData || attendance?.checkInActive
                    ? 'Regenerate QR'
                    : 'Generate Check-in QR'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRefreshAttendance}
                  disabled={attendanceLoading}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${attendanceLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                {(attendance?.attendees || []).length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDownloadAttendanceCsv}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Attendance CSV
                  </Button>
                )}
              </div>
            </div>

            {qrData && (
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-[#0A0A0A] border border-[#292929]">
                <img
                  src={qrData.qrCodeDataUrl}
                  alt="Event Check-in QR Code"
                  className="w-40 h-40 rounded-xl border border-[#292929] bg-white p-2"
                />
                <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#CFBFA0]">
                    Active Check-In QR Ready
                  </p>
                  <p className="text-xs text-[#CFBFA0/75]">
                    Share this QR code at the venue. Only registered students can check in on {activity.date}.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <code className="px-2.5 py-1 rounded-lg bg-[#181818] border border-[#292929] text-xs text-[#CFBFA0] truncate max-w-xs">
                      {qrData.checkInUrl}
                    </code>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard?.writeText(qrData.checkInUrl);
                        showToast('Check-in URL copied!');
                      }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#292929]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#CFBFA0] flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#FA3518]" />
                  Verified Attendees ({attendance?.totalCheckedIn ?? 0} /{' '}
                  {attendance?.totalRegistered ?? statusInfo.spotsFilled} registered)
                </h3>
              </div>

              {attendanceLoading && !attendance ? (
                <p className="text-xs text-[#CFBFA0/75]">Loading attendance...</p>
              ) : (attendance?.attendees || []).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#292929] text-[#CFBFA0/75]">
                        <th className="py-2 pr-4 font-medium">Student</th>
                        <th className="py-2 pr-4 font-medium">Reg ID</th>
                        <th className="py-2 pr-4 font-medium">Course / Hostel</th>
                        <th className="py-2 font-medium">Checked In</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292929]">
                      {attendance.attendees.map((row) => (
                        <tr key={row._id} className="text-[#CFBFA0]">
                          <td className="py-2.5 pr-4 font-medium">
                            {row.user?.name || 'Student'}
                          </td>
                          <td className="py-2.5 pr-4 text-[#CFBFA0/75]">
                            {row.user?.registrationId || '—'}
                          </td>
                          <td className="py-2.5 pr-4 text-[#CFBFA0/75]">
                            {row.user?.course || '—'}
                            {row.user?.hostel ? ` (${row.user.hostel})` : ''}
                          </td>
                          <td className="py-2.5 text-[#CFBFA0/75]">
                            {new Date(row.checkedInAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[#CFBFA0/75]">
                  No verified check-ins recorded yet.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Activity Q&A */}
        <ActivityQA postId={activity.id} isCreator={isCreator} />
      </div>

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Activity"
        message="Are you sure you want to delete this activity? All participant registrations and bookmarks for this post will also be removed."
        confirmLabel="Delete Activity"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />

      <ConfirmModal
        open={cancelModalOpen}
        title="Cancel Activity"
        message="Cancelling this activity will close registrations and mark the event as cancelled for all students."
        confirmLabel="Cancel Activity"
        loading={actionLoading}
        onConfirm={() => handleStatusChange('cancelled')}
        onCancel={() => setCancelModalOpen(false)}
      />
    </DashboardLayout>
  );
}
