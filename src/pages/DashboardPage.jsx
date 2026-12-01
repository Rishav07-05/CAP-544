import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Plus,
  MapPin,
  Users,
  ArrowRight,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ActivityCard from '../components/ActivityCard';
import ActivityCardSkeleton from '../components/ActivityCardSkeleton';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { useActivities } from '../hooks/useActivities';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    user,
    activities,
    activitiesLoading,
    activitiesError,
    fetchActivities,
    fetchMyCreated,
    fetchMyJoined,
  } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [counts, setCounts] = useState({ created: 0, joined: 0 });

  const { trendingActivities } = useActivities();

  useEffect(() => {
    let active = true;
    Promise.all([fetchMyCreated(), fetchMyJoined()])
      .then(([created, joined]) => {
        if (active) {
          setCounts({ created: created.length, joined: joined.length });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fetchMyCreated, fetchMyJoined]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActivities({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category !== 'all' ? { category } : {}),
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, fetchActivities]);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Student';

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71816C]">
              Campus Feed
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm text-[#777D77] mt-1">
              Discover what’s happening around {user?.hostel || 'LPU campus'} today or post a new activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA] text-center min-w-[84px]">
              <p className="text-lg font-semibold text-[#303331]">{counts.created}</p>
              <p className="text-xs text-[#777D77]">Created</p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#EEF1EC] border border-[#D8E0D4] text-center min-w-[84px]">
              <p className="text-lg font-semibold text-[#71816C]">{counts.joined}</p>
              <p className="text-xs text-[#424743]">Joined</p>
            </div>
            <Link to="/create">
              <Button>
                <Plus className="w-4 h-4" />
                Create Activity
              </Button>
            </Link>
          </div>
        </div>

        {/* Search + Category Filters */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <SearchBar
              value={search}
              onChange={setSearch}
              className="sm:max-w-md"
            />
            <Link
              to="/explore"
              className="text-sm font-medium text-[#424743] hover:text-[#71816C] inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              Advanced filters
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <CategoryFilter selected={category} onSelect={setCategory} />
        </div>

        {activitiesError && (
          <div className="p-4 rounded-xl bg-[#F7ECE5] border border-[#C47B55] text-[#303331] text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
              <span>{activitiesError}</span>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                fetchActivities({
                  ...(search.trim() ? { search: search.trim() } : {}),
                  ...(category !== 'all' ? { category } : {}),
                })
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        )}

        {/* Main Grid: Activity Feed + Trending Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Activity Feed */}
          <div className="xl:col-span-2 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#303331]">
                Activity Feed
              </h3>
              <span className="text-xs font-medium text-[#777D77]">
                Showing {activities.length}{' '}
                {activities.length === 1 ? 'activity' : 'activities'}
              </span>
            </div>

            {activitiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ActivityCardSkeleton />
                <ActivityCardSkeleton />
                <ActivityCardSkeleton />
                <ActivityCardSkeleton />
              </div>
            ) : activities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activities.map((activity) => (
                  <ActivityCard key={activity.id} activity={activity} />
                ))}
              </div>
            ) : search || category !== 'all' ? (
              <EmptyState
                actionLabel="Reset Filters"
                onAction={() => {
                  setSearch('');
                  setCategory('all');
                }}
              />
            ) : (
              <EmptyState
                title="No activities yet"
                description="Be the first to create something happening on campus."
                actionLabel="Create Activity"
                onAction={() => navigate('/create')}
              />
            )}
          </div>

          {/* Trending Activities */}
          <aside className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-5 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5E2DA]">
              <div className="w-8 h-8 rounded-lg bg-[#F7ECE5] text-[#C47B55] flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#303331]">
                  Trending on Campus
                </h3>
                <p className="text-xs text-[#777D77]">Popular activities right now</p>
              </div>
            </div>

            {trendingActivities.length > 0 ? (
              <div className="divide-y divide-[#E5E2DA]">
                {trendingActivities.map((item) => (
                  <Link
                    key={item.id}
                    to={`/activity/${item.id}`}
                    className="block py-3.5 first:pt-1 last:pb-1 group"
                  >
                    <span className="text-[11px] font-semibold text-[#71816C] uppercase tracking-wide">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-semibold text-[#303331] group-hover:text-[#71816C] transition-colors mt-0.5 line-clamp-1">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-[#777D77]">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {item.location}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <Users className="w-3 h-3" />
                        {item.registrationCount ?? item.participants?.length ?? 0}/
                        {item.requiredParticipants}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#777D77] py-2">
                No activities posted yet. Be the first to create one!
              </p>
            )}
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
