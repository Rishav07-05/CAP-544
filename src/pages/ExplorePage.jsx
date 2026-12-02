import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, ArrowUpDown, AlertCircle, RotateCcw } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ActivityCard from '../components/ActivityCard';
import ActivityCardSkeleton from '../components/ActivityCardSkeleton';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { LOCATIONS } from '../data/constants';
import { useApp } from '../context/AppContext';

export default function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';

  const {
    activities,
    pagination,
    activitiesLoading,
    activitiesError,
    fetchActivities,
  } = useApp();

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All Locations');
  const [sort, setSort] = useState('newest');
  const [openOnly, setOpenOnly] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActivities({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category !== 'all' ? { category } : {}),
        ...(location !== 'All Locations' ? { location } : {}),
        sort,
        ...(openOnly ? { openOnly: 'true' } : {}),
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, location, sort, openOnly, fetchActivities]);

  const handleCategorySelect = (nextCategory) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextCategory);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setLocation('All Locations');
    setSort('newest');
    setOpenOnly(false);
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(
    search ||
      category !== 'all' ||
      location !== 'All Locations' ||
      sort !== 'newest' ||
      openOnly
  );

  return (
    <DashboardLayout title="Explore Activities">
      <div className="space-y-6">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <SearchBar value={search} onChange={setSearch} className="flex-1" />

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative sm:w-52 shrink-0">
                <MapPin className="w-4 h-4 text-[#CFBFA0/50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Filter by hostel or campus location"
                  className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] pl-10 pr-4 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20 cursor-pointer"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative sm:w-48 shrink-0">
                <ArrowUpDown className="w-4 h-4 text-[#CFBFA0/50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort activities"
                  className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] pl-10 pr-4 py-2.5 text-sm text-[#CFBFA0] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20 cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="upcoming">Upcoming Date</option>
                  <option value="slots">Most Available Slots</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[#292929] bg-[#0A0A0A] text-sm font-medium text-[#CFBFA0] cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={openOnly}
                  onChange={(e) => setOpenOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#FA3518] rounded cursor-pointer"
                />
                Open Only
              </label>
            </div>
          </div>

          <CategoryFilter selected={category} onSelect={handleCategorySelect} />
        </div>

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
                  ...(location !== 'All Locations' ? { location } : {}),
                  sort,
                  ...(openOnly ? { openOnly: 'true' } : {}),
                })
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="text-sm text-[#CFBFA0/75]">
            Showing <span className="font-semibold text-[#CFBFA0]">{activities.length}</span> of{' '}
            <span className="font-semibold text-[#CFBFA0]">{pagination.totalCount}</span>{' '}
            {pagination.totalCount === 1 ? 'activity' : 'activities'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#FA3518] hover:text-[#D92B14] cursor-pointer transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>

        {activitiesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ActivityCardSkeleton />
            <ActivityCardSkeleton />
            <ActivityCardSkeleton />
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        ...(location !== 'All Locations' ? { location } : {}),
                        sort,
                        ...(openOnly ? { openOnly: 'true' } : {}),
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
        ) : hasFilters ? (
          <EmptyState
            title="No matching campus activities"
            description="No activities matched your current search, category, location, or open-only filter."
            actionLabel="Reset Filters"
            onAction={resetFilters}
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
    </DashboardLayout>
  );
}
