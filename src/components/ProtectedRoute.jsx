import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="bg-[#111111] border border-[#292929] rounded-xl px-6 py-5 flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-[#FA3518] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#CFBFA0/75]">Restoring session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
