import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F4EF] flex items-center justify-center">
        <div className="bg-white border border-[#E5E2DA] rounded-2xl px-6 py-5 flex items-center gap-3 shadow-xs">
          <div className="w-5 h-5 rounded-full border-2 border-[#71816C] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#777D77]">Restoring session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
