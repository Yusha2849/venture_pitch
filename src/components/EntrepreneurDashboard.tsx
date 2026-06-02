/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { Startup, StartupStatus, StartupVideo, PitchDeck } from '../types.ts';
import { Sparkles, MessageSquare, Video, FileText, BarChart3, Edit, Plus, Users, Globe, MapPin, Send, HelpCircle, Laptop, Link2, Upload } from 'lucide-react';

export const EntrepreneurDashboard: React.FC = () => {
  const { 
    currentUser, 
    startups, 
    videos, 
    decks, 
    messages, 
    sendMessage, 
    createStartup, 
    updateStartup, 
    addVideo, 
    addDeck, 
    analyzePitchWithAi,
    optimizePitchText,
    showToast
  } = useDatabase();

  const founderStartups = startups.filter(s => s.founderId === currentUser?.id);
  
  // Selected startup state to allow managing multiple proposals
  const [selectedStartupId, setSelectedStartupId] = useState<string | null>(null);

  // Derive active startup, defaulting to the first one if not explicit
  const activeStartup = selectedStartupId
    ? (founderStartups.find(s => s.id === selectedStartupId) || founderStartups[0])
    : founderStartups[0];

  // Form states - Edit profile
  const [isEditing, setIsEditing] = useState(false);
  const [companyName, setCompanyName] = useState(activeStartup?.companyName || '');
  const [industry, setIndustry] = useState(activeStartup?.industry || 'Clean Energy');
  const [description, setDescription] = useState(activeStartup?.description || '');
  const [website, setWebsite] = useState(activeStartup?.website || '');
  const [location, setLocation] = useState(activeStartup?.location || '');
  const [teamMembers, setTeamMembers] = useState(activeStartup?.teamMembers?.join(', ') || '');
  const [fundingGoal, setFundingGoal] = useState(activeStartup?.fundingGoal || 500000);
  const [equityOffered, setEquityOffered] = useState(activeStartup?.equityOffered || 10.0);
  const [currentTraction, setCurrentTraction] = useState(activeStartup?.currentTraction || '');
  const [revenueStage, setRevenueStage] = useState(activeStartup?.revenueStage || 'Seed');

  // Sync form states when switching active startups/projects or creating new listings
  React.useEffect(() => {
    if (activeStartup) {
      setCompanyName(activeStartup.companyName || '');
      setIndustry(activeStartup.industry || 'Clean Energy');
      setDescription(activeStartup.description || '');
      setWebsite(activeStartup.website || '');
      setLocation(activeStartup.location || '');
      setTeamMembers(activeStartup.teamMembers?.join(', ') || '');
      setFundingGoal(activeStartup.fundingGoal || 500000);
      setEquityOffered(activeStartup.equityOffered || 10.0);
      setCurrentTraction(activeStartup.currentTraction || '');
      setRevenueStage(activeStartup.revenueStage || 'Seed');
    }
  }, [activeStartup?.id]);

  // New Listing creation state
  const [isCreatingFirst, setIsCreatingFirst] = useState(false);

  // New Upload States
  const [showUploadVideo, setShowUploadVideo] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoThumb, setNewVideoThumb] = useState('');

  const [showUploadDeck, setShowUploadDeck] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');

  // Messages States
  const [activeThreadUserId, setActiveThreadUserId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Initial Submission Media and AI States
  const [initVideoTitle, setInitVideoTitle] = useState('');
  const [initVideoUrl, setInitVideoUrl] = useState('');
  const [initVideoThumb, setInitVideoThumb] = useState('');
  const [initDeckName, setInitDeckName] = useState('');
  const [uploadedVideoFile, setUploadedVideoFile] = useState<File | null>(null);
  const [uploadedDeckFile, setUploadedDeckFile] = useState<File | null>(null);
  const [initAiResult, setInitAiResult] = useState<{ improvedPitch: string; feedback: string; strategy: string } | null>(null);
  const [initAiLoading, setInitAiLoading] = useState(false);

  // Gemini AI Optimizations states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ improvedPitch: string; feedback: string; strategy: string } | null>(null);

  // Active Startup stats calculations
  const activeVideos = activeStartup ? videos.filter(v => v.startupId === activeStartup.id) : [];
  const activeDecks = activeStartup ? decks.filter(d => d.startupId === activeStartup.id) : [];
  const activeStartupViews = activeStartup ? activeStartup.views : 0;
  const activeStartupSaves = activeStartup ? activeStartup.saves : 0;

  // Filter messages related to active startup's thread
  const startupMessages = activeStartup 
    ? messages.filter(m => m.startupId === activeStartup.id) 
    : [];

  // Group messages by contact user ID
  const threads: { [userId: string]: typeof messages } = {};
  startupMessages.forEach(msg => {
    const partnerId = msg.senderId === currentUser?.id ? msg.receiverId : msg.senderId;
    if (!threads[partnerId]) threads[partnerId] = [];
    threads[partnerId].push(msg);
  });

  const uniqueThreadUsers = Object.keys(threads);
  const activeThread = activeThreadUserId ? threads[activeThreadUserId] || [] : [];

  // Submit Startup edits
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStartup) return;

    updateStartup(activeStartup.id, {
      companyName,
      industry,
      description,
      website,
      location,
      teamMembers: teamMembers.split(',').map(m => m.trim()),
      fundingGoal: Number(fundingGoal),
      equityOffered: Number(equityOffered),
      currentTraction,
      revenueStage
    });
    setIsEditing(false);
  };

  // Submit new startup Listing
  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !description) {
      showToast('Please input Company Name and Description.', 'error');
      return;
    }

    // Determine finalized pitch video URL and Title (Mandatory)
    let finalVideoUrl = '';
    let finalVideoTitle = initVideoTitle.trim();

    if (uploadedVideoFile) {
      finalVideoUrl = URL.createObjectURL(uploadedVideoFile);
      if (!finalVideoTitle) {
        finalVideoTitle = uploadedVideoFile.name.replace(/\.[^/.]+$/, "");
      }
    } else if (initVideoUrl.trim()) {
      finalVideoUrl = initVideoUrl.trim();
      if (!finalVideoTitle) {
        finalVideoTitle = `${companyName} Digital Pitch Loop`;
      }
    }

    // Determine finalized pitch deck description or filename (Mandatory)
    let finalDeckName = initDeckName.trim();
    if (uploadedDeckFile) {
      if (!finalDeckName) {
        finalDeckName = uploadedDeckFile.name;
      }
    }

    // If either is missing, alert the user and block creation
    if (!finalVideoUrl) {
      showToast('A Pitch Video is mandatory. Please upload a video file or provide a streaming URL.', 'error');
      return;
    }

    if (!finalDeckName) {
      showToast('A Presentation Slide Deck is mandatory. Please upload a presentation deck file or specify its document title.', 'error');
      return;
    }

    const newProj = createStartup({
      companyName,
      industry,
      description,
      website,
      location,
      teamMembers: teamMembers ? teamMembers.split(',').map(m => m.trim()) : undefined,
      fundingGoal: Number(fundingGoal),
      equityOffered: Number(equityOffered),
      currentTraction,
      revenueStage
    });

    if (newProj && newProj.id) {
      // Add the video
      addVideo(
        newProj.id,
        finalVideoTitle,
        finalVideoUrl,
        initVideoThumb.trim() || undefined
      );

      // Add the pitch deck
      addDeck(newProj.id, finalDeckName);
      
      setSelectedStartupId(newProj.id);
    }

    // Clear file refs and toggles
    setUploadedVideoFile(null);
    setUploadedDeckFile(null);
    setIsCreatingFirst(false);
  };

  // Handle Video addition
  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStartup) return;
    if (!newVideoTitle || !newVideoUrl) {
      showToast('Please input Video Title and File URL.', 'error');
      return;
    }

    addVideo(
      activeStartup.id,
      newVideoTitle,
      newVideoUrl,
      newVideoThumb || undefined
    );

    setShowUploadVideo(false);
    setNewVideoTitle('');
    setNewVideoUrl('');
    setNewVideoThumb('');
  };

  // Handle Deck addition
  const handleAddDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStartup) return;
    if (!newDeckName) {
      showToast('Please input a name for the Pitch Presentation Deck.', 'error');
      return;
    }

    addDeck(activeStartup.id, newDeckName);
    setShowUploadDeck(false);
    setNewDeckName('');
  };

  // Trigger Gemini AI advisor rewrite
  const handleRunAiEnhancer = async () => {
    if (!activeStartup) return;
    setAiLoading(true);
    setAiResult(null);

    try {
      const response = await analyzePitchWithAi(activeStartup.id);
      setAiResult(response);
      showToast('Gemini AI Pitch Analyzer complete!', 'success');
    } catch (e) {
      showToast('AI analysis call failed. Try again.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI Pitch directly to founder profile description
  const handleApplyAiPitch = () => {
    if (!aiResult || !activeStartup) return;
    setDescription(aiResult.improvedPitch);
    updateStartup(activeStartup.id, { description: aiResult.improvedPitch });
    setAiResult(null);
    showToast('Applied Gemini elevator pitch to your business profile!', 'success');
  };

  // Submit direct reply
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThreadUserId || !replyText.trim() || !activeStartup) return;

    sendMessage(activeThreadUserId, activeStartup.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="min-h-screen bg-vp-navy text-gray-100 py-24 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Dynamic header greeting */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between border-b border-gray-900 pb-6 gap-4">
          <div>
            <span className="text-xs text-vp-teal font-mono uppercase tracking-widest font-semibold">Founder Dashboard Console</span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, {currentUser?.fullName}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">Edit credentials, trace active analytical metrics, and connect with angels.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {founderStartups.length > 0 && (
              <div className="flex items-center space-x-2 bg-gray-950 p-1.5 px-3 rounded-xl border border-gray-800">
                <span className="text-xs text-gray-400 font-mono font-semibold">Active Proposal:</span>
                <select
                  id="proposal-switcher"
                  value={activeStartup?.id || ''}
                  onChange={(e) => {
                    setSelectedStartupId(e.target.value);
                    setIsEditing(false); // Reset editing mode
                    setIsCreatingFirst(false); // Reset creation mode
                  }}
                  className="bg-transparent text-xs text-white font-bold font-display focus:outline-none cursor-pointer pr-1"
                >
                  {founderStartups.map((startup) => (
                    <option key={startup.id} value={startup.id} className="bg-gray-950 text-white">
                      {startup.companyName} ({startup.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!isCreatingFirst && (
              <button
                id="btn-new-proposal"
                onClick={() => {
                  setCompanyName('');
                  setIndustry('Clean Energy');
                  setDescription('');
                  setWebsite('');
                  setLocation('');
                  setTeamMembers('');
                  setFundingGoal(500000);
                  setEquityOffered(10.0);
                  setCurrentTraction('');
                  setRevenueStage('Seed');
                  setInitVideoTitle('');
                  setInitVideoUrl('');
                  setInitVideoThumb('');
                  setInitDeckName('');
                  setUploadedVideoFile(null);
                  setUploadedDeckFile(null);
                  setInitAiResult(null);
                  setIsCreatingFirst(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-xs font-bold text-white flex items-center shadow pointer-events-auto"
              >
                <Plus className="w-4 h-4 mr-1.5 text-vp-teal" /> Submit Another Proposal
              </button>
            )}
          </div>
        </div>

        {/* SECTION: If company hasn't set up isCreatingFirst first */}
        {isCreatingFirst && (
          <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 max-w-2xl mx-auto glow-purple mb-10">
            <h2 className="font-display font-bold text-lg text-white mb-4">Initialize Business Listing Profile</h2>
            <form onSubmit={handleCreateListing} className="space-y-4 text-xs text-gray-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 font-medium mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="E.g., VerdantAI"
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none focus:border-vp-purple"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 font-medium mb-1">Industry Vertical *</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none focus:border-vp-purple"
                  >
                    <option value="Clean Energy">Clean Energy</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Agri-Processing">Agri-Processing</option>
                    <option value="Fintech">Fintech</option>
                    <option value="Consumer Services">Consumer Services</option>
                    <option value="Retail">Retail</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-gray-400 font-medium">Elevator Summary (Description) *</label>
                  <button
                    type="button"
                    disabled={initAiLoading}
                    onClick={async () => {
                      if (!companyName || !description) {
                        showToast('Please type your Company Name and a simple description baseline first.', 'info');
                        return;
                      }
                      setInitAiLoading(true);
                      setInitAiResult(null);
                      try {
                        const response = await optimizePitchText(
                          companyName,
                          description,
                          industry,
                          currentTraction,
                          fundingGoal
                        );
                        setInitAiResult(response);
                        showToast('AI Pitch optimized successfully with Gemini!', 'success');
                      } catch (err) {
                        showToast('Failed to connect to AI Pitch service. Check your connection.', 'error');
                      } finally {
                        setInitAiLoading(false);
                      }
                    }}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-vp-teal/10 hover:bg-vp-teal/20 border border-vp-teal/20 text-vp-teal font-bold font-mono text-[10px] uppercase transition cursor-pointer"
                  >
                    {initAiLoading ? (
                      <>
                        <div className="w-3 h-3 border border-vp-teal border-t-transparent rounded-full animate-spin" />
                        <span>Optimizing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-vp-teal animate-pulse" />
                        <span>Optimize Pitch with Gemini AI</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize the core bottleneck problem, your technical solution, and initial pilot validation parameters."
                  className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none focus:border-vp-purple"
                />

                {initAiResult && (
                  <div className="mt-3.5 p-4 rounded-xl border border-emerald-950/40 bg-emerald-950/10 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-teal-400 font-bold">✨ Gemini AI Optimized Proposal:</span>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDescription(initAiResult.improvedPitch);
                            setInitAiResult(null);
                            showToast('Optimized pitch applied to your proposal description!', 'success');
                          }}
                          className="px-2.5 py-1 text-[10px] font-bold text-gray-950 bg-vp-teal hover:bg-teal-400 rounded-md transition"
                        >
                          Apply Optimized Pitch
                        </button>
                        <button
                          type="button"
                          onClick={() => setInitAiResult(null)}
                          className="px-2.5 py-1 text-[10px] font-medium text-gray-400 hover:text-white transition"
                        >
                          Discard
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-300 leading-relaxed italic p-3 bg-gray-950 rounded-lg border border-gray-950 text-[11px]">
                      "{initAiResult.improvedPitch}"
                    </p>
                    <div className="grid grid-cols-2 gap-4 pt-1 font-sans">
                      <div>
                        <h5 className="font-bold text-yellow-500 text-[9px] uppercase font-mono tracking-wide">Investment Critique Review:</h5>
                        <p className="text-gray-400 mt-1 max-h-24 overflow-y-auto leading-relaxed text-[10px] whitespace-pre-wrap">
                          {initAiResult.feedback}
                        </p>
                      </div>
                      <div>
                        <h5 className="font-bold text-indigo-400 text-[9px] uppercase font-mono tracking-wide">Strategic Milestones:</h5>
                        <p className="text-gray-400 mt-1 max-h-24 overflow-y-auto leading-relaxed text-[10px] whitespace-pre-wrap">
                          {initAiResult.strategy}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 font-medium mb-1">Target Raise Goal (ZAR - R) *</label>
                  <input
                    type="number"
                    required
                    value={fundingGoal}
                    onChange={(e) => setFundingGoal(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none focus:border-vp-purple"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 font-medium mb-1">Equity Pool Offered (%) *</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    value={equityOffered}
                    onChange={(e) => setEquityOffered(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none focus:border-vp-purple"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 font-medium mb-1">Company Website</label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://company.io"
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 font-medium mb-1 font-mono">Headquarters Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Stellenbosch, Western Cape"
                    className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 font-medium mb-1">Revenue Status / Stage (Traction Summary)</label>
                <input
                  type="text"
                  value={currentTraction}
                  onChange={(e) => setCurrentTraction(e.target.value)}
                  placeholder="E.g., R220,000 MRR on pilot agreements signed."
                  className="w-full rounded-xl border border-gray-800 bg-gray-900 py-2.5 px-3 text-white focus:outline-none"
                />
              </div>

              {/* Initial Media Submissions Fields */}
              <div className="border-t border-gray-900 pt-5 mt-6 space-y-4">
                <div className="flex items-center space-x-2">
                  <Video className="w-4 h-4 text-vp-teal animate-pulse" />
                  <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider">
                    Add Pitch Media & Presentations (Mandatory) <span className="text-rose-500">*</span>
                  </h3>
                </div>
                <p className="text-[11px] text-gray-400 font-sans leading-normal">
                  Providing both an active pitch video and a structured slide deck is required for listing verification. Choose to upload files or insert links.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Video Credentials */}
                  <div className="space-y-4 p-4 rounded-xl bg-gray-900/40 border border-gray-900 shadow-inner flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-vp-teal block uppercase pb-1.5 border-b border-gray-950 mb-3">
                        🎥 Pitch Video Loop
                      </span>
                      
                      <div className="space-y-3">
                        {/* File Upload zone or Drag and Drop */}
                        <div className="relative border border-dashed border-gray-800 rounded-lg p-4 bg-gray-950 hover:border-vp-teal/50 transition duration-150 text-center cursor-pointer">
                          <input
                            type="file"
                            id="video-upload-input"
                            accept="video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setUploadedVideoFile(file);
                                if (!initVideoTitle) {
                                  setInitVideoTitle(file.name.replace(/\.[^/.]+$/, ""));
                                }
                                showToast(`Video file "${file.name}" ready!`, 'success');
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          />
                          <div className="space-y-1">
                            <Upload className="mx-auto h-6 w-6 text-gray-400" />
                            <div className="text-[11px] text-gray-300 font-sans">
                              {uploadedVideoFile ? (
                                <span className="text-vp-teal font-semibold">
                                  Selected: {uploadedVideoFile.name}
                                </span>
                              ) : (
                                <span>Drag and drop video here, or <span className="text-vp-teal underline">browse</span></span>
                              )}
                            </div>
                            <span className="text-[9px] text-gray-500 block">MP4, WebM formats supported (Max 150MB)</span>
                          </div>
                        </div>

                        <div className="relative flex py-1.5 items-center">
                          <div className="flex-grow border-t border-gray-950"></div>
                          <span className="flex-shrink mx-3 text-[9px] text-gray-500 font-mono uppercase bg-gray-900/40 px-1">Or provide URL link</span>
                          <div className="flex-grow border-t border-gray-950"></div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-gray-400 font-medium mb-1">Direct Video Stream URL</label>
                          <input
                            type="url"
                            value={initVideoUrl}
                            onChange={(e) => {
                              setInitVideoUrl(e.target.value);
                              if (e.target.value) {
                                setUploadedVideoFile(null); // URL supersedes file
                              }
                            }}
                            placeholder="E.g., https://www.w3schools.com/html/mov_bbb.mp4"
                            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-white focus:outline-none text-[11px]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-gray-400 font-medium mb-1">Video Display Title</label>
                          <input
                            type="text"
                            value={initVideoTitle}
                            onChange={(e) => setInitVideoTitle(e.target.value)}
                            placeholder="E.g., 2-Min Solution Overview"
                            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-white focus:outline-none text-[11px]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-gray-400 font-medium mb-1">Video Thumb Cover Link (Optional)</label>
                          <input
                            type="url"
                            value={initVideoThumb}
                            onChange={(e) => setInitVideoThumb(e.target.value)}
                            placeholder="E.g., Link to image banner"
                            className="w-full rounded-lg border border-gray-850 bg-gray-950 px-2.5 py-1.5 text-white focus:outline-none text-[11px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Key Deck Slide Name */}
                  <div className="space-y-4 p-4 rounded-xl bg-gray-900/40 border border-gray-900 shadow-inner flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-vp-purple block uppercase pb-1.5 border-b border-gray-950 mb-3">
                        📊 Pitch Slide Deck Catalog
                      </span>

                      <div className="space-y-3">
                        {/* Slide file input */}
                        <div className="relative border border-dashed border-gray-800 rounded-lg p-4 bg-gray-950 hover:border-vp-purple/50 transition duration-150 text-center cursor-pointer">
                          <input
                            type="file"
                            id="deck-upload-input"
                            accept=".pdf,application/pdf,.pptx,.key"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setUploadedDeckFile(file);
                                if (!initDeckName) {
                                  setInitDeckName(file.name);
                                }
                                showToast(`Slide deck "${file.name}" ready!`, 'success');
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          />
                          <div className="space-y-1">
                            <Upload className="mx-auto h-6 w-6 text-gray-400" />
                            <div className="text-[11px] text-gray-300 font-sans">
                              {uploadedDeckFile ? (
                                <span className="text-vp-purple font-semibold">
                                  Selected: {uploadedDeckFile.name}
                                </span>
                              ) : (
                                <span>Drag and drop presentation deck, or <span className="text-vp-purple underline">browse</span></span>
                              )}
                            </div>
                            <span className="text-[9px] text-gray-500 block">PDF, Keynote or PPTX formats supported</span>
                          </div>
                        </div>

                        <div className="relative flex py-1.5 items-center">
                          <div className="flex-grow border-t border-gray-950"></div>
                          <span className="flex-shrink mx-3 text-[9px] text-gray-500 font-mono uppercase bg-gray-900/40 px-1">Or enter manual name</span>
                          <div className="flex-grow border-t border-gray-950"></div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-gray-400 font-medium mb-1">Presentation Deck Document Name</label>
                          <input
                            type="text"
                            value={initDeckName}
                            onChange={(e) => setInitDeckName(e.target.value)}
                            placeholder="E.g., VerdantAI Seed Investor Pitch v1.4"
                            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-2.5 py-1.5 text-white focus:outline-none text-[11px]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="rounded-lg border border-dashed border-gray-800 p-3 bg-gray-950 text-center">
                        <FileText className="w-5 h-5 mx-auto text-gray-600 mb-1" />
                        <span className="text-[9px] text-gray-500 font-mono block">Document Link generates automatically upon publish</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-900">
                <button
                  type="button"
                  onClick={() => setIsCreatingFirst(false)}
                  className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-850 hover:bg-gray-800 text-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-vp-purple to-vp-indigo text-white font-semibold rounded-xl shadow-lg"
                >
                  Publish and Await Vetting
                </button>
              </div>
            </form>
          </div>
        )}

        {/* DEFAULT DASHBOARD VIEW */}
        {activeStartup && !isCreatingFirst ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT SPLIT COLUMN: Profile Details & Analytics (Grid span 7) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Profile Card Header Info */}
              <div className="rounded-2xl border border-gray-800 bg-gray-950/40 p-6 shadow-md relative">
                
                {/* Status indicator tag */}
                <div className="absolute top-6 right-6 flex items-center space-x-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    activeStartup.status === StartupStatus.APPROVED ? 'bg-emerald-500' :
                    activeStartup.status === StartupStatus.REJECTED ? 'bg-rose-500' : 'bg-amber-400 animate-pulse'
                  }`} />
                  <span className="text-[10px] font-mono font-bold uppercase text-gray-400">{activeStartup.status}</span>
                </div>

                {!isEditing ? (
                  <div>
                    <div className="flex items-center space-x-4 mb-5">
                      <img 
                        src={activeStartup.logoUrl} 
                        alt={activeStartup.companyName} 
                        className="w-14 h-14 rounded-xl object-cover border border-gray-800 bg-gray-900"
                      />
                      <div>
                        <h2 className="font-display font-extrabold text-xl text-white tracking-tight">{activeStartup.companyName}</h2>
                        <div className="flex items-center space-x-3 text-xs text-gray-500 mt-0.5">
                          <span className="text-vp-teal font-semibold">{activeStartup.industry}</span>
                          <span>•</span>
                          <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-0.5" /> {activeStartup.location}</span>
                          <span>•</span>
                          <span className="flex items-center"><Globe className="w-3.5 h-3.5 mr-0.5" /> {activeStartup.website}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-gray-300 leading-relaxed mb-6 italic">
                      "{activeStartup.description}"
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-gray-900/40 border border-gray-900 rounded-xl p-4 text-xs">
                      <div>
                        <span className="block text-[10px] text-gray-500 uppercase tracking-wide">Raise Target</span>
                        <span className="font-bold text-white text-sm">R{activeStartup.fundingGoal.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-500 uppercase tracking-wide">Equity Pool</span>
                        <span className="font-bold text-teal-400 text-sm">{activeStartup.equityOffered}%</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-500 uppercase tracking-wide">Traction Stage</span>
                        <span className="font-bold text-gray-300 text-sm">{activeStartup.revenueStage}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-500 uppercase tracking-wide">Team Members</span>
                        <span className="font-bold text-gray-300 text-sm">{activeStartup.teamMembers?.length} Operators</span>
                      </div>
                    </div>

                    {/* Team Members List */}
                    <div className="mt-4 text-[11px] text-gray-400">
                      <span className="font-medium text-gray-500">Core Team:</span> {activeStartup.teamMembers?.join(' • ')}
                    </div>

                    <div className="mt-6 flex justify-end">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-850 hover:bg-gray-800 text-xs font-semibold text-gray-200 flex items-center shadow-inner"
                      >
                        <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit Profile Parameters
                      </button>
                    </div>

                  </div>
                ) : (
                  <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs text-gray-300 mb-2">
                    <h3 className="font-display font-semibold text-sm text-white border-b border-gray-900 pb-2 mb-3">Modify Listing Matrix</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-500 font-medium mb-1">Company Name</label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 font-medium mb-1">Industry Vertical</label>
                        <input
                          type="text"
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-500 font-medium mb-1 font-mono">Profile Summary</label>
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white font-mono text-[11px]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-500 font-medium mb-1">Funding Target (ZAR - R)</label>
                        <input
                          type="number"
                          value={fundingGoal}
                          onChange={(e) => setFundingGoal(Number(e.target.value))}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 font-medium mb-1">Equity Offered (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={equityOffered}
                          onChange={(e) => setEquityOffered(Number(e.target.value))}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-gray-500 font-medium mb-1">Stage</label>
                        <input
                          type="text"
                          value={revenueStage}
                          onChange={(e) => setRevenueStage(e.target.value)}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-gray-500 font-medium mb-1">Website URL</label>
                        <input
                          type="text"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-500 font-medium mb-1">Traction Metrics</label>
                      <input
                        type="text"
                        value={currentTraction}
                        onChange={(e) => setCurrentTraction(e.target.value)}
                        className="w-full rounded-xl border border-gray-900 bg-gray-900 px-3 py-2 text-white"
                      />
                    </div>

                    <div className="flex justify-end space-x-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-850 text-gray-400"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-white font-semibold"
                      >
                        Commit Changes
                      </button>
                    </div>
                  </form>
                )}

              </div>

              {/* SECTION: Gemini AI Co-Pilot Optimizer */}
              <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-vp-teal/15 to-transparent blur-xl pointer-events-none" />
                
                <div className="flex items-center space-x-2 mb-4">
                  <Sparkles className="w-5 h-5 text-vp-teal animate-pulse" />
                  <h3 className="font-display font-bold text-base text-white">Gemini AI Venture Advisor</h3>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed mb-5">
                  Let Gemini analyze your current profile description and generate a high-converting VC-grade pitch summary, along with honest diagnostic critiques and structured roadmap targets.
                </p>

                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-8 space-y-3">
                    <div className="w-8 h-8 rounded-full border-2 border-vp-teal border-t-transparent animate-spin" />
                    <span className="text-[11px] text-gray-400 font-mono">Optimizing valuation metrics & re-authoring loops...</span>
                  </div>
                ) : aiResult ? (
                  <div className="space-y-4 border-t border-gray-900 pt-4 text-xs">
                    <div>
                      <h4 className="font-bold text-teal-400 uppercase tracking-wider text-[10px] mb-1">Proposed Elevator Pitch:</h4>
                      <p className="p-3 rounded-lg bg-gray-900/40 border border-gray-850 text-gray-200 leading-relaxed mb-1 italic">
                        "{aiResult.improvedPitch}"
                      </p>
                      <button
                        onClick={handleApplyAiPitch}
                        className="text-[10px] font-semibold text-vp-teal bg-vp-teal/10 hover:bg-vp-teal/20 px-2.5 py-1 rounded-md self-start border border-vp-teal/20"
                      >
                        Apply this Pitch as Profile Description
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div>
                        <h4 className="font-bold text-yellow-400 uppercase tracking-wider text-[10px] mb-1">VC Criticisms:</h4>
                        <div className="p-3 rounded-lg bg-gray-900/30 border border-gray-850 text-gray-400 leading-relaxed max-h-32 overflow-y-auto whitespace-pre-wrap">
                          {aiResult.feedback}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[10px] mb-1">Strategic Milestones:</h4>
                        <div className="p-3 rounded-lg bg-gray-900/30 border border-gray-850 text-gray-400 leading-relaxed max-h-32 overflow-y-auto whitespace-pre-wrap">
                          {aiResult.strategy}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => setAiResult(null)}
                        className="text-[10px] text-gray-500 hover:text-white"
                      >
                        Reset Analysis
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleRunAiEnhancer}
                    className="w-full rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo py-2.5 text-xs font-semibold text-white flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <Sparkles className="w-4 h-4 text-vp-teal" />
                    <span>Run Gemini AI Pitch Optimization</span>
                  </button>
                )}
              </div>

              {/* CORE UPLOAD SYSTEMS (Pitch Videos and Presentation PDFs) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Micro block 1: Pitch Video Upload */}
                <div className="rounded-2xl border border-gray-800 bg-gray-950 p-5 shadow">
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <div className="flex items-center space-x-2 text-white font-bold">
                      <Video className="w-4 h-4 text-vp-teal" />
                      <span>3-Min Pitch Videos ({activeVideos.length})</span>
                    </div>
                    <button
                      onClick={() => setShowUploadVideo(!showUploadVideo)}
                      className="text-xs p-1 text-vp-teal hover:underline"
                    >
                      {showUploadVideo ? 'Hide' : 'Add Video'}
                    </button>
                  </div>

                  {showUploadVideo ? (
                    <form onSubmit={handleAddVideo} className="space-y-3 text-[11px] text-gray-300">
                      <div>
                        <label className="block text-gray-400 mb-0.5">Presentation Title *</label>
                        <input
                          type="text"
                          required
                          value={newVideoTitle}
                          onChange={(e) => setNewVideoTitle(e.target.value)}
                          placeholder="Lekker Solar - Powering Homes Alike"
                          className="w-full rounded-lg border border-gray-900 bg-gray-950 py-1.5 px-2.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 mb-0.5">Video Loop absolute MP4 URL *</label>
                        <input
                          type="text"
                          required
                          value={newVideoUrl}
                          onChange={(e) => setNewVideoUrl(e.target.value)}
                          placeholder="e.g. https://assets.mixkit.co/videos/preview/..."
                          className="w-full rounded-lg border border-gray-900 bg-gray-900 py-1.5 px-2.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 mb-0.5">Thumbnail Cover Image URL</label>
                        <input
                          type="text"
                          value={newVideoThumb}
                          onChange={(e) => setNewVideoThumb(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full rounded-lg border border-gray-900 bg-gray-900 py-1.5 px-2.5 text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-vp-purple hover:bg-vp-violet text-white py-1.5 font-bold transition-all"
                      >
                        Upload and Await review
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-2 mt-2 max-h-48 overflow-y-auto">
                      {activeVideos.length > 0 ? (
                        activeVideos.map(vid => (
                          <div 
                            key={vid.id}
                            className="p-2.5 rounded-xl border border-gray-900 bg-gray-900/40 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center space-x-2 max-w-xs overflow-hidden">
                              <div className="w-8 h-8 rounded bg-gray-950 shrink-0 border border-gray-800 flex items-center justify-center font-mono font-bold text-[10px] text-vp-teal">
                                MP4
                              </div>
                              <div className="truncate">
                                <span className="block font-semibold text-white leading-tight truncate">{vid.title}</span>
                                <span className="text-[9px] text-gray-500">Duration: 3 mins max</span>
                              </div>
                            </div>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                              vid.status === StartupStatus.APPROVED ? 'bg-emerald-900/45 text-emerald-400' : 'bg-amber-900/45 text-amber-400'
                            }`}>{vid.status}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-[11px] text-gray-500 py-6 text-center border border-dashed border-gray-900 rounded-xl">
                          No pitch videos attached yet.
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* Micro block 2: Pitch Presentation PDFs */}
                <div className="rounded-2xl border border-gray-800 bg-gray-950 p-5 shadow">
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <div className="flex items-center space-x-2 text-white font-bold">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span>Pitch Deck PDF ({activeDecks.length})</span>
                    </div>
                    <button
                      onClick={() => setShowUploadDeck(!showUploadDeck)}
                      className="text-xs p-1 text-indigo-400 hover:underline"
                    >
                      {showUploadDeck ? 'Hide' : 'Add PDF'}
                    </button>
                  </div>

                  {showUploadDeck ? (
                    <form onSubmit={handleAddDeck} className="space-y-3 text-[11px] text-gray-300">
                      <div>
                        <label className="block text-gray-400 mb-0.5">Presentation Deck File Name *</label>
                        <input
                          type="text"
                          required
                          value={newDeckName}
                          onChange={(e) => setNewDeckName(e.target.value)}
                          placeholder="LekkerSolar_PitchDeck_2026.pdf"
                          className="w-full rounded-lg border border-gray-900 bg-gray-950 py-1.5 px-2.5 text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white py-1.5 font-bold transition-all"
                      >
                        Upload Deck (PDF Simulator)
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-2 mt-2 max-h-48 overflow-y-auto">
                      {activeDecks.length > 0 ? (
                        activeDecks.map(deck => (
                          <div 
                            key={deck.id}
                            className="p-2.5 rounded-xl border border-gray-900 bg-gray-900/40 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center space-x-2 max-w-xs overflow-hidden">
                              <div className="w-8 h-8 rounded bg-gray-950 shrink-0 border border-gray-800 flex items-center justify-center font-mono font-bold text-[10px] text-red-400">
                                PDF
                              </div>
                              <div className="truncate">
                                <span className="block font-semibold text-white leading-tight truncate">{deck.deckName}</span>
                                <span className="text-[9px] text-gray-500">Auto generated interactive preview</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-900/40 px-1.5 py-0.5 rounded">Active</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-[11px] text-gray-500 py-6 text-center border border-dashed border-gray-900 rounded-xl">
                          No document decks attached yet.
                        </div>
                      )}
                    </div>
                  )}

                </div>

              </div>

            </div>

            {/* RIGHT SPLIT COLUMN: Realtime Messages Box & Metric views (Grid span 5) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Core Analytics overview panel */}
              <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 shadow">
                <div className="flex items-center space-x-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-vp-teal" />
                  <h3 className="font-display font-bold text-base text-white">Startup Diagnostic Analytics</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/20 text-center">
                    <span className="block text-gray-500">Venture Views</span>
                    <strong className="block text-white text-2xl mt-1 tracking-tight">{activeStartupViews}</strong>
                    <span className="text-[9px] text-teal-400 mt-1 block">▲ 14% this week</span>
                  </div>

                  <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/20 text-center">
                    <span className="block text-gray-500">Angels Saves</span>
                    <strong className="block text-white text-2xl mt-1 tracking-tight">{activeStartupSaves}</strong>
                    <span className="text-[9px] text-purple-400 mt-1 block">Active Watchlists</span>
                  </div>
                </div>
              </div>

              {/* Direct Investor Connection Messages */}
              <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 shadow flex flex-col h-[400px]">
                
                <div className="flex items-center space-x-2 mb-4">
                  <MessageSquare className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-display font-bold text-base text-white">Investor Inquiries ({uniqueThreadUsers.length})</h3>
                </div>

                {uniqueThreadUsers.length > 0 ? (
                  <div className="flex-1 flex gap-4 min-h-0 text-xs">
                    
                    {/* Thread partners selector rail */}
                    <div className="w-24 border-r border-gray-900 pr-2 overflow-y-auto space-y-1">
                      {uniqueThreadUsers.map(partnerId => {
                        const isCurrent = activeThreadUserId === partnerId;
                        return (
                          <button
                            key={partnerId}
                            onClick={() => setActiveThreadUserId(partnerId)}
                            className={`w-full text-left p-1.5 rounded-lg text-[10px] truncate block ${
                              isCurrent ? 'bg-vp-purple text-white shadow-inner font-semibold' : 'hover:bg-gray-900 text-gray-400'
                            }`}
                          >
                            👤 User {partnerId.substring(5, 10)}
                          </button>
                        );
                      })}
                    </div>

                    {/* Chat Content Panel */}
                    <div className="flex-1 flex flex-col justify-between min-h-0">
                      {activeThreadUserId ? (
                        <>
                          <div className="flex-1 overflow-y-auto space-y-2.5 pb-2 pr-1">
                            {activeThread.map(msg => {
                              const isMe = msg.senderId === currentUser.id;
                              return (
                                <div 
                                  key={msg.id}
                                  className={`p-2.5 rounded-xl max-w-[85%] border ${
                                    isMe 
                                      ? 'bg-vp-purple/20 border-vp-purple/40 self-end ml-auto text-gray-300' 
                                      : 'bg-gray-900/40 border-gray-850 text-gray-400'
                                  }`}
                                >
                                  <p className="leading-relaxed whitespace-pre-line text-[11px]">{msg.text}</p>
                                  <span className="block text-[8px] text-gray-500 text-right mt-1.5">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Reply submission form */}
                          <form onSubmit={handleSendReply} className="flex gap-2 pt-2 border-t border-gray-900">
                            <input
                              type="text"
                              required
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Draft your query reply..."
                              className="flex-1 rounded-xl border border-gray-900 bg-gray-900 py-1.5 px-2.5 text-white placeholder-gray-500"
                            />
                            <button
                              type="submit"
                              className="p-1 px-3 bg-vp-teal hover:bg-teal-700 text-white rounded-xl shadow-lg flex items-center"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </form>
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-gray-500 text-center">
                          Select an active investor thread to reply.
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className="text-[11px] text-gray-500 py-16 text-center border border-dashed border-gray-900 rounded-2xl flex-1 flex flex-col justify-center">
                    No active investor conversation threads logged.
                  </div>
                )}

              </div>

            </div>

          </div>
        ) : !isCreatingFirst ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-950 p-12 text-center max-w-md mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-vp-purple/20 to-transparent blur-xl" />
            
            <Laptop className="w-12 h-12 text-vp-teal mx-auto mb-4 float-slow" />
            <h2 className="font-display font-bold text-lg text-white mb-2">No Verified Startup Listings Yet</h2>
            <p className="text-xs text-gray-400 mb-6 leading-relaxed">Publish a business proposal outline detailing traction and raise targets. Once approved by admins, write your 3-minute video summations!</p>
            <button
              onClick={() => setIsCreatingFirst(true)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo text-xs font-bold text-white shadow-lg shadow-vp-purple/25"
            >
              Publish Startup Listing
            </button>
          </div>
        ) : null}

      </div>
    </div>
  );
};
