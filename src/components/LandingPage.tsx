/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { Startup, StartupStatus } from '../types.ts';
import { Play, Pause, Volume2, VolumeX, Flame, Globe, Tag, DollarSign, ArrowRight, Zap, Target, BookOpen, ShieldCheck, Heart, ChevronDown, ChevronUp } from 'lucide-react';

interface LandingPageProps {
  onNavigateToDashboard: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSelectStartup: (startup: Startup) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToDashboard, onOpenAuth, onSelectStartup }) => {
  const { startups, videos, currentUser, toggleWatchlist, isWatchlisted } = useDatabase();
  
  // States
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [tiktokIndex, setTiktokIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const approvedStartups = startups.filter(s => s.status === StartupStatus.APPROVED);
  const featuredStartups = approvedStartups.filter(s => s.featured);

  // Auto play/pause handling based on index or mute toggles
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch(err => {
          console.log('Video autoplay interrupted:', err);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [tiktokIndex, isPlaying]);

  const handleVideoClick = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(e => console.log(e));
        setIsPlaying(true);
      }
    }
  };

  const handleMuteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
  };

  const nextVideo = () => {
    setTiktokIndex((prev) => (prev + 1) % approvedStartups.length);
    setIsPlaying(true);
  };

  const prevVideo = () => {
    setTiktokIndex((prev) => (prev - 1 + approvedStartups.length) % approvedStartups.length);
    setIsPlaying(true);
  };

  const currentStartup = approvedStartups[tiktokIndex] || approvedStartups[0];
  const currentVideo = videos.find(v => v.startupId === currentStartup?.id);

  // FAQs mock
  const faqs = [
    {
      q: "How does VenturePitch restrict pitch video upload constraints?",
      a: "Entrepreneurs upload precisely bounded 3-minute video files. This ensures highly efficient, concise, executive 'elevator style' summaries that respect the rapid review formats demanded by modern capital analysts."
    },
    {
      q: "Is there built-in platform screening?",
      a: "Yes. All submitted business information, executive team credentials, regulatory summaries, and accompanying slide pitch decks must pass our administrative moderation checks before rendering live on the Discovery feed."
    },
    {
      q: "How do investors communicate with founding teams?",
      a: "Investors can toggle a direct 'Express Interest' indicator on any profile, outlining a message and optional proposed funding brackets. This immediately alerts founders and establishes a dedicated secure direct-messaging thread."
    },
    {
      q: "Is capital actually closed on-platform?",
      a: "No. VenturePitch is a discovery, relationship seeding, and dealflow optimization portal. Direct transactional closings, banking compliance audits, and legal equity issuances take place outside platform bounds under external legal advice."
    }
  ];

  return (
    <div className="min-h-screen bg-vp-navy text-gray-100 flex flex-col">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-28 pb-20 md:py-32 flex flex-col items-center">
        {/* Ambient Decorative Backdrops */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-vp-purple/20 via-vp-indigo/5 to-transparent blur-3xl rounded-full -z-10 pointer-events-none" />
        <div className="absolute top-1/4 right-10 w-40 h-40 bg-vp-teal/10 blur-3xl rounded-full -z-10" />

        <div className="max-w-5xl mx-auto px-6 text-center">
          
          {/* Tagline Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-xs font-medium text-gray-300 mb-6 shadow-sm hover:border-gray-700 transition-colors duration-200">
            <Zap className="w-3.5 h-3.5 text-vp-teal animate-pulse" />
            <span className="text-[11px] tracking-wide uppercase font-display font-medium text-teal-400">TikTok Startup Discovery Met with Angel Deals</span>
          </div>

          {/* Action Header */}
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none mb-6">
            The World’s Premium Platform for <br className="hidden md:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 via-indigo-400 to-purple-500">
              3-Minute Business Pitch Videos
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            Connecting entrepreneurs with investors. Watch business pitches, discover opportunities, and help fund the next big idea.
          </p>

          {/* Core CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {currentUser ? (
              <button
                onClick={onNavigateToDashboard}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-sm font-semibold text-white shadow-lg shadow-vp-purple/20 hover:brightness-110 hover:shadow-vp-purple/30 active:scale-98 transition-all duration-200"
              >
                Access Venture Dashboard
              </button>
            ) : (
              <button
                onClick={() => onOpenAuth('signup')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-98 transition-all duration-200"
              >
                Pitch Your Startup
              </button>
            )}
          </div>

          {/* Quick Traction Stat strip */}
          <div className="mt-16 pt-8 border-t border-gray-900 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-white">R85M+</div>
              <div className="text-[10px] uppercase font-medium text-gray-500 tracking-wider mt-1">Total Seed Sourced</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-white">45+</div>
              <div className="text-[10px] uppercase font-medium text-gray-500 tracking-wider mt-1">Authorized Angels</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-white">94%</div>
              <div className="text-[10px] uppercase font-medium text-gray-500 tracking-wider mt-1">Review Vetting Rate</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl md:text-3xl font-bold text-white">3 Min</div>
              <div className="text-[10px] uppercase font-medium text-gray-500 tracking-wider mt-1">Max Pitch Duration</div>
            </div>
          </div>

        </div>
      </section>



      {/* 3. HOW IT WORKS SECTION */}
      <section className="py-20 bg-vp-navy">
        <div className="max-w-5xl mx-auto px-6">
          
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              One Unified Ecosystem. Structured Flows.
            </h2>
            <p className="text-gray-400 text-sm mt-2 max-w-2xl mx-auto leading-relaxed">
              VenturePitch connects entrepreneurs with investors, making it easy to showcase businesses, explore opportunities, and build valuable partnerships.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            
            {/* Column: For Entrepreneurs */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950/40 p-8 glass-panel font-sans">
              <div className="w-12 h-12 rounded-xl bg-vp-purple/10 border border-vp-purple/30 flex items-center justify-center text-vp-teal mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">For Entrepreneurs</h3>
              <ul className="space-y-4 text-sm text-gray-400">
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-vp-purple/30 text-vp-teal font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">1</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Create Your Profile</strong>
                    <span className="text-[13px] leading-relaxed">Tell investors about your business, funding goals, industry, and growth plans.</span>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-vp-purple/30 text-vp-teal font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">2</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Upload Your Pitch</strong>
                    <span className="text-[13px] leading-relaxed">Upload a short video (up to 3 minutes) and your pitch deck to showcase your business.</span>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-vp-purple/30 text-vp-teal font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">3</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Get Discovered</strong>
                    <span className="text-[13px] leading-relaxed">Make your business visible to investors looking for promising opportunities.</span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Column: For Investors */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950/40 p-8 glass-panel font-sans">
              <div className="w-12 h-12 rounded-xl bg-teal-950/20 border border-vp-teal/30 flex items-center justify-center text-teal-400 mb-6 font-display font-bold">
                <ShieldCheck className="w-6 h-6 text-vp-teal" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-4">For Investors</h3>
              <ul className="space-y-4 text-sm text-gray-400">
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-teal-950/40 text-teal-400 font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">1</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Discover Startups</strong>
                    <span className="text-[13px] leading-relaxed">Browse businesses, watch pitch videos, and explore investment opportunities.</span>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-teal-950/40 text-teal-400 font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">2</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Save & Track Opportunities</strong>
                    <span className="text-[13px] leading-relaxed">Create watchlists of startups that interest you and follow their progress.</span>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-4 h-4 rounded-full bg-teal-950/40 text-teal-400 font-mono text-[9px] font-bold flex items-center justify-center mt-1 shrink-0">3</span>
                  <div>
                    <strong className="block text-white text-sm mb-0.5">Connect with Founders</strong>
                    <span className="text-[13px] leading-relaxed">Reach out directly to entrepreneurs and start discussions about potential investments.</span>
                  </div>
                </li>
              </ul>
            </div>

          </div>

        </div>
      </section>

      {/* 4. FEATURED STARTUPS SECTION */}
      <section className="bg-gray-950 py-20 border-t border-gray-900">
        <div className="max-w-6xl mx-auto px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">Active Featured Listings</h2>
              <p className="text-gray-400 text-xs mt-1">Screen some of our highest trending verified corporate pitches.</p>
            </div>
            
            <button
              onClick={() => {
                if (!currentUser) onOpenAuth('signin');
                else onNavigateToDashboard();
              }}
              className="text-xs text-vp-teal font-semibold hover:underline flex items-center mt-3 md:mt-0"
            >
              Browse Complete Board <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredStartups.map(startup => {
              // Simulated progress tracker
              const isFirst = startup.id === 'startup_1';
              const progressPercentage = isFirst ? 65 : 42;
              const currentRaisedAmount = isFirst ? 16250000 : 14700000;

              return (
                <div 
                  key={startup.id}
                  onClick={() => onSelectStartup(startup)}
                  className="rounded-2xl border border-gray-800 bg-gray-900/40 overflow-hidden flex flex-col group cursor-pointer transition-all duration-300 hover:border-vp-purple/40 hover:-translate-y-1 hover:shadow-xl"
                >
                  
                  {/* Top Header Card Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-850 border border-gray-800 text-[10px] font-semibold text-teal-400 font-display">
                          {startup.industry}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono font-medium">{startup.location}</span>
                      </div>

                      <div className="flex items-center space-x-2.5 mb-3">
                        <img 
                          src={startup.logoUrl} 
                          alt={startup.companyName} 
                          className="w-8 h-8 rounded-lg object-cover bg-gray-950 border border-gray-800"
                        />
                        <h3 className="font-display font-bold text-base text-white group-hover:text-vp-teal transition-colors">
                          {startup.companyName}
                        </h3>
                      </div>

                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4">
                        {startup.description}
                      </p>
                    </div>

                    {/* Progress tracking bar */}
                    <div className="space-y-1.5 mt-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                        <span>Funded: {progressPercentage}%</span>
                        <span className="text-white">R{currentRaisedAmount.toLocaleString()} of R{startup.fundingGoal.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-vp-purple to-vp-teal rounded-full" 
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Back parameters details strip */}
                  <div className="border-t border-gray-850 bg-gray-950/40 p-3.5 flex items-center justify-between text-[10px] font-mono text-gray-500">
                    <div>
                      <span>Stage: </span>
                      <strong className="text-gray-300">{startup.revenueStage}</strong>
                    </div>
                    <div>
                      <span>Equity: </span>
                      <strong className="text-teal-400 font-display font-bold">{startup.equityOffered}%</strong>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 5. TESTIMONIALS SECTION */}
      <section className="py-20 bg-vp-navy">
        <div className="max-w-5xl mx-auto px-6">
          
          <div className="text-center mb-14">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">Endorsed by Venture Leaders</h2>
            <p className="text-gray-400 text-xs mt-1">Read how real founders and investors are connecting in South Africa.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            
            {/* Testimonial 1 */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950/20 p-6 glass-panel flex flex-col justify-between">
              <p className="text-gray-300 leading-relaxed mb-5 italic">
                "VenturePitch makes finding great local businesses so simple. Watching a quick 3-minute video lets us understand their business model right away without wasting hours in meetings. We’ve already discovered amazing township logistics and clean energy startups this way!"
              </p>
              <div className="flex items-center space-x-3 border-t border-gray-900 pt-3">
                <img 
                  src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=100&q=80" 
                  alt="Liam Chen" 
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-white">Liam Chen</h4>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Partner, Apex Ventures SA</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950/20 p-6 glass-panel flex flex-col justify-between">
              <p className="text-gray-300 leading-relaxed mb-5 italic">
                "As a solar entrepreneur, explaining how rent-to-own solar helps spaza shops and small offices keep their lights on can be tough. Putting together a simple 3-minute video and sharing our slide deck here helped us get our message across. We connected with supportive local angel investors in under a month."
              </p>
              <div className="flex items-center space-x-3 border-t border-gray-900 pt-3">
                <img 
                  src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80" 
                  alt="Elena Naidoo" 
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-white">Elena Naidoo</h4>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Founder, Lekker Solar</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section className="bg-gray-950 py-20 border-t border-gray-900">
        <div className="max-w-4xl mx-auto px-6">
          
          <div className="text-center mb-14">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white">Frequently Asked Inquiries</h2>
            <p className="text-gray-400 text-xs mt-1">Review core platform regulations and operating mechanics.</p>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isActive = activeFaq === index;
              return (
                <div 
                  key={index}
                  className="rounded-xl border border-gray-900 bg-gray-900/20 overflow-hidden"
                >
                  <button
                    onClick={() => setActiveFaq(isActive ? null : index)}
                    className="w-full flex items-center justify-between p-4 font-semibold text-sm text-left text-white hover:bg-gray-900/55 transition-colors duration-200"
                  >
                    <span>{faq.q}</span>
                    <span className="text-teal-400">
                      {isActive ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isActive && (
                    <div className="px-4 pb-4 text-xs text-gray-400 border-t border-gray-900/50 pt-3 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="border-t border-gray-900 bg-vp-navy py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-gray-900 pb-8 mb-8">
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-vp-purple to-vp-teal flex items-center justify-center font-display font-extrabold text-white shadow-md">
                V
              </div>
              <div>
                <span className="font-display font-bold text-base text-white tracking-tight block">VenturePitch</span>
                <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">Investor Dealflow Optimizer</span>
              </div>
            </div>

            <div className="flex space-x-6 text-xs text-gray-400">
              <span className="cursor-pointer hover:text-white transition-colors">Platform Terms</span>
              <span className="cursor-pointer hover:text-white transition-colors">Privacy Charter</span>
              <span className="cursor-pointer hover:text-white transition-colors">Vetting Metrics</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
            <span>© 2026 VenturePitch Technologies SAS. All investment privileges reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
