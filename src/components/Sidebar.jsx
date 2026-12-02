import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Search,
  PlusCircle,
  CalendarCheck,
  User,
  LogOut,
  LogIn,
  Radio,
  Users,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/campus-live', label: 'Campus Live', icon: Radio },
  { to: '/explore', label: 'Explore', icon: Search },
  { to: '/find-teammates', label: 'Find Teammates', icon: Users },
  { to: '/create', label: 'Create Activity', icon: PlusCircle },
  { to: '/my-activities', label: 'My Activities', icon: CalendarCheck },
  { to: '/skill-passport', label: 'Skill Passport', icon: Award },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ onNavigate, collapsed = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (onNavigate) onNavigate();
    navigate('/', { replace: true });
  };

  return (
    <aside
      className={`flex flex-col h-full bg-[#0A0A0A] border-r border-[#292929] transition-all duration-200 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div
        className={`h-16 flex items-center border-b border-[#292929] ${
          collapsed ? 'justify-center px-2' : 'px-5'
        }`}
      >
        <Link
          to="/"
          onClick={onNavigate}
          title="LPU Hooks"
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          {!collapsed && (
            <span className="font-display text-lg tracking-tight text-[#CFBFA0] whitespace-nowrap">
              LPU <span className="text-[#FA3518]">Hooks</span>
            </span>
          )}
        </Link>
      </div>

      <nav className={`flex-1 py-4 space-y-1 overflow-y-auto ${collapsed ? 'px-2' : 'px-3.5'}`}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            aria-label={label}
            className={({ isActive }) =>
              `flex items-center rounded-lg text-sm font-medium transition-colors duration-150 ${
                collapsed ? 'justify-center p-2.5' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive
                  ? 'bg-[#181818] text-[#FA3518] font-semibold'
                  : 'text-[#CFBFA0]/75 hover:bg-[#111111] hover:text-[#CFBFA0]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#FA3518]' : 'text-[#CFBFA0]/55'
                  }`}
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={`border-t border-[#292929] ${collapsed ? 'p-2' : 'p-4'}`}>
        {user ? (
          <div className="space-y-2">
            <Link
              to="/profile"
              onClick={onNavigate}
              title={collapsed ? user.name : undefined}
              className={`flex items-center rounded-xl bg-[#111111] border border-[#292929] hover:border-[#FA3518] transition-colors ${
                collapsed ? 'justify-center p-1.5' : 'gap-3 p-2.5'
              }`}
            >
              <img
                src={user.profileImage || user.avatar}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border border-[#292929] shrink-0"
              />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#CFBFA0]/70 truncate">{user.hostel}</p>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Sign Out' : undefined}
              aria-label="Sign Out"
              className={`w-full flex items-center rounded-lg text-xs font-bold text-[#CFBFA0]/75 hover:text-[#FA3518] hover:bg-[#FA3518]/10 transition-colors cursor-pointer ${
                collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3.5 py-2'
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            onClick={onNavigate}
            title={collapsed ? 'Sign In' : undefined}
            aria-label="Sign In"
            className={`w-full flex items-center justify-center rounded-lg text-sm font-bold bg-[#FA3518] text-black hover:bg-[#D92B14] transition-colors ${
              collapsed ? 'p-2.5' : 'gap-2 px-3.5 py-2.5'
            }`}
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign In</span>}
          </Link>
        )}
      </div>
    </aside>
  );
}
