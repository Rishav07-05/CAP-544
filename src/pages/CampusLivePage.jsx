import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Radio,
  CalendarCheck,
  CalendarDays,
  Hourglass,
  Sparkles,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ActivityCard from '../components/ActivityCard';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { postService, getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const SECTION_META = [
  {
    key: 'happeningToday',
    title: 'Happening Today',
    subtitle: 'Campus activities scheduled for today (IST)',
    icon: CalendarCheck,
    emptyText: 'No activities scheduled for today yet.',
  },
  {
    key: 'happeningThisWeek',
    title: 'Happening This Week',
    subtitle: 'Upcoming events in the next 7 days',
    icon: CalendarDays,
    emptyText: 'No upcoming events in the next 7 days.',
  },
  {
    key: 'closingSoon',
    title: 'Registration Closing Soon',
    subtitle: 'Deadlines closing within the next 3 days',
    icon: Hourglass,
    emptyText: 'No registrations closing in the next 3 days.',
  },
  {
    key: 'recentlyAdded',
    title: 'Recently Added',
    subtitle: 'Latest student-created opportunities',
    icon: Sparkles,
    emptyText: 'No recently added activities yet.',
  },
  {
    key: 'trending',
    title: 'Trending Opportunities',
    subtitle: 'Most popular active events on campus',
    icon: TrendingUp,
    emptyText: 'No trending opportunities right now.',
  },
];

export default function CampusLivePage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { showToast } = useApp();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchLive = useCallback(async () => {
    setLoading(true);
    try {
      const res = await postService.getCampusLive();
      setData(res.data);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load Campus Live feed.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchLive();
    }
  }, [authLoading, isAuthenticated, fetchLive]);

  if (authLoading) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="bg-[#111111] border border-[#292929] rounded-xl px-6 py-5 flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-[#FA3518] border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-[#CFBFA0]/80">Checking session...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <MainLayout>
        <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto bg-[#111111] border border-[#292929] rounded-xl p-8 sm:p-12 text-center space-y-6">
            <div className="w-12 h-12 rounded-xl bg-[#FA3518]/10 border border-[#FA3518]/30 text-[#FA3518] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FA3518]">
                Members Only Feed
              </p>
              <h1 className="font-heading text-2xl sm:text-4xl text-[#CFBFA0] leading-tight">
                Campus Live
              </h1>
              <p className="text-sm sm:text-base text-[#CFBFA0]/80 leading-relaxed max-w-md mx-auto">
                Your campus is happening. Sign in to discover what&apos;s going on.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <Link to="/login" state={{ from: location }} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Button>
              </Link>
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  const sectionsToRender =
    activeFilter === 'all'
      ? SECTION_META
      : SECTION_META.filter((s) => s.key === activeFilter);

  return (
    <DashboardLayout title="Campus Live">
      <div className="space-y-6">
        {/* Live Header */}
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 text-xs font-semibold">
              <Radio className="w-3.5 h-3.5" />
              LIVE IST FEED {data?.todayIST ? `• ${data.todayIST}` : ''}
            </div>
            <h1 className="font-heading text-2xl text-[#CFBFA0]">
              Campus Live Pulse
            </h1>
            <p className="text-sm text-[#CFBFA0]/75">
              Real-time snapshot of what&apos;s happening today, closing soon, and trending across LPU.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data?.stats && (
              <div className="flex items-center gap-4 px-4 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] text-xs">
                <div>
                  <span className="font-heading text-[#FA3518] text-base">
                    {data.stats.openPostsCount}
                  </span>{' '}
                  <span className="text-[#CFBFA0]/75">Open</span>
                </div>
                <div className="h-4 w-px bg-[#292929]" />
                <div>
                  <span className="font-heading text-[#CFBFA0] text-base">
                    {data.stats.studentsCount}
                  </span>{' '}
                  <span className="text-[#CFBFA0]/75">Students</span>
                </div>
              </div>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchLive}
              disabled={loading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link to="/explore">
              <Button size="sm">
                Explore All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Section Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#FA3518] text-black'
                : 'bg-[#111111] text-[#CFBFA0]/80 border border-[#292929] hover:border-[#FA3518]/60 hover:text-[#CFBFA0]'
            }`}
          >
            All Sections
          </button>
          {SECTION_META.map((sec) => (
            <button
              key={sec.key}
              onClick={() => setActiveFilter(sec.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === sec.key
                  ? 'bg-[#FA3518] text-black'
                  : 'bg-[#111111] text-[#CFBFA0]/80 border border-[#292929] hover:border-[#FA3518]/60 hover:text-[#CFBFA0]'
              }`}
            >
              {sec.title}
              {data?.sections?.[sec.key]
                ? ` (${data.sections[sec.key].length})`
                : ''}
            </button>
          ))}
        </div>

        {loading && !data ? (
          <div className="bg-[#111111] rounded-xl border border-[#292929] p-12 text-center text-sm text-[#CFBFA0]/75">
            Loading Campus Live feed...
          </div>
        ) : !data ? (
          <EmptyState
            title="Campus Live unavailable"
            description="Could not fetch live campus activities."
            actionLabel="Retry"
            onAction={fetchLive}
          />
        ) : (
          <div className="space-y-8">
            {sectionsToRender.map((sec) => {
              const Icon = sec.icon;
              const items = data.sections?.[sec.key] || [];
              return (
                <section key={sec.key} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg text-[#CFBFA0]">
                          {sec.title}
                        </h2>
                        <p className="text-xs text-[#CFBFA0]/70">{sec.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#CFBFA0]/55">
                      {items.length} {items.length === 1 ? 'activity' : 'activities'}
                    </span>
                  </div>

                  {items.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {items.map((item) => (
                        <ActivityCard key={item.id} activity={item} />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 text-sm text-[#CFBFA0]/75">
                      {sec.emptyText}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
