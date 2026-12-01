import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

export function useActivities({ search = '', category = 'all', location = 'All Locations' } = {}) {
  const { activities, user } = useApp();

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activities.filter((item) => {
      const matchesCategory = category === 'all' || item.category === category;
      const matchesLocation =
        location === 'All Locations' ||
        (item.location && item.location.toLowerCase() === location.toLowerCase()) ||
        (item.hostel && item.hostel.toLowerCase() === location.toLowerCase());
      const matchesSearch =
        !query ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.location && item.location.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query)) ||
        (item.creator?.name && item.creator.name.toLowerCase().includes(query));

      return matchesCategory && matchesLocation && matchesSearch;
    });
  }, [activities, search, category, location]);

  const trendingActivities = useMemo(() => {
    return [...activities]
      .sort(
        (a, b) =>
          (b.registrationCount ?? b.participants?.length ?? 0) -
          (a.registrationCount ?? a.participants?.length ?? 0)
      )
      .slice(0, 4);
  }, [activities]);

  const createdByMe = useMemo(() => {
    if (!user) return [];
    return activities.filter((item) => item.creator?.id === user.id);
  }, [activities, user]);

  const joinedByMe = useMemo(() => {
    if (!user) return [];
    return activities.filter(
      (item) =>
        item.creator?.id !== user.id &&
        item.participants?.some((participant) => participant.id === user.id)
    );
  }, [activities, user]);

  return {
    activities,
    filteredActivities,
    trendingActivities,
    createdByMe,
    joinedByMe,
  };
}
