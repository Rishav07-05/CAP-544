import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, CalendarCheck, AlertCircle, RotateCcw } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { fetchMyCreated, fetchMyJoined } = useApp();

  const loadMyActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [created, joined] = await Promise.all([
        fetchMyCreated(),
        fetchMyJoined(),
      ]);
      setCreatedList(created);
      setJoinedList(joined);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your activities.'));
    } finally {
      setLoading(false);
    }
  }, [fetchMyCreated, fetchMyJoined]);

  useEffect(() => {
    loadMyActivities();
  }, [loadMyActivities]);

  const list = activeTab === 'created' ? createdList : joinedList;

  return (
    <DashboardLayout title="My Activities">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#303331]">
              My Campus Activities
            </h2>
            <p className="text-sm text-[#777D77] mt-0.5">
              Manage activities you’ve created and track the ones you’ve joined.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E2DA] self-start">
            <button
              type="button"
              onClick={() => setActiveTab('created')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'created'
                  ? 'bg-[#71816C] text-white'
                  : 'text-[#424743] hover:text-[#303331]'
              }`}
            >
              Created by Me ({createdList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('joined')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'joined'
                  ? 'bg-[#71816C] text-white'
                  : 'text-[#424743] hover:text-[#303331]'
              }`}
            >
              Joined ({joinedList.length})
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#F7ECE5] border border-[#C47B55] text-[#303331] text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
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
              <ActivityCard key={activity.id} activity={activity} />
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
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title="You haven’t joined any activities yet"
            description="Explore ongoing matches, workshops, and club drives happening across LPU."
            actionLabel="Explore Activities"
            onAction={() => navigate('/explore')}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
