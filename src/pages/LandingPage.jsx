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
  Radio,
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
  const [liveSections, setLiveSections] = useState(null);
  const [stats, setStats] = useState(null);
  const [loadingLanding, setLoadingLanding] = useState(true);

  useEffect(() => {
    let active = true;
    const loadLandingData = async () => {
      try {
        const [landingRes, liveRes] = await Promise.all([
          postService.getPublicLanding(),
          postService.getCampusLive().catch(() => null),
        ]);
        if (active) {
          setFeaturedPosts(landingRes.data.featuredPosts || []);
          setStats(landingRes.data.stats || null);
          setLiveSections(liveRes?.data?.sections || null);
        }
      } catch {
        if (active) {
          setFeaturedPosts([]);
          setStats(null);
          setLiveSections(null);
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
      {/* 1. Hero Section — Typography-led dark editorial */}
      <section className="bg-black border-b border-[#292929]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
            <div className="lg:col-span-8 text-left">
              {/* <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CFBFA0/75] mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FA3518] tracking-tighter" />
                LPU STUDENT COMMUNITY
              </p> */}

             <h1 className="font-display text-4xl sm:text-6xl lg:text-[5.5rem] font-bold text-[#CFBFA0] leading-[1.06] tracking-loose">
  An Anthology of
  <br />
  Campus Life,
  <br />
  <span className="text-[#FA3518]">Curated by You.</span>
</h1>

              <p className="mt-6 text-base sm:text-lg text-[#CFBFA0/75] leading-relaxed max-w-xl">
                Discover campus activities, find teammates, join communities, and never miss
                an opportunity happening around LPU.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link to="/explore" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Compass className="w-4 h-4" />
                    Explore Activities
                  </Button>
                </Link>
                <Link to="/register" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Join LPU Hooks
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Compact Live Campus Indicator */}
            <div className="lg:col-span-4">
              <Link
                to="/campus-live"
                className="block bg-[#111111] border border-[#292929] hover:border-[#FA3518]/60 rounded-xl p-6 transition-colors duration-150"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#CFBFA0/75]">
                    <Radio className="w-3.5 h-3.5 text-[#FA3518]" />
                    Campus Live
                  </span>
                  <span className="text-xs font-medium text-[#CFBFA0/50]">IST Feed</span>
                </div>
                <p className="font-display text-5xl font-bold text-[#FA3518]">
                  {stats ? stats.postsCount : '—'}
                </p>
                <p className="text-sm font-medium text-[#CFBFA0] mt-2">
                  Active &amp; recent campus opportunities
                </p>
                <p className="text-xs text-[#CFBFA0/75] mt-1 flex items-center gap-1.5">
                  Open live pulse
                  <ArrowRight className="w-3.5 h-3.5 text-[#FA3518]" />
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Community Statistics */}
      <section className="bg-[#0A0A0A] border-b border-[#292929] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="bg-[#111111] rounded-xl border border-[#292929] p-5"
              >
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#FA3518]">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-[#CFBFA0] mt-1.5">
                  {item.label}
                </p>
                <p className="text-xs text-[#CFBFA0/50] mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Category Section */}
      <section className="bg-black border-b border-[#292929] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
              Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1.5">
              Explore Campus Categories
            </h2>
            <p className="text-sm sm:text-base text-[#CFBFA0/75] mt-2">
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
                  className="group p-5 rounded-xl border border-[#292929] bg-[#111111] hover:border-[#FA3518]/60 transition-colors duration-150"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] group-hover:bg-[#FA3518] group-hover:text-black transition-colors duration-150 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#CFBFA0]">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-[#CFBFA0/75] mt-1 leading-relaxed">
                    {cat.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Activities (Live from MongoDB) */}
      <section className="bg-[#0A0A0A] border-b border-[#292929] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
                Live Feed
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1.5">
                Featured Campus Activities
              </h2>
              <p className="text-sm sm:text-base text-[#CFBFA0/75] mt-1">
                Recent open activities posted by students on LPU Hooks.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link to="/campus-live">
                <Button variant="secondary" size="sm">
                  <Radio className="w-3.5 h-3.5 text-[#FA3518]" />
                  Campus Live
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="secondary" size="sm">
                  View all activities
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          {liveSections && (
            <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/campus-live"
                className="p-4 rounded-xl bg-[#111111] border border-[#292929] hover:border-[#FA3518]/60 transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#CFBFA0/75]">Happening Today</p>
                  <p className="font-display text-xl font-semibold text-[#FA3518]">
                    {liveSections.happeningToday?.length || 0}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#CFBFA0/75]" />
              </Link>
              <Link
                to="/campus-live"
                className="p-4 rounded-xl bg-[#111111] border border-[#292929] hover:border-[#FA3518]/60 transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#CFBFA0/75]">This Week</p>
                  <p className="font-display text-xl font-semibold text-[#CFBFA0]">
                    {liveSections.happeningThisWeek?.length || 0}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#CFBFA0/75]" />
              </Link>
              <Link
                to="/campus-live"
                className="p-4 rounded-xl bg-[#111111] border border-[#292929] hover:border-[#FA3518]/60 transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#CFBFA0/75]">Closing Soon</p>
                  <p className="font-display text-xl font-semibold text-[#CFBFA0]">
                    {liveSections.closingSoon?.length || 0}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#CFBFA0/75]" />
              </Link>
            </div>
          )}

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
      <section className="bg-black border-b border-[#292929] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
              How It Works
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1.5">
              Three steps to get involved
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#111111] rounded-xl border border-[#292929] p-7"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-semibold tracking-wider text-[#FA3518] bg-[#FA3518]/10 border border-[#FA3518]/30 px-3 py-1 rounded-md">
                      Step {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-[#181818] border border-[#292929] text-[#CFBFA0] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-[#CFBFA0]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#CFBFA0/75] mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Why LPU Hooks */}
      <section className="bg-[#0A0A0A] border-b border-[#292929] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
              Why LPU Hooks
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1.5">
              Built for real campus life
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="bg-[#111111] rounded-xl border border-[#292929] p-6"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#CFBFA0]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-[#CFBFA0/75] mt-1.5 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Community Spotlight */}
      <section className="bg-black border-b border-[#292929] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FA3518]">
              Illustrative Use Cases
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#CFBFA0] mt-1.5">
              Community Spotlight
            </h2>
            <p className="text-sm sm:text-base text-[#CFBFA0/75] mt-2">
              Example ways LPU students coordinate everyday campus activities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SPOTLIGHT_SCENARIOS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.question}
                  className="p-6 rounded-xl border border-[#292929] bg-[#111111] flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FA3518]">
                      {item.tag}
                    </span>
                    <h3 className="text-base font-semibold text-[#CFBFA0] mt-0.5">
                      {item.question}
                    </h3>
                    <p className="text-sm text-[#CFBFA0/75] mt-1.5 leading-relaxed">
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
      <section className="bg-[#0A0A0A] py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#111111] border border-[#292929] text-[#CFBFA0] rounded-xl p-8 sm:p-14 text-center">
            <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
              Your next campus experience starts here.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#CFBFA0/75] max-w-xl mx-auto">
              Join the LPU Hooks community and discover what is happening around you.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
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
