/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, UserRole, Startup, StartupVideo, PitchDeck, StartupStatus, PitchDeckStatus, Message, InvestorInterest, InterestStatus, Notification, AdminLog } from './types.ts';

// Preseeded Users
export const mockUsers: User[] = [
  {
    id: 'user_admin',
    email: 'admin@venturepitch.co',
    role: UserRole.ADMIN,
    fullName: 'Sophia Reynolds',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    bio: 'Lead Platform Administrator and Venture Coordinator.',
    isVerified: true,
    createdAt: '2026-01-10T10:00:00Z',
  },
  {
    id: 'user_founder_1',
    email: 'elena@lekkersolar.co.za',
    role: UserRole.ENTREPRENEUR,
    fullName: 'Elena Naidoo',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
    bio: 'Electrical engineer and solar innovator. Dedicated to helping South African families and shops keep their lights on.',
    isVerified: true,
    createdAt: '2026-02-15T09:30:00Z',
  },
  {
    id: 'user_founder_2',
    email: 'sipho@kasiexpress.co.za',
    role: UserRole.ENTREPRENEUR,
    fullName: 'Sipho Khumalo',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    bio: 'Tech enthusiast and logistics builder. Passionate about unlocking economic opportunities for township youth.',
    isVerified: true,
    createdAt: '2026-02-20T14:15:00Z',
  },
  {
    id: 'user_founder_3',
    email: 'amir@rooibosgold.co.za',
    role: UserRole.ENTREPRENEUR,
    fullName: 'Amir Patel',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    bio: 'Ex-corporate tea taster and micro-agrochemical processor. Making local herbal teas global sensations.',
    isVerified: true,
    createdAt: '2026-03-01T11:45:00Z',
  },
  {
    id: 'user_founder_4',
    email: 'sarah@khanyacover.co.za',
    role: UserRole.ENTREPRENEUR,
    fullName: 'Sarah Mpofu',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    bio: 'Community micro-finance advocate. Spent 10 years designing customized micro-savings cover models for home operators.',
    isVerified: true,
    createdAt: '2026-03-12T08:20:00Z',
  },
  {
    id: 'user_investor_1',
    email: 'marcus@sterlingcap.com',
    role: UserRole.INVESTOR,
    fullName: 'Marcus Sterling',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    bio: 'Managing Partner at Sterling Capital Partners. Focuses on local high-yield consumer services, clean tech, and scalable retail.',
    isVerified: true,
    createdAt: '2026-01-20T16:00:00Z',
  },
  {
    id: 'user_investor_2',
    email: 'liam@apexventures.io',
    role: UserRole.INVESTOR,
    fullName: 'Liam Chen',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
    bio: 'General Partner at Apex Ventures. Active angel investor facilitating retail micro-leases and logistics networks inside SA.',
    isVerified: true,
    createdAt: '2026-02-05T12:00:00Z',
  },
  {
    id: 'user_investor_3',
    email: 'yusuf.rawat@insightguard.co.za',
    role: UserRole.INVESTOR,
    fullName: 'Yusuf Rawat',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    bio: 'Strategic investor with a focus on defense, secure SaaS, AI, and cybersecurity startups looking to scale globally.',
    isVerified: true,
    createdAt: '2026-05-29T13:30:00Z',
  }
];

// Preseeded Startups
export const mockStartups: Startup[] = [
  {
    id: 'startup_1',
    founderId: 'user_founder_1',
    companyName: 'Lekker Solar',
    logoUrl: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=100&h=100&q=80',
    industry: 'Clean Energy',
    description: 'Affordable rent-to-own solar systems and inverter battery backup setups designed for small businesses and families seeking dependable power.',
    website: 'https://lekkersolar.co.za',
    location: 'Randburg, Johannesburg',
    teamMembers: ['Elena Naidoo (Founder & Solar Engineer)', 'Thabo Molefe (Head of Installations)'],
    fundingGoal: 1500000,
    equityOffered: 15.0,
    currentTraction: 'R120,000 monthly rental income. Installed over 45 residential setups and 10 local spaza shops.',
    revenueStage: 'Early Revenue',
    status: StartupStatus.APPROVED,
    createdAt: '2026-02-16T10:00:00Z',
    views: 342,
    saves: 48,
    featured: true,
  },
  {
    id: 'startup_2',
    founderId: 'user_founder_2',
    companyName: 'KasiExpress Deliveries',
    logoUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=100&h=100&q=80',
    industry: 'Logistics',
    description: 'On-demand scooter delivery service tailor-made for local township merchants, bringing fresh meals, gas, and groceries to households affordably.',
    website: 'https://kasiexpress.co.za',
    location: 'Soweto, Johannesburg',
    teamMembers: ['Sipho Khumalo (Founder & App Developer)', 'Zanele Dlamini (Operations Lead)'],
    fundingGoal: 2000000,
    equityOffered: 10.0,
    currentTraction: 'Completed 18,000+ township deliveries in Soweto last year. R85,000 monthly net commission.',
    revenueStage: 'Growth Stage',
    status: StartupStatus.APPROVED,
    createdAt: '2026-02-21T11:00:00Z',
    views: 521,
    saves: 82,
    featured: true,
  },
  {
    id: 'startup_3',
    founderId: 'user_founder_3',
    companyName: 'Rooibos Gold Teas',
    logoUrl: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=100&h=100&q=80',
    industry: 'Agri-Processing',
    description: 'Premium organic rooibos tea blends enriched with local botanicals packaged sustainably for local supermarkets and boutique European exporters.',
    website: 'https://rooibosgold.co.za',
    location: 'Clanwilliam, Western Cape',
    teamMembers: ['Amir Patel (Managing Co-Founder)', 'Liezel de Wet (Lead Herbalist)'],
    fundingGoal: 750000,
    equityOffered: 12.0,
    currentTraction: 'R45,000 monthly sales. Listed in 35 local gourmet shops and signed export letter-of-intent with a German distributor.',
    revenueStage: 'Early Revenue',
    status: StartupStatus.APPROVED,
    createdAt: '2026-03-02T12:00:00Z',
    views: 189,
    saves: 24,
    featured: false,
  },
  {
    id: 'startup_4',
    founderId: 'user_founder_4',
    companyName: 'Khanya Cover',
    logoUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=100&h=100&q=80',
    industry: 'Fintech',
    description: 'A micro-insurance and savings wallet specifically designed for domestic workers and home daycare operators, helping them build credit safely.',
    website: 'https://khanyacover.co.za',
    location: 'Durban, KwaZulu-Natal',
    teamMembers: ['Sarah Mpofu (Founder & Microtech Expert)', 'Devon Vance (Lead Advisor)'],
    fundingGoal: 1200000,
    equityOffered: 8.0,
    currentTraction: '3,200 active monthly premium policy holders. R60,000 MRR with negligible churn rate.',
    revenueStage: 'Seed Stage',
    status: StartupStatus.APPROVED,
    createdAt: '2026-03-13T09:00:00Z',
    views: 298,
    saves: 56,
    featured: false,
  }
];

// Preseeded Pitch Videos (Using clean, beautiful public clips from Mixkit loops)
export const mockVideos: StartupVideo[] = [
  {
    id: 'video_1',
    startupId: 'startup_1',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-solar-panels-in-a-field-on-a-sunny-day-34303-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=640&q=80',
    duration: 180,
    views: 342,
    status: StartupStatus.APPROVED,
    title: 'Lekker Solar - Powering Homes Alike',
    createdAt: '2026-02-16T10:15:00Z',
  },
  {
    id: 'video_2',
    startupId: 'startup_2',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-his-computer-39825-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=640&q=80',
    duration: 165,
    views: 521,
    status: StartupStatus.APPROVED,
    title: 'KasiExpress - Soweto Delivery Hub',
    createdAt: '2026-02-21T11:20:00Z',
  },
  {
    id: 'video_3',
    startupId: 'startup_3',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-businesswoman-working-with-data-on-tablet-working-32525-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=640&q=80',
    duration: 172,
    views: 189,
    status: StartupStatus.APPROVED,
    title: 'Rooibos Gold - Cape Blend Journey',
    createdAt: '2026-03-02T12:10:00Z',
  },
  {
    id: 'video_4',
    startupId: 'startup_4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-medical-researcher-looking-through-a-microscope-41551-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=640&q=80',
    duration: 154,
    views: 298,
    status: StartupStatus.APPROVED,
    title: 'Khanya Cover - Microfinance Protection',
    createdAt: '2026-03-13T09:30:00Z',
  }
];

// Preseeded Mock Premium Pitch Decks Content (Fully interactive custom data model for slider simulation)
export const mockPitchDecks: PitchDeck[] = [
  {
    id: 'deck_1',
    startupId: 'startup_1',
    deckUrl: '#deck_1',
    deckName: 'LekkerSolar_PitchDeck_2026.pdf',
    status: PitchDeckStatus.APPROVED,
    createdAt: '2026-02-16T10:10:00Z',
  },
  {
    id: 'deck_2',
    startupId: 'startup_2',
    deckUrl: '#deck_2',
    deckName: 'KasiExpress_TownshipDelivery.pdf',
    status: PitchDeckStatus.APPROVED,
    createdAt: '2026-02-21T11:15:00Z',
  },
  {
    id: 'deck_3',
    startupId: 'startup_3',
    deckUrl: '#deck_3',
    deckName: 'RooibosGold_AgriTech_2026.pdf',
    status: PitchDeckStatus.APPROVED,
    createdAt: '2026-03-02T12:05:00Z',
  },
  {
    id: 'deck_4',
    startupId: 'startup_4',
    deckUrl: '#deck_4',
    deckName: 'KhanyaCover_Microtech_Pitch.pdf',
    status: PitchDeckStatus.APPROVED,
    createdAt: '2026-03-13T09:15:00Z',
  }
];

// Rich Slide presentations contents (so our app can display gorgeous "real" pitch decks instead of blank spaces!)
export const customSlides: {[deckId: string]: { title: string; points: string[]; charts?: { label: string; value: string }[] }[]} = {
  'deck_1': [
    { title: 'The Loadshedding & Cost Problem', points: ['Small South African businesses lose up to 10 hours of active trading weekly.', 'Standard solar backup set ups cost upwards of R120,000 in heavy upfront capital.', 'Manual diesel generator operations produce heavy noise, smell, and constant high fuel costs.'] },
    { title: 'The Lekker Solar Solution', points: ['Modular pre-configured rent-to-own solar battery backup units.', 'Zero large capital needed: Affordable subscriptions starting from R1,200/month.', 'Professional on-site setup completed within 48 hours.'] },
    { title: 'Our Core Financial Momentum', points: ['Currently active with over R120,000 monthly predictable recurring rental revenue.', '45 residential contracts and 10 local township retail setups installed successfully.', '98% on-time subscription collection rate built on automated debit orders.'], charts: [{ label: 'Gross Margin', value: '82%' }, { label: 'MoM Growth', value: '20%' }] },
    { title: 'Capital Ask & Use', points: ['Seeking R1.5M debt-and-equity seed capital to procure high-capacity local battery stocks.', 'Optimizing installation fleet routes in Gauteng.', 'Expanding marketing to Pretoria & Vereeniging.'] }
  ],
  'deck_2': [
    { title: 'The Township Logistics Gap', points: ['High-cost global deliveries exclude local informal merchants in Soweto & Alexandra.', 'Manual navigation is slow and rider routing algorithms do not understand township layout indicators.', 'High youth unemployment rate can be resolved with localized micro-work.'] },
    { title: 'The KasiExpress Wallet', points: ['A custom localized low-bandwidth delivery application.', 'Flat low-cost delivery fee structure (R20 flat rate inside a 5km radius).', 'Directly integrates with local home-based kitchens, fast-food outlets, and spaza shops.'] },
    { title: 'Township Milestones', points: ['Completed 18,000+ township grocery and meal deliveries in Soweto.', 'R85,000 average monthly net operator commission.', '50 active registered mobile scooter owners on-boarded and vetted on the system.'], charts: [{ label: 'Completion Rate', value: '97%' }, { label: 'Rider Payback', value: '3 Mths' }] },
    { title: 'Ask & Platform Expansion', points: ['Raising R2.0M working capital to scale the application software suite.', 'Introducing affordable clean electric scooter lease frameworks.', 'Launching brand operations inside Khayelitsha, Western Cape.'] }
  ],
  'deck_3': [
    { title: 'The Overlooked Cape Superfood', points: ['Global demand for premium Rooibos tea is climbing by 14% annually.', 'Mass-market commercial options pay minimal margins to organic local growers.', 'Urban consumers demand traceably certified, premium botanical tea options.'] },
    { title: 'Rooibos Gold Teas', points: ['Premium organic rooibos tisane tea leaves sourced directly from fair-trade cooperatives in Clanwilliam.', 'Infused with functional local botanical extracts (wild honeybush, buchu, and sage).', 'Sustainable, plastic-free biodegradable pyramid tea bags of premium quality.'] },
    { title: 'Retail Listing Traction', points: ['Currently listed in 35 premium local deli and supermarket storefronts.', 'Direct-to-consumer online store represents 40% of standard monthly sales.', 'Signed draft export agreement with a major Hamburg wellness trader.'], charts: [{ label: 'Gross Margin', value: '64%' }, { label: 'Repeat Buyers', value: '42%' }] },
    { title: 'The Processing Ask', points: ['Seeking R750k to procure a high-speed automated botanical blending and packaging station.', 'Expanding retail partnerships across national gourmet chains.', 'Securing international organic compliance certifications.'] }
  ],
  'deck_4': [
    { title: 'The Informal Micro-deficits', points: ['Over 1 million domestic helpers and day workers operate with absolutely zero emergency safety nets.', 'A single unforeseen healthcare event or funeral cost results in deep household debt.', 'Standard banks or financial services ignore low-income workers.'] },
    { title: 'Introducing Khanya Cover', points: ['Low-cost mobile savings and cover vault: weekly micro-premiums starting at only R15.', 'Provides essential emergency hospitalization cash, funeral cover, and grocery allowances.', 'Transparent, paperless instant mobile registration in 3 minutes.'] },
    { title: 'Community Trust Milestones', points: ['3,200 active monthly sub-policy holders registered on-platform.', 'Strategic working partnerships with 5 community stokvel networks.', 'Excellent retention metrics showing high user trust.'], charts: [{ label: 'Premium Churn', value: '1.8%' }, { label: 'Active Stokvels', value: '5 Councils' }] },
    { title: 'Micro-Fintech Capital Ask', points: ['Raising R1.2M seed capital to fulfill micro-license security deposits.', 'Integrating direct WhatsApp premium processing APIs.', 'Hiring local community brand ambassadors.'] }
  ]
};

// Preseeded Messages
export const mockMessages: Message[] = [
  {
    id: 'msg_1',
    senderId: 'user_investor_1',
    receiverId: 'user_founder_1',
    startupId: 'startup_1',
    text: 'Hello Elena, I watched your 3-minute solar pitch. What is your estimated assembly turnaround time on custom inverter rigs for local businesses?',
    createdAt: '2026-05-28T09:00:00Z',
    read: true,
  },
  {
    id: 'msg_2',
    senderId: 'user_founder_1',
    receiverId: 'user_investor_1',
    startupId: 'startup_1',
    text: 'Hi Marcus! Thanks for reaching out. We assemble backups locally in Johannesburg. We can scale our delivery of certified configurations to 15 setups per month within 60 days post-funding. I am happy to elaborate on the unit margins.',
    createdAt: '2026-05-28T10:15:00Z',
    read: true,
  },
  {
    id: 'msg_3',
    senderId: 'user_investor_1',
    receiverId: 'user_founder_1',
    startupId: 'startup_1',
    text: 'That sounds very efficient. Let’s coordinate a deep-dive call next Tuesday at 10:00 AM. I will invite our clean-tech investment associate.',
    createdAt: '2026-05-28T11:45:00Z',
    read: false,
  },
  {
    id: 'msg_4',
    senderId: 'user_investor_2',
    receiverId: 'user_founder_2',
    startupId: 'startup_2',
    text: 'Sipho, your township delivery numbers for Soweto look incredibly resilient. Are you looking to partner with regional retail hubs as well?',
    createdAt: '2026-05-29T08:00:00Z',
    read: true,
  }
];

// Preseeded Investor Interests
export const mockInterests: InvestorInterest[] = [
  {
    id: 'interest_1',
    investorId: 'user_investor_1',
    startupId: 'startup_1',
    message: 'Highly interested in co-leading the Seed round. Your residential and spaza solar backup traction is stellar.',
    amountProposed: 500000,
    status: InterestStatus.CONTACTED,
    createdAt: '2026-05-27T14:30:00Z',
  },
  {
    id: 'interest_2',
    investorId: 'user_investor_2',
    startupId: 'startup_2',
    message: 'We desire to commit expansion capital to KasiExpress. Sensational logistics solution targeting a clear, high-growth underserved market.',
    amountProposed: 750000,
    status: InterestStatus.PENDING,
    createdAt: '2026-05-28T16:22:00Z',
  }
];

// Preseeded Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'notif_1',
    userId: 'user_founder_1',
    title: 'New Connection Interest',
    message: 'Marcus Sterling from Sterling Capital expressed interest in Lekker Solar and sent you a direct query.',
    read: false,
    createdAt: '2026-05-28T09:00:15Z',
  },
  {
    id: 'notif_2',
    userId: 'user_founder_2',
    title: 'Profile View Milestone',
    message: 'KasiExpress has passed 500 operator views this week! You are trending on the Discovery feed.',
    read: true,
    createdAt: '2026-05-28T12:00:00Z',
  },
  {
    id: 'notif_3',
    userId: 'user_founder_1',
    title: 'Pitch Approved',
    message: 'Your updated 3-minute pitch video "Lekker Solar - Powering Homes Alike" has been approved by the platform moderators.',
    read: true,
    createdAt: '2026-02-16T10:15:00Z',
  }
];

// Preseeded Admin Logs
export const mockAdminLogs: AdminLog[] = [
  {
    id: 'log_1',
    adminId: 'user_admin',
    adminName: 'Sophia Reynolds',
    action: 'STARTUP_APPROVAL',
    targetId: 'startup_1',
    details: 'Approved Lekker Solar profile and greenlit funding pool parameters.',
    createdAt: '2026-02-16T09:55:00Z',
  },
  {
    id: 'log_2',
    adminId: 'user_admin',
    adminName: 'Sophia Reynolds',
    action: 'VIDEO_MODERATION',
    targetId: 'video_2',
    details: 'Verified KasiExpress logistics presentation video for regional routing safety and local brand compliance.',
    createdAt: '2026-02-21T11:10:00Z',
  },
  {
    id: 'log_3',
    adminId: 'user_admin',
    adminName: 'Sophia Reynolds',
    action: 'USER_PROMOTION',
    targetId: 'user_founder_4',
    details: 'Approved community validation credentials for Sarah Mpofu, authorizing micro-insurance uploads.',
    createdAt: '2026-03-12T10:30:00Z',
  }
];
