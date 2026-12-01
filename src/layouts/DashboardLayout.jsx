import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Plus, Compass } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';

export default function DashboardLayout({ children, title }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user } = useApp();

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#303331] flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#303331]/30 transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-[#777D77] hover:bg-[#E9E1D2]/60 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E2DA] px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#424743] hover:bg-[#F5F4EF] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[#303331] text-white flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
            </Link>
            {title && (
              <h1 className="text-base sm:text-lg font-semibold text-[#303331] truncate">
                {title}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to="/create">
              <Button size="sm">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create Activity</span>
                <span className="sm:hidden">Create</span>
              </Button>
            </Link>
            {user && (
              <Link to="/profile" className="hidden sm:block">
                <img
                  src={user.profileImage || user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover border border-[#E5E2DA] hover:border-[#71816C] transition-colors"
                />
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
