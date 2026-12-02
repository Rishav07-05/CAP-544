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
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[#181818] text-[#FA3518] font-semibold'
        : 'text-[#CFBFA0/75] hover:text-[#CFBFA0] hover:bg-[#111111]'
    }`;

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A] border-b border-[#292929]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-main font-semibold text-lg tracking-tight text-[#CFBFA0]">
            LPU <span className="text-[#FA3518] font-main">Hooks</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/campus-live" className={navLinkClass}>
            Campus Live
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/find-teammates" className={navLinkClass}>
                Find Teammates
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/skill-passport" className={navLinkClass}>
                Skill Passport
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
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[#292929] bg-[#111111] hover:border-[#FA3518] transition-colors cursor-pointer"
                >
                  <img
                    src={user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-[#292929]"
                  />
                  <span className="text-sm font-medium text-[#CFBFA0]">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#CFBFA0/75]" />
                </button>

                {dropdownOpen && (
                  <div className="animate-dropdown absolute right-0 mt-2 w-52 bg-[#111111] rounded-xl border border-[#292929] py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-[#292929]">
                      <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#CFBFA0/75] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#CFBFA0/75] hover:bg-[#181818] hover:text-[#CFBFA0]"
                    >
                      <User className="w-4 h-4 text-[#FA3518]" />
                      Profile
                    </Link>
                    <Link
                      to="/my-activities"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#CFBFA0/75] hover:bg-[#181818] hover:text-[#CFBFA0]"
                    >
                      <CalendarCheck className="w-4 h-4 text-[#FA3518]" />
                      My Activities
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FA3518] hover:bg-[#FA3518]/10 text-left cursor-pointer"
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
          className="md:hidden p-2 rounded-lg border border-[#292929] bg-[#111111] text-[#CFBFA0] cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#292929] bg-[#0A0A0A] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            <NavLink
              to="/campus-live"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Campus Live
            </NavLink>
            <NavLink
              to="/explore"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Explore Activities
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink
                  to="/find-teammates"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Find Teammates
                </NavLink>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/skill-passport"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Skill Passport
                </NavLink>
                <NavLink
                  to="/my-activities"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  My Activities
                </NavLink>
                <NavLink
                  to="/create"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-[#FA3518] hover:bg-[#FA3518]/10"
                >
                  + Create Activity
                </NavLink>
              </>
            )}
          </div>
          <div className="pt-3 border-t border-[#292929] flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="w-full space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl bg-[#111111] border border-[#292929]"
                >
                  <img
                    src={user.profileImage || user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#292929]"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#CFBFA0/75] truncate">View Profile</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#FA3518] bg-[#FA3518]/10 text-center cursor-pointer"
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
