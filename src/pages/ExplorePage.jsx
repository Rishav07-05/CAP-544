import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, AlertCircle, RotateCcw } from 'lucide-react';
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
    activitiesLoading,
    activitiesError,
    fetchActivities,
  } = useApp();

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All Locations');

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActivities({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category !== 'all' ? { category } : {}),
        ...(location !== 'All Locations' ? { location } : {}),
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, location, fetchActivities]);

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
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(search || category !== 'all' || location !== 'All Locations');

  return (
    <DashboardLayout title="Explore Activities">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-[0_1px_3px_rgba(48,51,49,0.04)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <SearchBar value={search} onChange={setSearch} className="flex-1" />
            <div className="relative md:w-60 shrink-0">
              <MapPin className="w-4 h-4 text-[#777D77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter by hostel or campus location"
                className="w-full rounded-[10px] border border-[#E5E2DA] bg-white pl-10 pr-4 py-2.5 text-sm text-[#303331] focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20 cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CategoryFilter selected={category} onSelect={handleCategorySelect} />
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
                  ...(location !== 'All Locations' ? { location } : {}),
                })
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="text-sm text-[#777D77]">
            Found <span className="font-semibold text-[#303331]">{activities.length}</span>{' '}
            {activities.length === 1 ? 'activity' : 'activities'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#71816C] hover:text-[#303331] cursor-pointer transition-colors"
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        ) : hasFilters ? (
          <EmptyState
            title="No matching campus activities"
            description="No activities matched your current search, category, or hostel/location filter."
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
