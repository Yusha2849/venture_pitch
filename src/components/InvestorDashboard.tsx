/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { Startup, StartupStatus, InterestStatus, UserRole } from '../types.ts';
import { customSlides } from '../mockData.ts';
import { Search, SlidersHorizontal, BookOpen, MessageSquare, Video, ShieldAlert, Award, ArrowUpRight, DollarSign, Plus, HelpCircle, Heart, X, Send, Sparkles, Check, ChevronLeft, ChevronRight, Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface InvestorDashboardProps {
  selectedStartup: Startup | null;
  onClearSelectedStartup: () => void;
  onSelectStartup: (startup: Startup) => void;
}

export const InvestorDashboard: React.FC<InvestorDashboardProps> = ({ selectedStartup, onClearSelectedStartup, onSelectStartup }) => {
  const { 
    currentUser, 
    startups, 
    videos, 
    decks, 
    interests,
    messages,
    sendMessage,
    submitInterest, 
    toggleWatchlist, 
    isWatchlisted,
    incrementStartupViews,
    summarizeStartupForInvestor,
    showToast
  } = useDatabase();

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [fundingMax, setFundingMax] = useState<number>(50000000);

  // Interest Proposal State
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [proposalAmount, setProposalAmount] = useState<number>(1000000);
  const [proposalMsg, setProposalMsg] = useState('');

  // Active Presentation Slide Index
  const [activeSlide, setActiveSlide] = useState(0);

  // Gemini AI Analysis states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<{ summary: string; rating: string; fitAnalysis: string } | null>(null);

  // Direct Communication chat overlay state
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  // Video playback states in detail modal
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const approvedStartups = startups.filter(s => s.status === StartupStatus.APPROVED);

  // Reset metrics on target change
  useEffect(() => {
    setAiSummary(null);
    setActiveSlide(0);
    setIsPlaying(true);
    if (selectedStartup) {
      incrementStartupViews(selectedStartup.id);
    }
  }, [selectedStartup]);

  // Handle play transition
  useEffect(() => {
    if (selectedStartup && videoRef.current) {
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch(e => console.log('Interactive detail focus interrupt:', e));
      } else {
        videoRef.current.pause();
      }
    }
  }, [selectedStartup, isPlaying]);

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

  // Run AI Advisor summaries
  const handleRunAiAnalysis = async () => {
    if (!selectedStartup) return;
    setAiLoading(true);
    setAiSummary(null);

    try {
      const summary = await summarizeStartupForInvestor(selectedStartup.id);
      setAiSummary(summary);
      showToast('Gemini Investor Briefing Complete!', 'success');
    } catch (e) {
      showToast('Error consulting AI advisor.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Investment Allocation Proposal
  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartup) return;
    if (proposalAmount <= 0) {
      showToast('Please input a valid financing allocation.', 'error');
      return;
    }

    submitInterest(selectedStartup.id, proposalAmount, proposalMsg.trim() || 'Desire to request core compliance deck details.');
    setShowInterestModal(false);
    setProposalMsg('');
  };

  // Send Direct Message
  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartup || !chatMessage.trim()) return;

    sendMessage(selectedStartup.founderId, selectedStartup.id, chatMessage.trim());
    setChatMessage('');
    showToast('Sent directly to founding partner!', 'success');
  };

  // Filter Logic
  const filteredStartups = approvedStartups.filter(s => {
    const matchesSearch = s.companyName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = selectedIndustry === 'All' ? true : s.industry === selectedIndustry;
    const matchesStage = selectedStage === 'All' ? true : s.revenueStage.toLowerCase().includes(selectedStage.toLowerCase());
    const matchesFunding = s.fundingGoal <= fundingMax;

    return matchesSearch && matchesIndustry && matchesStage && matchesFunding;
  });

  // Watchlisted only
  const savedDeals = approvedStartups.filter(s => isWatchlisted(s.id));

  // Chat conversation logs
  const threadMessages = selectedStartup 
    ? messages.filter(m => m.startupId === selectedStartup.id && 
                           ((m.senderId === currentUser?.id && m.receiverId === selectedStartup.founderId) || 
                            (m.senderId === selectedStartup.founderId && m.receiverId === currentUser?.id)))
    : [];

  const detailVideo = selectedStartup ? videos.find(v => v.startupId === selectedStartup.id) : null;
  const detailDeck = selectedStartup ? decks.find(d => d.startupId === selectedStartup.id) : null;

  // Slide content matching simulated deck PDF with auto-fallback slides for new applications
  let activeDeckSlides: { title: string; points: string[]; charts?: { label: string; value: string }[] }[] = [];
  if (detailDeck) {
    if (customSlides[detailDeck.id]) {
      activeDeckSlides = customSlides[detailDeck.id];
    } else if (selectedStartup) {
      activeDeckSlides = [
        {
          title: `${selectedStartup.companyName} — Corporate Overview`,
          points: [
            `Target Market Sectors: ${selectedStartup.industry}`,
            `Corporate Location: ${selectedStartup.location}`,
            `Mission Concept: ${selectedStartup.description}`,
            `Stealth Coordinator Web: ${selectedStartup.website || 'Under stealth development mode'}`
          ],
          charts: [
            { label: 'REGIONAL BASE', value: selectedStartup.location.split(',')[0] || 'SA' },
            { label: 'PITCH STATUS', value: selectedStartup.status }
          ]
        },
        {
          title: `Venture Traction & Team Framework`,
          points: [
            `Development Phase: ${selectedStartup.revenueStage}`,
            `Demonstrated Traction: ${selectedStartup.currentTraction || 'Core prototype available'}`,
            `Key Industry Vertical: ${selectedStartup.industry} Technologies`,
            `Associated Founders: ${selectedStartup.teamMembers ? selectedStartup.teamMembers.join(', ') : 'Operator Founder'}`
          ],
          charts: [
            { label: 'STAGE LEVEL', value: selectedStartup.revenueStage },
            { label: 'STAFF RESOURCES', value: `${selectedStartup.teamMembers?.length || 1} FTE` }
          ]
        },
        {
          title: `Capital Optimization Plan`,
          points: [
            `Proposed Financing Target: R${selectedStartup.fundingGoal.toLocaleString()}`,
            `Committed Equity Portion: ${selectedStartup.equityOffered}%`,
            `Estimated Implicit Valuation: R${Math.round((selectedStartup.fundingGoal / (selectedStartup.equityOffered || 5)) * 100).toLocaleString()}`,
            `Use of Capital: Core product engineering, local compliance alignment, and key executive recruitment.`
          ],
          charts: [
            { label: 'FUNDING GOAL', value: `R${(selectedStartup.fundingGoal / 1000).toFixed(0)}k` },
            { label: 'EQUITY POOL', value: `${selectedStartup.equityOffered}%` }
          ]
        }
      ];
    }
  }

  return (
    <div className="min-h-screen bg-vp-navy text-gray-100 py-24 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Main Header */}
        <div className="mb-8 border-b border-gray-900 pb-5">
          <span className="text-xs text-indigo-400 font-mono uppercase tracking-widest font-semibold">Active Capital Dealflow Panel</span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Venture Discovery Terminal</h1>
          <p className="text-xs text-gray-400 mt-0.5">Scan vetted venture listings, inspect slide presentation metrics, and express active financing interest.</p>
        </div>

        {/* SECTION: TWO-PANEL INTERFACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR: ADVANCED SEARCH FILTER RAIL (Grid span 3) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* SEARCH BOX */}
            <div className="rounded-xl border border-gray-900 bg-gray-950 p-4 shadow-md">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Search Pipeline</label>
              <div className="relative">
                <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Keyword search..."
                  className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-vp-purple"
                />
              </div>
            </div>

            {/* ADAVNCED SYSTEM FILTERS */}
            <div className="rounded-xl border border-gray-900 bg-gray-950 p-5 space-y-4 shadow-md">
              <div className="flex items-center space-x-1.5 text-xs font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-900 pb-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-vp-teal" />
                <span>Filters</span>
              </div>

              {/* Input 1: Industry */}
              <div className="space-y-1">
                <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Industry</label>
                <select
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900 text-xs py-1.5 px-2.5 text-white"
                >
                  <option value="All">All Sectors</option>
                  <option value="Clean Energy">Clean Energy</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Agri-Processing">Agri-Processing</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Consumer Services">Consumer Services</option>
                  <option value="Retail">Retail</option>
                </select>
              </div>

              {/* Input 2: Stage */}
              <div className="space-y-1">
                <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Development Stage</label>
                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value)}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900 text-xs py-1.5 px-2.5 text-white"
                >
                  <option value="All">All Stages</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A">Series A</option>
                </select>
              </div>

              {/* Input 3: Funding Target Cap Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-wider">
                  <span>Target Raise Max</span>
                  <span className="text-white font-mono">R{(fundingMax / 1000000).toFixed(1)}M</span>
                </div>
                <input
                  type="range"
                  min={1000000}
                  max={50000000}
                  step={1000000}
                  value={fundingMax}
                  onChange={(e) => setFundingMax(Number(e.target.value))}
                  className="w-full accent-vp-purple"
                />
              </div>

            </div>

            {/* QUICK WATCHLIST WIDGET */}
            <div className="rounded-xl border border-gray-900 bg-gray-950 p-4 shadow-md">
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-3 pb-1 border-b border-gray-900">
                ⭐ Saved Watchlist ({savedDeals.length})
              </label>

              {savedDeals.length > 0 ? (
                <div className="space-y-2.5">
                  {savedDeals.map(deal => (
                    <div 
                      key={deal.id}
                      onClick={() => onSelectStartup(deal)}
                      className="p-2 rounded-lg bg-gray-900/40 border border-gray-850 hover:border-vp-purple/40 cursor-pointer flex items-center justify-between text-xs"
                    >
                      <div className="truncate pr-2">
                        <span className="block font-semibold text-white truncate leading-tight">{deal.companyName}</span>
                        <span className="text-[9px] text-vp-teal uppercase font-semibold font-display">{deal.industry}</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-gray-400">R{(deal.fundingGoal / 1000000).toFixed(1)}M</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[10px] text-gray-500 py-4 text-center">
                  Save startups with the primary bookmark.
                </div>
              )}
            </div>

          </div>

          {/* MAIN PIPELINE VIEW / DETAILS GRID */}
          <div className="lg:col-span-9 space-y-6">
            
            {!selectedStartup ? (
              
              /* STAGE 1: GRID LIST PIPELINE */
              <div>
                {filteredStartups.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredStartups.map(startup => {
                      const saved = isWatchlisted(startup.id);
                      return (
                        <div 
                          key={startup.id}
                          onClick={() => onSelectStartup(startup)}
                          className="rounded-2xl border border-gray-850 bg-gray-950/40 overflow-hidden flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:border-vp-purple/40 hover:-translate-y-1 hover:shadow-2xl"
                        >
                          
                          {/* Top part info */}
                          <div className="p-5">
                            <div className="flex justify-between items-start mb-4">
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-850 border border-gray-800 text-[10px] font-semibold text-teal-400 uppercase font-display select-none">
                                {startup.industry}
                              </span>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWatchlist(startup.id);
                                }}
                                className={`p-1.5 rounded-lg border transition-all ${
                                  saved 
                                    ? 'bg-vp-purple/20 border-vp-purple text-vp-teal scale-105' 
                                    : 'bg-gray-900 border-gray-850 text-gray-500 hover:text-white'
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-vp-teal' : ''}`} />
                              </button>
                            </div>

                            <div className="flex items-center space-x-3 mb-3">
                              <img 
                                src={startup.logoUrl} 
                                alt={startup.companyName} 
                                className="w-10 h-10 rounded-lg object-cover bg-gray-900 border border-gray-800"
                              />
                              <div>
                                <h3 className="font-display font-semibold text-base text-white group-hover:text-vp-teal transition-colors">
                                  {startup.companyName}
                                </h3>
                                <p className="text-[10px] text-gray-500 font-medium">{startup.location}</p>
                              </div>
                            </div>

                            <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed">
                              "{startup.description}"
                            </p>
                          </div>

                          {/* Financial attributes details rail */}
                          <div className="border-t border-gray-900 bg-gray-950/20 p-4 grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="block text-[9px] text-gray-500 uppercase tracking-wide">Raise Target</span>
                              <strong className="text-white text-xs">R{startup.fundingGoal.toLocaleString()}</strong>
                            </div>
                            <div>
                              <span className="block text-[9px] text-gray-500 uppercase tracking-wide">Stage / Equity</span>
                              <strong className="text-gray-300 text-xs">
                                {startup.revenueStage} <span className="text-teal-400">({startup.equityOffered}%)</span>
                              </strong>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-900 bg-gray-950/40 py-24 text-center">
                    <ShieldAlert className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <h3 className="font-display font-bold text-gray-400">No Venture Listings Match Filters</h3>
                    <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">Refine your search parameters or target raise parameters in the sidebar panel.</p>
                  </div>
                )}
              </div>

            ) : (
              
              /* STAGE 2: VENTURE EXHAUSTIVE DETAILS DISPLAY */
              <div className="space-y-6">
                
                {/* Visual Header Grid Panel */}
                <div className="flex items-center justify-between border-b border-gray-900 pb-4">
                  <button 
                    onClick={onClearSelectedStartup}
                    className="text-xs text-gray-400 hover:text-white flex items-center"
                  >
                    ← Terminate Focus Panel
                  </button>

                  <div className="flex space-x-2.5">
                    <button
                      onClick={() => toggleWatchlist(selectedStartup.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center space-x-1.5 transition-all ${
                        isWatchlisted(selectedStartup.id)
                          ? 'bg-vp-purple/20 border-vp-purple text-teal-400'
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWatchlisted(selectedStartup.id) ? 'fill-vp-teal text-vp-teal' : ''}`} />
                      <span>{isWatchlisted(selectedStartup.id) ? 'Bookmarked' : 'Add Watchlist'}</span>
                    </button>

                    <button
                      onClick={() => setShowInterestModal(true)}
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-vp-purple to-vp-indigo text-xs font-semibold text-white shadow-lg shadow-vp-purple/20"
                    >
                      Express Financial Interest
                    </button>
                  </div>
                </div>

                {/* Grid Split Content Panel (60% Video/Presentation, 40% Pitch feedback) */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column (Video Frame + Pitch Deck slides) */}
                  <div className="xl:col-span-7 space-y-6">
                    
                    {/* Startup description loop Video Player */}
                    <div className="rounded-2xl border border-gray-900 bg-black overflow-hidden relative glow-purple">
                      <div className="p-3 bg-gray-950 border-b border-gray-900 text-[11px] font-semibold flex items-center justify-between">
                        <span className="flex items-center text-white"><Video className="w-3.5 h-3.5 text-vp-teal mr-1.5" /> 3-Minute Executive summary</span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setIsMuted(!isMuted)}
                            className="text-gray-400 hover:text-white"
                          >
                            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                          </button>
                        </div>
                      </div>

                      <div 
                        onClick={(currentUser?.role === UserRole.INVESTOR || currentUser?.role === UserRole.ADMIN) ? handleVideoClick : undefined} 
                        className="relative cursor-pointer aspect-video bg-gray-950 flex items-center justify-center"
                      >
                        {(currentUser?.role !== UserRole.INVESTOR && currentUser?.role !== UserRole.ADMIN) ? (
                          <div className="text-center p-6 space-y-2">
                            <ShieldAlert className="w-8 h-8 mx-auto text-rose-500" />
                            <div className="text-xs font-semibold text-gray-300">Investor & Admin Access Lock</div>
                            <div className="text-[10px] text-gray-500 max-w-xs leading-normal">
                              Only authorized Angel Investors and Platform Administrators are permitted to access and play confidential business pitch videos.
                            </div>
                          </div>
                        ) : detailVideo ? (
                          <video
                            ref={videoRef}
                            src={detailVideo.videoUrl}
                            loop
                            muted={isMuted}
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-xs text-gray-500">No active pitch video uploaded.</div>
                        )}

                        {(currentUser?.role === UserRole.INVESTOR || currentUser?.role === UserRole.ADMIN) && !isPlaying && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                            <Play className="w-10 h-10 text-white opacity-85" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* INTERACTIVE PRESENTATION SLIDE PDF SIMULATOR */}
                    {detailDeck && activeDeckSlides.length > 0 && (
                      <div className="rounded-2xl border border-gray-900 bg-gray-950 p-6 flex flex-col justify-between min-h-[280px]">
                        
                        {/* Slide Top Banner */}
                        <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-gray-500 tracking-wider mb-4 border-b border-gray-900 pb-2">
                          <span className="flex items-center"><BookOpen className="w-3.5 h-3.5 text-indigo-400 mr-2" /> Slide Presentation Preview</span>
                          <span className="font-mono">Page {activeSlide + 1} of {activeDeckSlides.length}</span>
                        </div>

                        {/* Slide Content Dynamic render */}
                        <div className="flex-1 flex flex-col justify-center my-2 text-xs">
                          <h4 className="font-display font-extrabold text-base text-white tracking-tight mb-3">
                            {activeDeckSlides[activeSlide].title}
                          </h4>
                          
                          <ul className="space-y-2 mt-1">
                            {activeDeckSlides[activeSlide].points.map((point, index) => (
                              <li key={index} className="flex items-start text-gray-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-vp-teal mt-1.5 mr-2 shrink-0" />
                                <span className="leading-relaxed text-[11px]">{point}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Charts inside slide support */}
                          {activeDeckSlides[activeSlide].charts && (
                            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-900">
                              {activeDeckSlides[activeSlide].charts.map((chart, cIdx) => (
                                <div key={cIdx} className="bg-gray-900 p-2.5 rounded-xl border border-gray-850/50 text-center">
                                  <span className="block text-[9px] text-gray-500 uppercase">{chart.label}</span>
                                  <strong className="block text-white text-sm mt-0.5">{chart.value}</strong>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Slide Controls Footer */}
                        <div className="flex justify-between items-center mt-6 pt-3 border-t border-gray-900">
                          <button
                            disabled={activeSlide === 0}
                            onClick={() => setActiveSlide(prev => Math.max(0, prev - 1))}
                            className="p-1 px-3 rounded bg-gray-900 text-xs hover:bg-gray-800 disabled:opacity-30 flex items-center"
                          >
                            <ChevronLeft className="w-3.5 h-3.5 mr-0.5" /> Prev Slide
                          </button>
                          
                          <button
                            disabled={activeSlide === activeDeckSlides.length - 1}
                            onClick={() => setActiveSlide(prev => Math.min(activeDeckSlides.length - 1, prev + 1))}
                            className="p-1 px-3 rounded bg-gray-900 text-xs hover:bg-gray-800 disabled:opacity-30 flex items-center"
                          >
                            Next Slide <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </button>
                        </div>

                      </div>
                    )}

                  </div>

                  {/* Right Column (Meta information, metrics, chat to founder, private advisor) */}
                  <div className="xl:col-span-5 space-y-6">
                    
                    {/* Standard Company Bio & Target specs */}
                    <div className="rounded-2xl border border-gray-900 bg-gray-950 p-6 shadow">
                      <div className="flex items-center space-x-3 mb-4">
                        <img 
                          src={selectedStartup.logoUrl} 
                          alt={selectedStartup.companyName} 
                          className="w-10 h-10 rounded-lg object-cover bg-gray-900 border border-gray-850"
                        />
                        <div>
                          <h3 className="font-display font-extrabold text-base text-white">{selectedStartup.companyName}</h3>
                          <span className="text-[10px] font-semibold text-vp-teal uppercase tracking-wider">{selectedStartup.industry}</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-400 leading-relaxed mb-4 whitespace-pre-wrap leading-relaxed">
                        {selectedStartup.description}
                      </p>

                      <div className="p-3 bg-gray-900/50 rounded-xl border border-gray-900 text-xs text-gray-400 space-y-2">
                        <div className="flex justify-between"><span className="text-gray-500">Raise Funding Goal:</span> <strong className="text-white">R{selectedStartup.fundingGoal.toLocaleString()}</strong></div>
                        <div className="flex justify-between"><span className="text-gray-500">Equity Offered Bracket:</span> <strong className="text-teal-400">{selectedStartup.equityOffered}% Equity</strong></div>
                        <div className="flex justify-between"><span className="text-gray-500">Revenue Position:</span> <strong className="text-gray-300">{selectedStartup.revenueStage}</strong></div>
                        <div className="flex justify-between"><span className="text-gray-500">Validation / Traction:</span> <strong className="text-gray-300 text-ellipsis break-words max-w-[150px]">{selectedStartup.currentTraction}</strong></div>
                      </div>

                      {/* Attached Pitch Video and Deck Files */}
                      <div className="mt-4 pt-3 border-t border-gray-900 space-y-2.5">
                        <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-semibold font-mono flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-vp-teal mr-1.5 animate-pulse" />
                          🗂️ Enclosed Application Files
                        </span>

                        <div className="space-y-1.5 text-xs">
                          {detailVideo ? (
                            <div className="flex items-center justify-between p-2 rounded bg-gray-900/60 border border-gray-900 text-[11px]">
                              <span className="text-gray-300 truncate max-w-[180px] font-medium" title={detailVideo.title}>
                                Video: {detailVideo.title}
                              </span>
                              <a 
                                href={detailVideo.videoUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-vp-teal hover:underline flex items-center shrink-0 font-mono text-[10px]"
                              >
                                <ArrowUpRight className="w-3 h-3 mr-0.5" /> View Video
                              </a>
                            </div>
                          ) : (
                            <div className="text-[11px] text-gray-600 bg-gray-900/40 p-2 rounded border border-gray-900 italic">No pitch video attached.</div>
                          )}

                          {detailDeck ? (
                            <div className="flex items-center justify-between p-2 rounded bg-gray-900/60 border border-gray-900 text-[11px]">
                              <span className="text-gray-300 truncate max-w-[180px] font-medium" title={detailDeck.deckName}>
                                Document: {detailDeck.deckName}
                              </span>
                              <a 
                                href={detailDeck.deckUrl}
                                onClick={(e) => {
                                  // Since PDF might be simulated, we notify them it has interactive slide view
                                  e.preventDefault();
                                  showToast(`Now inspecting interactive presentation deck: "${detailDeck.deckName}"`, 'info');
                                }}
                                className="text-indigo-400 hover:underline flex items-center shrink-0 font-mono text-[10px]"
                              >
                                <BookOpen className="w-3 h-3 mr-0.5" /> View Slide deck
                              </a>
                            </div>
                          ) : (
                            <div className="text-[11px] text-gray-600 bg-gray-900/40 p-2 rounded border border-gray-900 italic">No presentation deck attached.</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SECTION: Private AI Investor Advisor (Using Gemini backend) */}
                    <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 relative overflow-hidden shadow">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-vp-purple/20 to-transparent blur-xl pointer-events-none" />
                      
                      <div className="flex items-center space-x-2 mb-4">
                        <Sparkles className="w-4 h-4 text-vp-teal animate-pulse" />
                        <h4 className="font-display font-bold text-sm text-white">Gemini Private Advisor Smart-Brief</h4>
                      </div>

                      {aiLoading ? (
                        <div className="flex flex-col items-center justify-center py-6 space-y-2">
                          <div className="w-6 h-6 rounded-full border-2 border-vp-teal border-t-transparent animate-spin" />
                          <span className="text-[10px] text-gray-500 font-mono">Formulating valuation feedback & category score...</span>
                        </div>
                      ) : aiSummary ? (
                        <div className="space-y-3.5 text-xs text-gray-400 pt-1">
                          
                          <div className="flex justify-between items-center text-[10px] font-mono border-b border-gray-900 pb-2">
                            <span>Venture Vetting Rating:</span>
                            <span className="px-2 py-0.5 rounded bg-vp-teal/15 text-teal-400 font-bold border border-vp-teal/20">{aiSummary.rating || 'A-'}</span>
                          </div>

                          <div>
                            <span className="block text-[9px] uppercase font-bold text-gray-500 mb-0.5">Summary Analysis:</span>
                            <p className="leading-relaxed p-2.5 rounded bg-gray-900/40 text-gray-200">{aiSummary.summary}</p>
                          </div>

                          <div>
                            <span className="block text-[9px] uppercase font-bold text-gray-500 mb-0.5">Venture Fit:</span>
                            <p className="leading-relaxed p-2.5 rounded bg-gray-900/40 text-gray-200">{aiSummary.fitAnalysis}</p>
                          </div>

                        </div>
                      ) : (
                        <button
                          onClick={handleRunAiAnalysis}
                          className="w-full py-2 bg-gradient-to-r from-teal-900 to-teal-800 text-white font-semibold rounded-xl text-xs hover:brightness-105 shadow transition-all flex items-center justify-center space-x-1 border border-teal-700/50"
                        >
                          <Sparkles className="w-4 h-4 text-vp-teal" />
                          <span>Request Private Briefing Analysis</span>
                        </button>
                      )}
                    </div>

                    {/* DIRECT MESSAGE PANEL TO FOUNDER */}
                    <div className="rounded-2xl border border-gray-900 bg-gray-950 p-6 shadow">
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center space-x-2 text-white font-bold text-xs uppercase tracking-wide">
                          <MessageSquare className="w-4 h-4 text-indigo-400" />
                          <span>Inquire Direct to founder</span>
                        </div>
                        <button
                          onClick={() => setShowChat(!showChat)}
                          className="text-xs text-vp-teal hover:underline"
                        >
                          {showChat ? 'Hide' : 'Open Thread'}
                        </button>
                      </div>

                      {showChat ? (
                        <div className="space-y-3 text-xs">
                          {/* Thread histories list */}
                          {threadMessages.length > 0 ? (
                            <div className="max-h-36 overflow-y-auto space-y-2 border-b border-gray-900 pb-3 pr-1">
                              {threadMessages.map(msg => {
                                const isMe = msg.senderId === currentUser?.id;
                                return (
                                  <div 
                                    key={msg.id}
                                    className={`p-2 rounded-lg max-w-[85%] border text-[11px] ${
                                      isMe ? 'bg-vp-purple/20 border-vp-purple/40 ml-auto md:mr-1 text-gray-300' : 'bg-gray-900 border-gray-850 text-gray-400'
                                    }`}
                                  >
                                    <p className="leading-relaxed">{msg.text}</p>
                                    <span className="block text-[8px] text-gray-500 text-right mt-0.5">
                                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="text-[10px] text-gray-500 py-3 text-center border border-dashed border-gray-900 rounded-lg">
                              No previous chat history. Send a query.
                            </div>
                          )}

                          <form onSubmit={handleSendDirectMessage} className="flex gap-2 text-xs">
                            <input
                              type="text"
                              required
                              value={chatMessage}
                              onChange={(e) => setChatMessage(e.target.value)}
                              placeholder="Type private questions..."
                              className="flex-1 rounded-lg border border-gray-900 bg-gray-900 py-1.5 px-2.5 text-white"
                            />
                            <button
                              type="submit"
                              className="p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      ) : (
                        <p className="text-[11px] text-gray-500 leading-snug">
                          Unlock a direct, secure backchannel message thread with the executive founding team directly to discuss term sheets, cap-table, or tech audits.
                        </p>
                      )}
                    </div>

                  </div>

                </div>

              </div>

            )}

          </div>

        </div>

      </div>

      {/* MODAL: EXPRESS FINANCIAL INTEREST (PROPOSED COMMITMENT) */}
      {showInterestModal && selectedStartup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 max-w-md w-full glow-purple">
            <div className="flex items-center justify-between border-b border-gray-900 pb-3 mb-4">
              <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">Express Capital Interest</h3>
              <button 
                onClick={() => setShowInterestModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitProposal} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-400 font-medium mb-1">Target Allocation (ZAR - R)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-gray-500">R</span>
                  <input
                    type="number"
                    required
                    step="50000"
                    min={250000}
                    value={proposalAmount}
                    onChange={(e) => setProposalAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-900 bg-gray-900 py-2 pl-7 pr-3 text-white font-mono font-bold"
                  />
                </div>
                <span className="text-[9px] text-gray-500 mt-1 block">Min sandbox proposal allocation benchmark: R250,000</span>
              </div>

              <div>
                <label className="block text-gray-400 font-medium mb-1">Introduce Your Syndicate Brief</label>
                <textarea
                  rows={4}
                  required
                  value={proposalMsg}
                  onChange={(e) => setProposalMsg(e.target.value)}
                  placeholder="Introduce your focus, ask questions about MRR details, or state preferred milestone criteria."
                  className="w-full rounded-xl border border-gray-900 bg-gray-900 p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-900">
                <button
                  type="button"
                  onClick={() => setShowInterestModal(false)}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-850 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-white font-semibold flex items-center"
                >
                  Submit Term Proposal Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
