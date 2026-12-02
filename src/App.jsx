import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const ActivityDetailsPage = lazy(() => import('./pages/ActivityDetailsPage'));
const CreateActivityPage = lazy(() => import('./pages/CreateActivityPage'));
const MyActivitiesPage = lazy(() => import('./pages/MyActivitiesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const FindTeammatesPage = lazy(() => import('./pages/FindTeammatesPage'));
const CampusLivePage = lazy(() => import('./pages/CampusLivePage'));
const SkillPassportPage = lazy(() => import('./pages/SkillPassportPage'));
const CheckInPage = lazy(() => import('./pages/CheckInPage'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-6 h-6 rounded-full border-2 border-[#FA3518] border-t-transparent animate-spin" />
    </div>
  );
}

function GuestRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <GuestRoute>
                    <LoginPage />
                  </GuestRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestRoute>
                    <RegisterPage />
                  </GuestRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/explore"
                element={
                  <ProtectedRoute>
                    <ExplorePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/activity/:id"
                element={
                  <ProtectedRoute>
                    <ActivityDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreateActivityPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-activities"
                element={
                  <ProtectedRoute>
                    <MyActivitiesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/campus-live" element={<CampusLivePage />} />
              <Route
                path="/find-teammates"
                element={
                  <ProtectedRoute>
                    <FindTeammatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skill-passport"
                element={
                  <ProtectedRoute>
                    <SkillPassportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/check-in/:token"
                element={
                  <ProtectedRoute>
                    <CheckInPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
