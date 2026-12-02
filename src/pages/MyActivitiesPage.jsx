import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  CalendarCheck,
  Bookmark,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ActivityCard from '../components/ActivityCard';
import ActivityCardSkeleton from '../components/ActivityCardSkeleton';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { getApiErrorMessage } from '../services/api';

export default function MyActivitiesPage() {
  const [activeTab, setActiveTab] = useState('created');
  const [createdList, setCreatedList] = useState([]);
  const [joinedList, setJoinedList] = useState([]);
  const [savedList, setSavedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { fetchMyCreated, fetchMyJoined, fetchMyBookmarks } = useApp();

  const loadMyActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [created, joined, saved] = await Promise.all([
        fetchMyCreated(),
        fetchMyJoined(),
        fetchMyBookmarks(),
      ]);
      setCreatedList(created);
      setJoinedList(joined);
      setSavedList(saved);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your activities.'));
    } finally {
      setLoading(false);
    }
  }, [fetchMyCreated, fetchMyJoined, fetchMyBookmarks]);

  useEffect(() => {
    loadMyActivities();
  }, [loadMyActivities]);

  const handleBookmarkChange = (postId, isSaved) => {
    if (!isSaved) {
      setSavedList((prev) => prev.filter((item) => item.id !== postId));
    } else {
      fetchMyBookmarks().then(setSavedList).catch(() => {});
    }
  };

  const list =
    activeTab === 'created'
      ? createdList
      : activeTab === 'joined'
      ? joinedList
      : savedList;

  return (
    <DashboardLayout title="My Activities">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#CFBFA0]">
              My Campus Activities
            </h2>
            <p className="text-sm text-[#CFBFA0/75] mt-0.5">
              Manage activities you’ve created, joined, or saved for later.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#111111] border border-[#292929] self-start overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('created')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'created'
                  ? 'bg-[#FA3518] text-black font-semibold'
                  : 'text-[#CFBFA0/75] hover:text-[#CFBFA0]'
              }`}
            >
              Created ({createdList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('joined')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'joined'
                  ? 'bg-[#FA3518] text-black font-semibold'
                  : 'text-[#CFBFA0/75] hover:text-[#CFBFA0]'
              }`}
            >
              Joined ({joinedList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-[#FA3518] text-black font-semibold'
                  : 'text-[#CFBFA0/75] hover:text-[#CFBFA0]'
              }`}
            >
              Saved ({savedList.length})
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
              <span>{error}</span>
            </div>
            <Button size="sm" variant="secondary" onClick={loadMyActivities}>
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ActivityCardSkeleton />
            <ActivityCardSkeleton />
            <ActivityCardSkeleton />
          </div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onBookmarkChange={handleBookmarkChange}
              />
            ))}
          </div>
        ) : activeTab === 'created' ? (
          <EmptyState
            icon={PlusCircle}
            title="You haven’t created any activities yet"
            description="Post a badminton match, project team, or study meetup to start connecting with students."
            actionLabel="Create Activity"
            onAction={() => navigate('/create')}
          />
        ) : activeTab === 'joined' ? (
          <EmptyState
            icon={CalendarCheck}
            title="You haven’t joined any activities yet"
            description="Explore ongoing matches, workshops, and club drives happening across LPU."
            actionLabel="Explore Activities"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <EmptyState
            icon={Bookmark}
            title="No saved activities yet"
            description="Bookmark interesting campus activities to keep track of them here."
            actionLabel="Explore Activities"
            onAction={() => navigate('/explore')}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
