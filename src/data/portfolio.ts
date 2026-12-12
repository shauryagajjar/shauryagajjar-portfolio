export interface ProjectItem {
  id: 'trovio' | 'aura' | 'financial-buddy' | 'lumen';
  shotIndex: number;
  name: string;
  fullName?: string;
  shortWhat: string;
  tagline?: string;
  context?: string;
  description: string;
  highlightsLabel: string;
  highlights: string[];
  technologies: string[];
  url?: string;
  displayUrl?: string;
  windowTitle: string;
}

export interface ContactLinkItem {
  id: string;
  label: string;
  href: string;
  isPlaceholder?: boolean;
  placeholderHint?: string;
}

export const IDENTITY = {
  name: 'Shaurya Gajjar',
  role: 'Student · Independent Builder',
  location: 'Ahmedabad, Gujarat, India',
  shortLocation: 'Ahmedabad, India',
  headline: 'Curiosity turned into things that work.',
  introLine1:
    "I'm Shaurya, a student and independent builder interested in software, artificial intelligence and engineering.",
  introLine2:
    'I enjoy turning ideas into functional products, experimenting with technology and exploring how software can interact with the physical world.',
  about:
    "I'm based in Ahmedabad, India. I enjoy learning through experimentation, building independent products and exploring how technology can solve problems beyond the screen.",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'trovio',
    shotIndex: 0,
    name: 'Trovio',
    shortWhat: 'your internet finds a home',
    tagline: 'Your internet finds a home.',
    description:
      "Trovio is an AI-powered personal link-saving and organization application designed to help users save, organize and rediscover useful content from across the internet.",
    highlightsLabel: 'Main features',
    highlights: [
      "Save links and videos through Android's share functionality.",
      'Automatically extract titles, descriptions and thumbnails.',
      'AI-powered categorization and summarization.',
      'Folder-based content organization.',
      'Natural-language search to rediscover saved content.',
    ],
    technologies: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Gemini API'],
    url: 'https://gettrovio.vercel.app/',
    displayUrl: 'gettrovio.vercel.app',
    windowTitle: 'gettrovio.vercel.app',
  },
  {
    id: 'aura',
    shotIndex: 1,
    name: 'AURA',
    fullName: 'Autonomous Urban Robotics Assistant',
    shortWhat: 'autonomous urban robotics assistant',
    context: 'Robotics competition journey — Robofest Gujarat',
    description:
      'AURA is an autonomous robotics system designed to perceive its surroundings, make navigation decisions and respond to changing environments.',
    highlightsLabel: 'Main engineering elements',
    highlights: [
      'Camera-based lane detection and tracking.',
      'Traffic signal recognition.',
      'Obstacle detection and avoidance.',
      'Sensor-assisted navigation and autonomous decision-making.',
      'Raspberry Pi 5 as the main perception and intelligence controller.',
      'ESP32 for real-time motor control.',
    ],
    technologies: ['Python', 'OpenCV', 'Raspberry Pi 5', 'ESP32', 'Picamera2', 'NumPy', 'Sensors'],
    windowTitle: 'AURA — Robofest Gujarat',
  },
  {
    id: 'financial-buddy',
    shotIndex: 2,
    name: 'Financial Buddy',
    shortWhat: 'student financial literacy platform',
    description:
      'A student-focused financial literacy platform exploring how technology can make budgeting, money management and financial concepts easier to understand.',
    highlightsLabel: 'Focus',
    highlights: [
      'Student-focused financial education.',
      'Budgeting and money management.',
      'Accessible financial learning.',
    ],
    technologies: ['Web Platform', 'Financial Education'],
    url: 'https://financialbuddy.pages.dev/',
    displayUrl: 'financialbuddy.pages.dev',
    windowTitle: 'financialbuddy.pages.dev',
  },
  {
    id: 'lumen',
    shotIndex: 3,
    name: 'Lumen',
    shortWhat: 'youtube, without shorts',
    tagline: 'YouTube, without Shorts.',
    description:
      'Lumen is an Android application that creates a distraction-free YouTube experience by filtering out Shorts while preserving the regular video-watching experience.',
    highlightsLabel: 'Main features',
    highlights: [
      'Filters Shorts across relevant YouTube browsing surfaces.',
      'Preserves regular video playback.',
      'Retains access to subscriptions, search and playlists.',
      'Custom dark interface with green terminal-inspired styling.',
      'Lightweight Android application built around a WebView.',
    ],
    technologies: ['Android', 'WebView', 'Application Development'],
    url: 'https://getlumenapp.vercel.app/',
    displayUrl: 'getlumenapp.vercel.app',
    windowTitle: 'getlumenapp.vercel.app',
  },
];

export interface MilestoneItem {
  id: 'industrial-design' | 'robofest-gujarat' | 'z2e-bootcamp' | 'techtop' | 'independent-products';
  index: string;
  title: string;
  subtitle: string;
  description: string;
  details?: Array<{ label: string; value: string }>;
  certificatePlaceholder?: {
    registrationNumber: string;
    designClass: string;
    imageUrl?: string;
    pdfUrl?: string;
  };
  relatedLinks?: Array<{ label: string; href: string; external?: boolean; projectId?: ProjectItem['id'] }>;
}

export const INDUSTRIAL_DESIGN = {
  category: 'Registered Industrial Design',
  title: 'AI Autonomous Driving Robot',
  registrationNumber: '490208-001',
  registrationDate: '7 February 2026',
  certificateIssued: '14 October 2026',
  designClass: '15-99',
};

export const MILESTONES: MilestoneItem[] = [
  {
    id: 'industrial-design',
    index: '01',
    title: 'AI Autonomous Driving Robot',
    subtitle: 'Registered Industrial Design · 490208-001',
    description:
      "Officially registered industrial design covering the robot's visual appearance (distinct from a granted invention or technology patent).",
    details: [
      { label: 'Design Class', value: '15-99' },
      { label: 'Registered', value: '7 February 2026' },
      { label: 'Certificate issued', value: '14 October 2026' },
    ],
    certificatePlaceholder: {
      registrationNumber: '490208-001',
      designClass: '15-99',
      imageUrl: '/assets/aistudio/490208-001-certificate.jpg',
      pdfUrl: '/assets/aistudio/490208-001_4a28933a.pdf',
    },
  },
  {
    id: 'robofest-gujarat',
    index: '02',
    title: 'Robofest Gujarat',
    subtitle: 'Robotics Competition',
    description:
      'Development of AURA and participation in a robotics competition journey focused on autonomous systems and engineering.',
    relatedLinks: [
      { label: 'View AURA in Projects', href: '#projects', projectId: 'aura' },
    ],
  },
  {
    id: 'z2e-bootcamp',
    index: '03',
    title: 'Z2E Entrepreneurship Bootcamp',
    subtitle: 'Malaysia',
    description:
      'Participation in an entrepreneurship-focused bootcamp exploring startup thinking and innovation.',
  },
  {
    id: 'techtop',
    index: '04',
    title: 'TechTop',
    subtitle: 'Kochi, India',
    description:
      'Technology-focused experience and exposure to innovation.',
  },
  {
    id: 'independent-products',
    index: '05',
    title: 'Independent Product Development',
    subtitle: 'Trovio & Lumen',
    description:
      'Developed and launched independent software products, taking ideas into functional applications.',
    relatedLinks: [
      { label: 'gettrovio.vercel.app', href: 'https://gettrovio.vercel.app/', external: true },
      { label: 'getlumenapp.vercel.app', href: 'https://getlumenapp.vercel.app/', external: true },
    ],
  },
];

export const CONTACT_LINKS: ContactLinkItem[] = [
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/shauryagajjar',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/shaurya-gajjar-/',
  },
  {
    id: 'email',
    label: 'Email',
    href: 'mailto:shauryaxgajjar@gmail.com',
  },
  {
    id: 'trovio-site',
    label: 'gettrovio',
    href: 'https://gettrovio.vercel.app/',
  },
  {
    id: 'financial-buddy-site',
    label: 'financialbuddy',
    href: 'https://financialbuddy.pages.dev/',
  },
  {
    id: 'lumen-site',
    label: 'getlumenapp',
    href: 'https://getlumenapp.vercel.app/',
  },
];
