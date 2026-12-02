import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Plus, Compass } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';

export default function DashboardLayout({ children, title }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const { user } = useApp();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setDesktopCollapsed((prev) => !prev);
    } else {
      setDrawerOpen((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#CFBFA0] flex">
      {/* Desktop Collapsible Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        <Sidebar collapsed={desktopCollapsed} />
      </div>

      {/* Tablet & Mobile Slide-in Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-200 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          className="fixed inset-0 bg-black/75 transition-opacity"
          onClick={() => setDrawerOpen(false)}
        />
        <div
          className={`relative z-10 h-full transition-transform duration-200 ease-out ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="absolute top-4 right-3 p-1.5 rounded-lg text-[#CFBFA0]/80 hover:bg-[#181818] hover:text-[#CFBFA0] cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#0A0A0A] border-b border-[#292929] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="p-2 rounded-lg text-[#CFBFA0]/80 hover:bg-[#181818] hover:text-[#FA3518] transition-colors cursor-pointer"
              aria-label="Toggle navigation sidebar"
              aria-expanded={drawerOpen || !desktopCollapsed}
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
            </Link>
            {title && (
              <h1 className="text-base sm:text-lg text-[#CFBFA0] truncate">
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
                  className="w-9 h-9 rounded-full object-cover border border-[#292929] hover:border-[#FA3518] transition-colors"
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
