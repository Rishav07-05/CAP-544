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
  Sparkles,
  Award,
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
import { matchingService, teammateService, passportService } from '../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    user,
    activities,
    pagination,
    activitiesLoading,
    activitiesError,
    fetchActivities,
    fetchMyCreated,
    fetchMyJoined,
  } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [counts, setCounts] = useState({ created: 0, joined: 0 });
  const [recommendedActivities, setRecommendedActivities] = useState([]);
  const [recommendedTeammates, setRecommendedTeammates] = useState([]);
  const [smartCounts, setSmartCounts] = useState({ pendingRequests: 0, achievements: 0 });

  const { trendingActivities } = useActivities();

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchMyCreated(),
      fetchMyJoined(),
      matchingService.getRecommendedActivities(3).catch(() => null),
      matchingService.getRecommendedTeammates(3).catch(() => null),
      teammateService.getRequests().catch(() => null),
      passportService.getMyPassport().catch(() => null),
    ])
      .then(([created, joined, actRecs, teamRecs, reqsRes, passRes]) => {
        if (!active) return;
        setCounts({ created: created.length, joined: joined.length });
        setRecommendedActivities(actRecs?.data?.recommendations || []);
        setRecommendedTeammates(teamRecs?.data?.recommendations || []);
        const pendingIncoming = (reqsRes?.data?.incoming || []).filter(
          (r) => r.status === 'pending'
        ).length;
        setSmartCounts({
          pendingRequests: pendingIncoming,
          achievements: passRes?.data?.stats?.earnedAchievements || 0,
        });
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
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
              Campus Feed
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm text-[#CFBFA0/75] mt-1">
              Discover what’s happening around {user?.hostel || 'LPU campus'} today or post a new activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] text-center min-w-[84px]">
              <p className="font-heading text-xl text-[#CFBFA0]">{counts.created}</p>
              <p className="text-xs text-[#CFBFA0/75]">Created</p>
            </div>
            <div className="px-4 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] text-center min-w-[84px]">
              <p className="font-heading text-xl text-[#FA3518]">{counts.joined}</p>
              <p className="text-xs text-[#CFBFA0/75]">Joined</p>
            </div>
            <Link
              to="/skill-passport"
              className="px-4 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] hover:border-[#FA3518] transition-colors text-center min-w-[84px]"
            >
              <p className="font-heading text-xl text-[#CFBFA0] flex items-center justify-center gap-1">
                <Award className="w-4 h-4 text-[#FA3518]" />
                {smartCounts.achievements}
              </p>
              <p className="text-xs text-[#CFBFA0/75]">Badges</p>
            </Link>
            {smartCounts.pendingRequests > 0 && (
              <Link
                to="/find-teammates"
                className="px-4 py-2.5 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-center min-w-[84px]"
              >
                <p className="font-heading text-xl text-[#FA3518]">
                  {smartCounts.pendingRequests}
                </p>
                <p className="text-xs text-[#FA3518]">Requests</p>
              </Link>
            )}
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
              className="text-sm font-medium text-[#CFBFA0/75] hover:text-[#FA3518] inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              Advanced filters
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <CategoryFilter selected={category} onSelect={setCategory} />
        </div>

        {/* Smart Matching: Recommended Activities & Teammates */}
        {(recommendedActivities.length > 0 || recommendedTeammates.length > 0) && (
          <div className="space-y-6">
            {recommendedActivities.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FA3518]" />
                    <h3 className="font-display text-lg font-semibold text-[#CFBFA0]">
                      Recommended For You
                    </h3>
                  </div>
                  <Link
                    to="/explore"
                    className="text-xs font-medium text-[#FA3518] hover:underline inline-flex items-center gap-1"
                  >
                    Explore all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendedActivities.map((item) => (
                    <Link
                      key={item.id}
                      to={`/activity/${item.id}`}
                      className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/60 transition-colors p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-[#181818] text-[#CFBFA0/75] border border-[#292929]">
                            {item.category}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30">
                            {item.matchScore}% Match
                          </span>
                        </div>
                        <h4 className="font-display text-sm font-semibold text-[#CFBFA0] line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#CFBFA0/75]">
                          {item.date} • {item.location}
                        </p>
                      </div>
                      {(item.matchReasons || []).length > 0 && (
                        <p className="text-[11px] text-[#CFBFA0/75] bg-[#0A0A0A] border border-[#292929] px-2.5 py-1.5 rounded-lg line-clamp-1">
                          {item.matchReasons[0]}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {recommendedTeammates.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#FA3518]" />
                    <h3 className="font-display text-lg font-semibold text-[#CFBFA0]">
                      People You Should Team Up With
                    </h3>
                  </div>
                  <Link
                    to="/find-teammates"
                    className="text-xs font-medium text-[#FA3518] hover:underline inline-flex items-center gap-1"
                  >
                    Find Teammates
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendedTeammates.map((peer) => (
                    <Link
                      key={peer.id}
                      to="/find-teammates"
                      className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/60 transition-colors p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {peer.avatar ? (
                            <img
                              src={peer.avatar}
                              alt={peer.name}
                              className="w-9 h-9 rounded-full object-cover border border-[#292929] shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-xs font-semibold text-[#CFBFA0] shrink-0">
                              {(peer.name || 'S').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                              {peer.name}
                            </p>
                            <p className="text-[11px] text-[#CFBFA0/75] truncate">
                              {peer.course}
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 shrink-0">
                          {peer.matchScore}%
                        </span>
                      </div>
                      {(peer.matchReasons || []).length > 0 && (
                        <p className="text-[11px] text-[#CFBFA0/75] bg-[#0A0A0A] border border-[#292929] px-2.5 py-1.5 rounded-lg line-clamp-1">
                          {peer.matchReasons[0]}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activitiesError && (
          <div className="p-4 rounded-xl bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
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
              <h3 className="font-display text-lg font-semibold text-[#CFBFA0]">
                Activity Feed
              </h3>
              <span className="text-xs font-medium text-[#CFBFA0/75]">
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
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {activities.map((activity) => (
                    <ActivityCard key={activity.id} activity={activity} />
                  ))}
                </div>
                {pagination.page < pagination.totalPages && (
                  <div className="flex justify-center">
                    <Button
                      variant="secondary"
                      disabled={activitiesLoading}
                      onClick={() =>
                        fetchActivities(
                          {
                            page: pagination.page + 1,
                            ...(search.trim() ? { search: search.trim() } : {}),
                            ...(category !== 'all' ? { category } : {}),
                          },
                          { append: true }
                        )
                      }
                    >
                      Load More Activities
                    </Button>
                  </div>
                )}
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
          <aside className="bg-[#111111] rounded-xl border border-[#292929] p-5 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#292929]">
              <div className="w-8 h-8 rounded-lg bg-[#FA3518]/10 text-[#FA3518] flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#CFBFA0]">
                  Trending on Campus
                </h3>
                <p className="text-xs text-[#CFBFA0/75]">Popular activities right now</p>
              </div>
            </div>

            {trendingActivities.length > 0 ? (
              <div className="divide-y divide-[#292929]">
                {trendingActivities.map((item) => (
                  <Link
                    key={item.id}
                    to={`/activity/${item.id}`}
                    className="block py-3.5 first:pt-1 last:pb-1 group"
                  >
                    <span className="text-[11px] font-semibold text-[#FA3518] uppercase tracking-wide">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-semibold text-[#CFBFA0] group-hover:text-[#FA3518] transition-colors mt-0.5 line-clamp-1">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-[#CFBFA0/75]">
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
              <p className="text-xs text-[#CFBFA0/75] py-2">
                No activities posted yet. Be the first to create one!
              </p>
            )}
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
