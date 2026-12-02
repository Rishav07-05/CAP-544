import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-[#0A0A0A] text-[#CFBFA0] border-t border-[#292929] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-display font-semibold text-base text-[#CFBFA0]">
                LPU <span className="text-[#FA3518]">Hooks</span>
              </span>
            </Link>
            <p className="text-sm text-[#CFBFA0/75] mt-3 leading-relaxed">
              A student-built campus activity discovery platform helping LPU students find matches, teammates, workshops, and community events.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518] mb-3">
              Quick Links
            </p>
            <ul className="space-y-2 text-sm text-[#CFBFA0/75]">
              <li>
                <Link to="/campus-live" className="hover:text-[#CFBFA0] transition-colors">
                  Campus Live
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#CFBFA0] transition-colors">
                  Explore Activities
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#CFBFA0] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/create" className="hover:text-[#CFBFA0] transition-colors">
                  Post Activity
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518] mb-3">
              Explore Categories
            </p>
            <ul className="space-y-2 text-sm text-[#CFBFA0/75]">
              <li>
                <Link to="/explore?category=Sports" className="hover:text-[#CFBFA0] transition-colors">
                  Sports &amp; Games
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Hackathons" className="hover:text-[#CFBFA0] transition-colors">
                  Hackathons
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Clubs" className="hover:text-[#CFBFA0] transition-colors">
                  Club Recruitment
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Workshops" className="hover:text-[#CFBFA0] transition-colors">
                  Workshops
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518] mb-3">
              Account
            </p>
            <ul className="space-y-2 text-sm text-[#CFBFA0/75]">
              <li>
                <Link to="/login" className="hover:text-[#CFBFA0] transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#CFBFA0] transition-colors">
                  Sign Up
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#CFBFA0] transition-colors">
                  Student Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#292929] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#CFBFA0/50]">
          <p>© {CURRENT_YEAR} LPU Hooks. Independent student community project.</p>
          <p>Not an official university portal.</p>
        </div>
      </div>
    </footer>
  );
}
