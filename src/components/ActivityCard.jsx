import { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ArrowUpRight,
  Compass,
  Bookmark,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getActivityStatusInfo } from '../utils/activityStatus';
import { getApiErrorMessage } from '../services/api';

export default function ActivityCard({ activity, onBookmarkChange }) {
  const [imgError, setImgError] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const { user, bookmarkedIds, toggleBookmark, showToast } = useApp();

  const postId = activity.id || activity._id;
  const requiredParticipants = Number(activity.requiredParticipants) || 0;
  const hasImage = Boolean(activity.image) && !imgError;
  const statusInfo = getActivityStatusInfo(activity);
  const isSaved = bookmarkedIds.includes(postId);

  const creatorName = activity.creator?.name || 'LPU Student';
  const creatorAvatar = activity.creator?.avatar;
  const creatorInitial = creatorName.charAt(0).toUpperCase();

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || bookmarkBusy) return;
    setBookmarkBusy(true);
    try {
      const nextSaved = await toggleBookmark(postId);
      if (onBookmarkChange) onBookmarkChange(postId, nextSaved);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not update bookmark.'), 'error');
    } finally {
      setBookmarkBusy(false);
    }
  };

  return (
    <Link
      to={`/activity/${postId}`}
      className="group bg-[#111111] rounded-xl border border-[#292929] overflow-hidden hover:border-[#FA3518]/60 transition-colors duration-150 flex flex-col"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A] border-b border-[#292929]">
        {hasImage ? (
          <img
            src={activity.image}
            alt={activity.title || 'Campus activity'}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center bg-[#0A0A0A] text-[#CFBFA0/50] px-4 text-center">
            <div className="w-10 h-10 rounded-lg bg-[#181818] border border-[#292929] flex items-center justify-center mb-2 text-[#FA3518]">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-[#CFBFA0/75]">
              {activity.category || 'Campus Activity'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#111111]/95 text-[#CFBFA0] border border-[#292929]">
            {activity.category || 'Other'}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className={`px-2.5 py-1 rounded-md text-xs ${statusInfo.badgeClass}`}>
            {statusInfo.label}
          </span>
          {user && (
            <button
              type="button"
              onClick={handleBookmarkClick}
              disabled={bookmarkBusy}
              aria-label={isSaved ? 'Remove bookmark' : 'Save activity'}
              title={isSaved ? 'Saved' : 'Save activity'}
              className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                isSaved
                  ? 'bg-[#FA3518] text-black border-[#FA3518]'
                  : 'bg-[#111111]/95 text-[#CFBFA0] border-[#292929] hover:border-[#FA3518] hover:text-[#FA3518]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-base font-semibold text-[#CFBFA0] group-hover:text-[#FA3518] transition-colors duration-150 line-clamp-1">
          {activity.title || 'Untitled Activity'}
        </h3>
        {activity.description && (
          <p className="text-sm text-[#CFBFA0/75] mt-1.5 line-clamp-2 flex-1 leading-relaxed">
            {activity.description}
          </p>
        )}

        <div className="mt-4 space-y-1.5 text-xs text-[#CFBFA0/75]">
          {(activity.location || activity.hostel) && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#FA3518] shrink-0" />
              <span className="truncate">{activity.location || activity.hostel}</span>
            </div>
          )}
          {(activity.date || activity.time) && (
            <div className="flex items-center gap-4">
              {activity.date && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#FA3518] shrink-0" />
                  {activity.date}
                </span>
              )}
              {activity.time && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#FA3518] shrink-0" />
                  {activity.time}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#292929] flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {creatorAvatar ? (
              <img
                src={creatorAvatar}
                alt={creatorName}
                className="w-7 h-7 rounded-full object-cover border border-[#292929] shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-xs font-semibold text-[#CFBFA0] shrink-0">
                {creatorInitial}
              </div>
            )}
            <span className="text-xs font-medium text-[#CFBFA0/75] truncate">
              {creatorName}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-medium shrink-0">
            {requiredParticipants > 0 && (
              <span className="flex items-center gap-1 text-[#CFBFA0/75]">
                <Users className="w-3.5 h-3.5 text-[#CFBFA0/50]" />
                {statusInfo.spotsFilled}/{requiredParticipants}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-[#CFBFA0] group-hover:text-[#FA3518] font-semibold transition-colors duration-150">
              View Details
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
