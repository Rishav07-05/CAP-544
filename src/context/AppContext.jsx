import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useAuth } from './AuthContext';
import {
  postService,
  registrationService,
  getApiErrorMessage,
} from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, isAuthenticated, updateUserProfile } = useAuth();
  const [activities, setActivities] = useState([]);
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

  const fetchActivities = useCallback(async (params = {}) => {
    setActivitiesLoading(true);
    setActivitiesError('');
    try {
      const { data } = await postService.getAll(params);
      setActivities(data.posts || []);
      return data.posts || [];
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to load campus activities.');
      setActivitiesError(msg);
      return [];
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchActivities();
    } else {
      setActivities([]);
    }
  }, [isAuthenticated, fetchActivities]);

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

  return (
    <AppContext.Provider
      value={{
        user,
        activities,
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
        updateProfile: updateUserProfile,
        showToast,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-[0_8px_24px_rgba(48,51,49,0.1)] text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-[#F7ECE5] border-[#C47B55] text-[#303331]'
                : 'bg-white border-[#E5E2DA] text-[#303331]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#C47B55] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#71816C] shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-[#777D77] hover:text-[#303331] cursor-pointer"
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
