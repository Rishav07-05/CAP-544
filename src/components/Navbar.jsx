import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  Plus,
  ChevronDown,
  User,
  CalendarCheck,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#EEF1EC] text-[#303331] font-semibold'
        : 'text-[#424743] hover:text-[#303331] hover:bg-[#F5F4EF]'
    }`;

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E5E2DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#303331] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display font-semibold text-lg tracking-tight text-[#303331]">
            LPU <span className="text-[#71816C]">Hooks</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/my-activities" className={navLinkClass}>
                My Activities
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <Link to="/create">
                <Button size="sm">
                  <Plus className="w-4 h-4" />
                  Create Activity
                </Button>
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E5E2DA] bg-[#F8F6F0] hover:border-[#71816C] transition-colors cursor-pointer"
                >
                  <img
                    src={user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-[#E5E2DA]"
                  />
                  <span className="text-sm font-medium text-[#303331]">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#777D77]" />
                </button>

                {dropdownOpen && (
                  <div className="animate-dropdown absolute right-0 mt-2 w-52 bg-white rounded-xl border border-[#E5E2DA] shadow-[0_8px_24px_rgba(48,51,49,0.08)] py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-[#E5E2DA]">
                      <p className="text-sm font-semibold text-[#303331] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#777D77] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#424743] hover:bg-[#F5F4EF] hover:text-[#303331]"
                    >
                      <User className="w-4 h-4 text-[#71816C]" />
                      Profile
                    </Link>
                    <Link
                      to="/my-activities"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#424743] hover:bg-[#F5F4EF] hover:text-[#303331]"
                    >
                      <CalendarCheck className="w-4 h-4 text-[#71816C]" />
                      My Activities
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#C47B55] hover:bg-[#F7ECE5] text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg border border-[#E5E2DA] bg-[#F8F6F0] text-[#303331] cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E2DA] bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            <NavLink
              to="/explore"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#303331] hover:bg-[#F5F4EF]"
            >
              Explore Activities
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-[#303331] hover:bg-[#F5F4EF]"
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/my-activities"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-[#303331] hover:bg-[#F5F4EF]"
                >
                  My Activities
                </NavLink>
                <NavLink
                  to="/create"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-[#71816C] hover:bg-[#EEF1EC]"
                >
                  + Create Activity
                </NavLink>
              </>
            )}
          </div>
          <div className="pt-3 border-t border-[#E5E2DA] flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="w-full space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#E5E2DA]"
                >
                  <img
                    src={user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#E5E2DA]"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#303331] truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#777D77] truncate">View Profile</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#C47B55] bg-[#F7ECE5] text-center cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="secondary" className="w-full" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button className="w-full" size="sm">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
