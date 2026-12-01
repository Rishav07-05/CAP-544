import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-[#303331] text-[#F8F6F0] border-t border-[#424743] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Description */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#71816C] text-white flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-display font-semibold text-base text-[#F8F6F0]">
                LPU <span className="text-[#A8B8A2]">Hooks</span>
              </span>
            </Link>
            <p className="text-sm text-[#E9E1D2]/80 mt-3 leading-relaxed">
              A student-built campus activity discovery platform helping LPU students find matches, teammates, workshops, and community events.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B8A2] mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#E9E1D2]/90">
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Explore Activities
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/create" className="hover:text-white transition-colors">
                  Post Activity
                </Link>
              </li>
              <li>
                <Link to="/my-activities" className="hover:text-white transition-colors">
                  My Activities
                </Link>
              </li>
            </ul>
          </div>

          {/* Explore Categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B8A2] mb-3">
              Explore Categories
            </h3>
            <ul className="space-y-2 text-sm text-[#E9E1D2]/90">
              <li>
                <Link
                  to="/explore?category=Sports"
                  className="hover:text-white transition-colors"
                >
                  Sports &amp; Games
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Hackathons"
                  className="hover:text-white transition-colors"
                >
                  Hackathons
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Clubs"
                  className="hover:text-white transition-colors"
                >
                  Club Recruitment
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Workshops"
                  className="hover:text-white transition-colors"
                >
                  Workshops
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B8A2] mb-3">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-[#E9E1D2]/90">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Sign Up
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  Student Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#424743] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9E1D2]/65">
          <p>© {CURRENT_YEAR} LPU Hooks. Independent student community project.</p>
          <p>Not an official university portal.</p>
        </div>
      </div>
    </footer>
  );
}
