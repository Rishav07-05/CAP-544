import { useState } from 'react';
import { Calendar, Clock, MapPin, Users, ArrowUpRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActivityCard({ activity }) {
  const [imgError, setImgError] = useState(false);

  const postId = activity.id || activity._id;
  const requiredParticipants = Number(activity.requiredParticipants) || 0;
  const spotsFilled = activity.registrationCount ?? activity.participants?.length ?? 0;
  const spotsLeft = Math.max(0, requiredParticipants - spotsFilled);
  const hasImage = Boolean(activity.image) && !imgError;

  const creatorName = activity.creator?.name || 'LPU Student';
  const creatorAvatar = activity.creator?.avatar;
  const creatorInitial = creatorName.charAt(0).toUpperCase();

  return (
    <Link
      to={`/activity/${postId}`}
      className="group bg-white rounded-2xl border border-[#E5E2DA] overflow-hidden shadow-[0_1px_3px_rgba(48,51,49,0.04)] hover:shadow-[0_10px_26px_rgba(48,51,49,0.07)] hover:-translate-y-0.5 transition-all duration-250 flex flex-col"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F4EF] border-b border-[#E5E2DA]">
        {hasImage ? (
          <img
            src={activity.image}
            alt={activity.title || 'Campus activity'}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover group-hover:scale-[1.035] transition-transform duration-300 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center bg-[#F5F4EF] text-[#777D77] px-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E2DA] flex items-center justify-center mb-2 text-[#71816C] group-hover:scale-105 transition-transform duration-250">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-[#777D77]">
              {activity.category || 'Campus Activity'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F8F6F0]/95 text-[#303331] border border-[#E5E2DA]">
            {activity.category || 'Other'}
          </span>
        </div>

        {requiredParticipants > 0 && (
          <div className="absolute top-3 right-3">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                spotsLeft > 0
                  ? 'bg-[#71816C] text-white'
                  : 'bg-[#C47B55] text-white'
              }`}
            >
              {spotsLeft > 0 ? `${spotsLeft} slots left` : 'Full'}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-base font-semibold text-[#303331] group-hover:text-[#71816C] transition-colors duration-200 line-clamp-1">
          {activity.title || 'Untitled Activity'}
        </h3>
        {activity.description && (
          <p className="text-sm text-[#777D77] mt-1.5 line-clamp-2 flex-1 leading-relaxed">
            {activity.description}
          </p>
        )}

        <div className="mt-4 space-y-1.5 text-xs text-[#424743]">
          {(activity.location || activity.hostel) && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#71816C] shrink-0" />
              <span className="truncate">{activity.location || activity.hostel}</span>
            </div>
          )}
          {(activity.date || activity.time) && (
            <div className="flex items-center gap-4">
              {activity.date && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#71816C] shrink-0" />
                  {activity.date}
                </span>
              )}
              {activity.time && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#71816C] shrink-0" />
                  {activity.time}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#E5E2DA] flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {creatorAvatar ? (
              <img
                src={creatorAvatar}
                alt={creatorName}
                className="w-7 h-7 rounded-full object-cover border border-[#E5E2DA] shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#E9E1D2] flex items-center justify-center text-xs font-semibold text-[#303331] shrink-0">
                {creatorInitial}
              </div>
            )}
            <span className="text-xs font-medium text-[#424743] truncate">
              {creatorName}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-medium shrink-0">
            {requiredParticipants > 0 && (
              <span className="flex items-center gap-1 text-[#777D77]">
                <Users className="w-3.5 h-3.5" />
                {spotsFilled}/{requiredParticipants}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-[#303331] group-hover:text-[#71816C] font-semibold transition-colors">
              View Details
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
