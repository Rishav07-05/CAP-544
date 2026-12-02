import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useAuth } from './AuthContext';
import {
  postService,
  registrationService,
  bookmarkService,
  getApiErrorMessage,
} from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, isAuthenticated, updateUserProfile } = useAuth();
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalCount: 0 });
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchActivities = useCallback(async (params = {}, { append = false } = {}) => {
    setActivitiesLoading(true);
    setActivitiesError('');
    try {
      const { data } = await postService.getAll(params);
      const nextPosts = data.posts || [];
      setActivities((prev) => (append ? [...prev, ...nextPosts] : nextPosts));
      setPagination({
        page: data.page || 1,
        totalPages: data.totalPages || 1,
        totalCount: data.totalCount ?? nextPosts.length,
      });
      return nextPosts;
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to load campus activities.');
      setActivitiesError(msg);
      return [];
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActivities([]);
      setBookmarkedIds([]);
      setPagination({ page: 1, totalPages: 1, totalCount: 0 });
      return;
    }

    bookmarkService
      .getMy()
      .then(({ data }) => {
        setBookmarkedIds((data.posts || []).map((p) => p.id));
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const fetchPostById = useCallback(async (id) => {
    const { data } = await postService.getById(id);
    return data.post;
  }, []);

  const createActivity = async (formData) => {
    const { data } = await postService.create(formData);
    setActivities((prev) => [data.post, ...prev]);
    showToast('Activity published successfully!');
    return data.post;
  };

  const updateActivity = async (id, formData) => {
    const { data } = await postService.update(id, formData);
    setActivities((prev) => prev.map((item) => (item.id === id ? data.post : item)));
    showToast('Activity updated successfully!');
    return data.post;
  };

  const deleteActivity = async (id) => {
    await postService.remove(id);
    setActivities((prev) => prev.filter((item) => item.id !== id));
    showToast('Activity deleted.');
  };

  const joinActivity = async (postId) => {
    const { data } = await registrationService.join(postId);
    const updatedPost = await fetchPostById(postId);
    setActivities((prev) =>
      prev.map((item) => (item.id === postId ? updatedPost : item))
    );
    showToast(data.message || 'Joined activity!');
    return updatedPost;
  };

  const leaveActivity = async (postId) => {
    const { data } = await registrationService.leave(postId);
    const updatedPost = await fetchPostById(postId);
    setActivities((prev) =>
      prev.map((item) => (item.id === postId ? updatedPost : item))
    );
    showToast(data.message || 'Left activity.');
    return updatedPost;
  };

  const fetchMyCreated = useCallback(async () => {
    const { data } = await postService.getMyCreated();
    return data.posts || [];
  }, []);

  const fetchMyJoined = useCallback(async () => {
    const { data } = await registrationService.getMy();
    return data.posts || [];
  }, []);

  const fetchMyBookmarks = useCallback(async () => {
    const { data } = await bookmarkService.getMy();
    const posts = data.posts || [];
    setBookmarkedIds(posts.map((p) => p.id));
    return posts;
  }, []);

  const toggleBookmark = async (postId) => {
    const isSaved = bookmarkedIds.includes(postId);
    if (isSaved) {
      await bookmarkService.remove(postId);
      setBookmarkedIds((prev) => prev.filter((id) => id !== postId));
      showToast('Removed from saved activities.');
      return false;
    }
    await bookmarkService.add(postId);
    setBookmarkedIds((prev) => [...prev, postId]);
    showToast('Activity saved!');
    return true;
  };

  const updateActivityStatus = async (postId, status) => {
    const { data } = await postService.updateStatus(postId, status);
    setActivities((prev) =>
      prev.map((item) => (item.id === postId ? data.post : item))
    );
    showToast(data.message || `Activity marked as ${status}.`);
    return data.post;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        activities,
        pagination,
        activitiesLoading,
        activitiesError,
        fetchActivities,
        fetchPostById,
        createActivity,
        updateActivity,
        deleteActivity,
        joinActivity,
        leaveActivity,
        fetchMyCreated,
        fetchMyJoined,
        fetchMyBookmarks,
        bookmarkedIds,
        toggleBookmark,
        updateActivityStatus,
        updateProfile: updateUserProfile,
        showToast,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-[#181818] border-[#FA3518]/60 text-[#CFBFA0]'
                : 'bg-[#181818] border-[#292929] text-[#CFBFA0]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#FA3518] shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-[#CFBFA0/75] hover:text-[#CFBFA0] cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
