import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Trophy,
  Code2,
  Users,
  Lightbulb,
  HeartHandshake,
  Rocket,
  Calendar,
  Search,
  UserPlus,
  CheckCircle2,
  Layers,
  MapPin,
  ShieldCheck,
  MessageSquareHeart,
  PartyPopper,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import Button from '../components/Button';
import ActivityCard from '../components/ActivityCard';
import ActivityCardSkeleton from '../components/ActivityCardSkeleton';
import EmptyState from '../components/EmptyState';
import { postService } from '../services/api';

const CATEGORY_CARDS = [
  {
    title: 'Sports & Games',
    category: 'Sports',
    desc: 'Badminton, football, basketball & hostel matches',
    icon: Trophy,
  },
  {
    title: 'Hackathons',
    category: 'Hackathons',
    desc: 'Find React, ML & UI/UX teammates for competitions',
    icon: Code2,
  },
  {
    title: 'Club Recruitment',
    category: 'Clubs',
    desc: 'Campus club recruitments, auditions & orientations',
    icon: Users,
  },
  {
    title: 'Project Teams',
    category: 'Project Teams',
    desc: 'Build capstone projects & student startups together',
    icon: Rocket,
  },
  {
    title: 'Workshops',
    category: 'Workshops',
    desc: 'Hands-on tech, design & career skill sessions',
    icon: Lightbulb,
  },
  {
    title: 'Volunteering',
    category: 'Volunteering',
    desc: 'Blood drives, NSS campaigns & social impact',
    icon: HeartHandshake,
  },
  {
    title: 'Campus Events',
    category: 'Events',
    desc: 'Fests, cultural nights, talks & celebrations',
    icon: Calendar,
  },
  {
    title: 'Social Activities',
    category: 'Other',
    desc: 'Study groups, jam sessions & weekend meetups',
    icon: PartyPopper,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Discover',
    description:
      'Find activities based on your interests, hostel, and campus location.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Connect',
    description:
      'Find students with similar interests and connect with potential teammates.',
    icon: UserPlus,
  },
  {
    step: '03',
    title: 'Participate',
    description:
      'Join matches, workshops, hackathons, clubs, and volunteering opportunities.',
    icon: CheckCircle2,
  },
];

const BENEFITS = [
  {
    title: 'All campus opportunities in one place',
    desc: 'Stop scrolling through dozens of WhatsApp groups and scattered posters.',
    icon: Layers,
  },
  {
    title: 'Easy activity discovery',
    desc: 'Search and filter by category, academic block, or hostel in seconds.',
    icon: Search,
  },
  {
    title: 'Find teammates for projects and hackathons',
    desc: 'Match with developers, designers, and presenters ready to build.',
    icon: Code2,
  },
  {
    title: 'Connect with students across hostels',
    desc: 'Meet peers beyond your classroom through shared sports and hobbies.',
    icon: MapPin,
  },
  {
    title: 'Organize your own campus activities',
    desc: 'Post an event with participant limits and deadlines in under a minute.',
    icon: ShieldCheck,
  },
  {
    title: 'Participate in volunteering and social initiatives',
    desc: 'Support blood donation drives, NSS campaigns, and community causes.',
    icon: MessageSquareHeart,
  },
];

const SPOTLIGHT_SCENARIOS = [
  {
    tag: 'Illustrative Example • Sports',
    question: 'Find badminton players',
    detail:
      'Post your hostel court timing, set the player limit, and let nearby students claim the open spots.',
    icon: Trophy,
  },
  {
    tag: 'Illustrative Example • Tech',
    question: 'Build a hackathon team',
    detail:
      'Describe your project idea and required roles so React and ML builders from Block 34 can join your squad.',
    icon: Code2,
  },
  {
    tag: 'Illustrative Example • Impact',
    question: 'Organize volunteering',
    detail:
      'Reach students across hostels with clear auditorium timings, registration deadlines, and live slot counts.',
    icon: HeartHandshake,
  },
  {
    tag: 'Illustrative Example • Clubs',
    question: 'Recruit club members',
    detail:
      'Publish orientation schedules and track student sign-ups without juggling spreadsheets or forms.',
    icon: Users,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingLanding, setLoadingLanding] = useState(true);

  useEffect(() => {
    let active = true;
    const loadLandingData = async () => {
      try {
        const { data } = await postService.getPublicLanding();
        if (active) {
          setFeaturedPosts(data.featuredPosts || []);
          setStats(data.stats || null);
        }
      } catch {
        if (active) {
          setFeaturedPosts([]);
          setStats(null);
        }
      } finally {
        if (active) setLoadingLanding(false);
      }
    };

    loadLandingData();
    return () => {
      active = false;
    };
  }, []);

  const statItems = [
    {
      label: 'Activities Posted',
      value: stats ? stats.postsCount : '—',
      sub: stats ? 'Live in database' : 'Connect backend',
    },
    {
      label: 'Students Connected',
      value: stats ? stats.studentsCount : '—',
      sub: stats ? 'Registered accounts' : 'Connect backend',
    },
    {
      label: 'Campus Categories',
      value: stats ? stats.categoriesCount : 8,
      sub: 'Sports to Volunteering',
    },
    {
      label: 'Opportunities Discovered',
      value: stats ? stats.opportunitiesCount : '—',
      sub: stats ? 'Posts & registrations' : 'Connect backend',
    },
  ];

  return (
    <MainLayout>
      {/* 1. Hero Section */}
      <section className="bg-[#F8F6F0] border-b border-[#E5E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 text-center lg:text-left">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#71816C] mb-4">
                LPU STUDENT COMMUNITY
              </p>

              <h1 className="font-display text-3xl sm:text-[2.75rem] lg:text-[3.1rem] font-semibold text-[#303331] leading-[1.2]">
                Your Campus. Your People. Your Moments.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#424743] leading-[1.7] max-w-xl mx-auto lg:mx-0">
                Discover campus activities, find teammates, join communities, and never miss
                an opportunity happening around LPU.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link to="/explore" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Compass className="w-4 h-4" />
                    Explore Activities
                  </Button>
                </Link>
                <Link to="/register" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Join LPU Hooks
                    <ArrowRight className="w-4 h-4 text-[#71816C]" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Clean Photography Collage with Subtle Motion */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="group bg-white rounded-2xl border border-[#E5E2DA] overflow-hidden shadow-[0_2px_10px_rgba(48,51,49,0.04)] hover:shadow-[0_10px_24px_rgba(48,51,49,0.07)] transition-all duration-300">
                  <div className="overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80"
                      alt="Badminton court activity"
                      className="w-full h-44 sm:h-48 object-cover animate-subtle-zoom group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#71816C]">
                      Sports
                    </p>
                    <p className="font-display text-sm font-semibold text-[#303331] mt-0.5">
                      Hostel Badminton Matches
                    </p>
                  </div>
                </div>

                <div className="group bg-white rounded-2xl border border-[#E5E2DA] overflow-hidden shadow-[0_2px_10px_rgba(48,51,49,0.04)] hover:shadow-[0_10px_24px_rgba(48,51,49,0.07)] transition-all duration-300">
                  <div className="overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80"
                      alt="Hackathon collaboration"
                      className="w-full h-44 sm:h-48 object-cover animate-subtle-zoom-delayed group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#C47B55]">
                      Hackathons
                    </p>
                    <p className="font-display text-sm font-semibold text-[#303331] mt-0.5">
                      Block 34 Project Squads
                    </p>
                  </div>
                </div>

                <div className="group col-span-2 bg-white rounded-2xl border border-[#E5E2DA] overflow-hidden shadow-[0_2px_10px_rgba(48,51,49,0.04)] hover:shadow-[0_10px_24px_rgba(48,51,49,0.07)] transition-all duration-300 sm:flex">
                  <div className="overflow-hidden sm:w-56 shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
                      alt="Campus student community"
                      className="w-full h-36 sm:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex flex-col justify-center">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#71816C]">
                      Campus Life
                    </p>
                    <p className="font-display text-base font-semibold text-[#303331] mt-1">
                      Workshops, Club Drives &amp; Volunteering
                    </p>
                    <p className="text-xs text-[#777D77] mt-1.5 leading-relaxed">
                      Organized by students across academic blocks and hostels.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Community Statistics */}
      <section className="bg-[#E9E1D2]/60 border-b border-[#E5E2DA] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-[#E5E2DA] p-5 text-center shadow-[0_1px_2px_rgba(48,51,49,0.03)]"
              >
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#303331]">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-[#424743] mt-1">
                  {item.label}
                </p>
                <p className="text-xs text-[#777D77] mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Category Section */}
      <section className="bg-[#F5F4EF] border-b border-[#E5E2DA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71816C]">
              Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1.5">
              Explore Campus Categories
            </h2>
            <p className="text-sm sm:text-base text-[#777D77] mt-2">
              Whether you want to break a sweat after classes or ship a hackathon project, find your crowd.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.title}
                  to={`/explore?category=${encodeURIComponent(cat.category)}`}
                  className="group p-5 rounded-2xl border border-[#E5E2DA] bg-white hover:border-[#71816C] hover:shadow-[0_6px_20px_rgba(48,51,49,0.05)] transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F5F4EF] border border-[#E5E2DA] text-[#71816C] group-hover:bg-[#71816C] group-hover:text-white transition-colors flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#303331]">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-[#777D77] mt-1 leading-relaxed">
                    {cat.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Activities (Live from MongoDB) */}
      <section className="bg-white border-b border-[#E5E2DA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#71816C]">
                Live Feed
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1.5">
                Featured Campus Activities
              </h2>
              <p className="text-sm sm:text-base text-[#777D77] mt-1">
                Recent open activities posted by students on LPU Hooks.
              </p>
            </div>
            <Link to="/explore">
              <Button variant="secondary" size="sm">
                View all activities
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {loadingLanding ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
            </div>
          ) : featuredPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPosts.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No activities yet"
              description="Be the first to create something happening on campus."
              actionLabel="Create Activity"
              onAction={() => navigate('/create')}
            />
          )}
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="bg-[#F8F6F0] border-b border-[#E5E2DA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71816C]">
              How It Works
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1.5">
              Three steps to get involved
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-[#E5E2DA] p-7 shadow-[0_1px_3px_rgba(48,51,49,0.03)]"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-semibold tracking-wider text-[#71816C] bg-[#EEF1EC] px-3 py-1 rounded-md">
                      Step {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#F5F4EF] border border-[#E5E2DA] text-[#303331] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-[#303331]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#777D77] mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Why LPU Hooks */}
      <section className="bg-white border-b border-[#E5E2DA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71816C]">
              Why LPU Hooks
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1.5">
              Built for real campus life
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="bg-[#F8F6F0] rounded-2xl border border-[#E5E2DA] p-6"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E2DA] text-[#71816C] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#303331]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-[#777D77] mt-1.5 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Community Spotlight */}
      <section className="bg-[#F5F4EF] border-b border-[#E5E2DA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C47B55]">
              Illustrative Use Cases
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#303331] mt-1.5">
              Community Spotlight
            </h2>
            <p className="text-sm sm:text-base text-[#777D77] mt-2">
              Example ways LPU students coordinate everyday campus activities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SPOTLIGHT_SCENARIOS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.question}
                  className="p-6 rounded-2xl border border-[#E5E2DA] bg-white flex items-start gap-4 shadow-[0_1px_3px_rgba(48,51,49,0.03)]"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F5F4EF] border border-[#E5E2DA] text-[#71816C] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C47B55]">
                      {item.tag}
                    </span>
                    <h3 className="text-base font-semibold text-[#303331] mt-0.5">
                      {item.question}
                    </h3>
                    <p className="text-sm text-[#777D77] mt-1.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="bg-[#F5F4EF] py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#303331] text-[#F8F6F0] rounded-2xl p-8 sm:p-14 text-center shadow-[0_12px_32px_rgba(48,51,49,0.12)]">
            <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
              Your next campus experience starts here.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#E9E1D2] max-w-xl mx-auto">
              Join the LPU Hooks community and discover what is happening around you.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="sage" size="lg" className="w-full sm:w-auto">
                  Create Your Account
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/explore" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore Activities
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
