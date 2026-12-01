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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore', icon: Search },
  { to: '/create', label: 'Create Activity', icon: PlusCircle },
  { to: '/my-activities', label: 'My Activities', icon: CalendarCheck },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (onNavigate) onNavigate();
    navigate('/', { replace: true });
  };

  return (
    <aside className="flex flex-col h-full bg-[#F8F6F0] border-r border-[#E5E2DA] w-64">
      <div className="h-16 px-5 flex items-center border-b border-[#E5E2DA]">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-lg bg-[#303331] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display font-semibold text-lg tracking-tight text-[#303331]">
            LPU <span className="text-[#71816C]">Hooks</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#EEF1EC] text-[#303331] font-semibold'
                  : 'text-[#424743] hover:bg-white/80 hover:text-[#303331]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#71816C]' : 'text-[#777D77]'
                  }`}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[#E5E2DA]">
        {user ? (
          <div className="space-y-2">
            <Link
              to="/profile"
              onClick={onNavigate}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E5E2DA] hover:border-[#71816C] transition-colors"
            >
              <img
                src={user.profileImage || user.avatar}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border border-[#E5E2DA]"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#303331] truncate">
                  {user.name}
                </p>
                <p className="text-xs text-[#777D77] truncate">{user.hostel}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#777D77] hover:text-[#C47B55] hover:bg-[#F7ECE5]/70 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            onClick={onNavigate}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[#303331] text-white hover:bg-[#424743] transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </Link>
        )}
      </div>
    </aside>
  );
}
