export const CATEGORIES = [
  { id: 'all', label: 'All Activities' },
  { id: 'Sports', label: 'Sports' },
  { id: 'Hackathons', label: 'Hackathons' },
  { id: 'Clubs', label: 'Clubs' },
  { id: 'Workshops', label: 'Workshops' },
  { id: 'Volunteering', label: 'Volunteering' },
  { id: 'Project Teams', label: 'Project Teams' },
  { id: 'Events', label: 'Events' },
  { id: 'Other', label: 'Other' },
];

export const LOCATIONS = [
  'All Locations',
  'Boys Hostel 5',
  'Boys Hostel 3',
  'Girls Hostel 2',
  'Block 34',
  'Academic Block',
  'University Auditorium',
  'Campus Ground',
  'Uni Mall',
];

export const MOCK_USER = {
  id: 'stu-101',
  name: 'Aarav Sharma',
  email: 'aarav.12204567@lpu.in',
  regNo: '12204567',
  course: 'B.Tech Computer Science & Engineering (3rd Year)',
  hostel: 'Boys Hostel 5',
  bio: 'Full-stack builder, weekend badminton player, and active member of the campus tech community. Always down for hackathons or evening court sessions.',
  interests: ['Badminton', 'React & Node.js', 'Hackathons', 'UI/UX Design', 'Open Source'],
  avatar:
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
};

export const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    title: 'Evening Badminton Doubles Match',
    description:
      'Looking for 2 intermediate-level badminton players for a friendly doubles session at the Boys Hostel 5 outdoor court. Shuttlecocks (Yonex Mavis 350) are already arranged—just bring your racket and court shoes!',
    category: 'Sports',
    location: 'Boys Hostel 5',
    date: '2026-12-02',
    time: '06:00 PM',
    deadline: '2026-12-02',
    requiredParticipants: 4,
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-101',
      name: 'Aarav Sharma',
      course: 'B.Tech CSE',
      hostel: 'Boys Hostel 5',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-101',
        name: 'Aarav Sharma',
        course: 'B.Tech CSE',
        avatar:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-102',
        name: 'Rohan Verma',
        course: 'B.Tech ECE',
        avatar:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: true,
    featured: true,
    createdAt: '2026-11-29T14:00:00Z',
  },
  {
    id: 'act-2',
    title: 'Smart India Hackathon Team — React & ML Devs',
    description:
      'Forming a 4-member squad for the upcoming intra-university hackathon qualifier at Block 34. We already have a backend/cloud lead and a UI/UX designer. Looking for 1 React developer and 1 Python/ML developer who can prototype fast.',
    category: 'Hackathons',
    location: 'Block 34',
    date: '2026-12-06',
    time: '10:00 AM',
    deadline: '2026-12-04',
    requiredParticipants: 4,
    image:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-103',
      name: 'Ananya Iyer',
      course: 'B.Tech CSE (AI & ML)',
      hostel: 'Girls Hostel 2',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-103',
        name: 'Ananya Iyer',
        course: 'B.Tech CSE (AI & ML)',
        avatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-104',
        name: 'Kabir Mehta',
        course: 'BCA',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: true,
    featured: true,
    createdAt: '2026-11-28T10:30:00Z',
  },
  {
    id: 'act-3',
    title: 'Annual Campus Blood Donation Drive',
    description:
      'Join the NSS & Student Welfare Wing for our winter Blood Donation Camp at the University Auditorium. Refreshments, donor certificates, and duty leaves will be provided to all registered donors and student volunteers.',
    category: 'Volunteering',
    location: 'University Auditorium',
    date: '2026-12-08',
    time: '09:30 AM',
    deadline: '2026-12-07',
    requiredParticipants: 50,
    image:
      'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-105',
      name: 'NSS LPU Chapter',
      course: 'Student Organization',
      hostel: 'Block 14',
      avatar:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-105',
        name: 'Priya Nair',
        course: 'B.Pharm',
        avatar:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-101',
        name: 'Aarav Sharma',
        course: 'B.Tech CSE',
        avatar:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-106',
        name: 'Devansh Kulkarni',
        course: 'MBA',
        avatar:
          'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: false,
    featured: true,
    createdAt: '2026-11-27T08:15:00Z',
  },
  {
    id: 'act-4',
    title: 'Coding Club Winter Recruitment & Orientation',
    description:
      'Passionate about competitive programming, open source, or full-stack engineering? The LPU Coding Club is recruiting 1st and 2nd-year students across Web, App, DSA, and Design verticals. Bring your laptop for a short interactive round.',
    category: 'Clubs',
    location: 'Block 34',
    date: '2026-12-05',
    time: '04:30 PM',
    deadline: '2026-12-04',
    requiredParticipants: 30,
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-107',
      name: 'Siddharth Rao',
      course: 'B.Tech CSE (4th Year)',
      hostel: 'Boys Hostel 3',
      avatar:
        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-107',
        name: 'Siddharth Rao',
        course: 'B.Tech CSE',
        avatar:
          'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-108',
        name: 'Mehak Gupta',
        course: 'B.Tech IT',
        avatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: true,
    featured: false,
    createdAt: '2026-11-26T16:45:00Z',
  },
  {
    id: 'act-5',
    title: '7-a-Side Sunset Football Match',
    description:
      'Friendly 7-a-side turf/ground football match at the main Campus Ground. We have 10 players confirmed and need 4 more (including 1 goalkeeper). All hostels welcome—teams will be balanced on the spot.',
    category: 'Sports',
    location: 'Campus Ground',
    date: '2026-12-03',
    time: '05:15 PM',
    deadline: '2026-12-03',
    requiredParticipants: 14,
    image:
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-109',
      name: 'Vikramjit Singh',
      course: 'BBA',
      hostel: 'Boys Hostel 5',
      avatar:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-109',
        name: 'Vikramjit Singh',
        course: 'BBA',
        avatar:
          'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-110',
        name: 'Arjun Nair',
        course: 'B.Tech Mechanical',
        avatar:
          'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: false,
    featured: false,
    createdAt: '2026-11-26T12:00:00Z',
  },
  {
    id: 'act-6',
    title: 'Hands-on React & Tailwind Web Dev Workshop',
    description:
      'Build and deploy your first responsive portfolio and campus utility app in 3 hours. Ideal for beginners who know basic HTML/CSS/JS. Free starter templates and mentorship from senior student developers.',
    category: 'Workshops',
    location: 'Academic Block',
    date: '2026-12-07',
    time: '02:00 PM',
    deadline: '2026-12-06',
    requiredParticipants: 40,
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
    creator: {
      id: 'stu-111',
      name: 'Neha Bansal',
      course: 'B.Tech CSE',
      hostel: 'Girls Hostel 2',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    participants: [
      {
        id: 'stu-111',
        name: 'Neha Bansal',
        course: 'B.Tech CSE',
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      },
      {
        id: 'stu-101',
        name: 'Aarav Sharma',
        course: 'B.Tech CSE',
        avatar:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      },
    ],
    trending: true,
    featured: false,
    createdAt: '2026-11-25T09:00:00Z',
  },
];
