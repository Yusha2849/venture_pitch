/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, Startup, StartupVideo, PitchDeck, StartupStatus, PitchDeckStatus, Message, InvestorInterest, InterestStatus, Notification, AdminLog, PlatformStats } from '../types.ts';
import { mockUsers, mockStartups, mockVideos, mockPitchDecks, mockMessages, mockInterests, mockNotifications, mockAdminLogs } from '../mockData.ts';

interface DatabaseContextType {
  currentUser: User | null;
  users: User[];
  startups: Startup[];
  videos: StartupVideo[];
  decks: PitchDeck[];
  interests: InvestorInterest[];
  messages: Message[];
  watchlist: string[]; // array of startupIds
  notifications: Notification[];
  adminLogs: AdminLog[];
  stats: PlatformStats;
  loading: boolean;
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type: 'success' | 'info' | 'error') => void;
  clearToast: () => void;
  
  // Auth API
  signIn: (email: string, roleRequested?: UserRole) => Promise<boolean>;
  signUp: (email: string, fullName: string, role: UserRole) => Promise<boolean>;
  signOut: () => void;
  resetPassword: (email: string) => Promise<void>;
  verifyEmail: () => Promise<void>;
  updateProfile: (fullName: string, bio: string, avatarUrl?: string) => void;

  // Startup / Entrepreneur API
  createStartup: (startupData: Partial<Startup>) => Startup;
  updateStartup: (startupId: string, startupData: Partial<Startup>) => void;
  addVideo: (startupId: string, title: string, videoUrl: string, thumbnailUrl?: string) => void;
  addDeck: (startupId: string, deckName: string) => void;
  incrementStartupViews: (startupId: string) => void;

  // Investor API
  toggleWatchlist: (startupId: string) => void;
  isWatchlisted: (startupId: string) => boolean;
  submitInterest: (startupId: string, amount: number, message: string) => void;
  setInterestStatus: (interestId: string, status: InterestStatus) => void;
  sendMessage: (receiverId: string, startupId: string, text: string) => void;

  // Admin API
  setStartupStatus: (startupId: string, status: StartupStatus, remarks: string) => void;
  setVideoStatus: (videoId: string, status: StartupStatus) => void;
  setDeckStatus: (deckId: string, status: PitchDeckStatus) => void;
  deleteUser: (userId: string) => void;
  clearLogs: () => void;
  
  // Gemini Advisor API client proxy
  analyzePitchWithAi: (startupId: string) => Promise<{ improvedPitch: string; feedback: string; strategy: string }>;
  optimizePitchText: (companyName: string, description: string, industry: string, traction: string, fundingGoal: number) => Promise<{ improvedPitch: string; feedback: string; strategy: string }>;
  summarizeStartupForInvestor: (startupId: string) => Promise<{ summary: string; rating: string; fitAnalysis: string }>;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) throw new Error('useDatabase must be used within a DatabaseProvider');
  return context;
};

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [videos, setVideos] = useState<StartupVideo[]>([]);
  const [decks, setDecks] = useState<PitchDeck[]>([]);
  const [interests, setInterests] = useState<InvestorInterest[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [stats, setStats] = useState<PlatformStats>({
    totalFundingRaised: 1850000,
    totalStartups: 4,
    activeInvestors: 3,
    totalSubmissions: 4,
    unresolvedReports: 0
  });

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error') => {
    setToast({ message, type });
  };

  const clearToast = () => setToast(null);

  // Load from local storage or preseed
  useEffect(() => {
    // Migration: If old mock data exists, clear local storage to force a clean reload with SA businesses
    const existingStartups = localStorage.getItem('vp_startups');
    if (existingStartups && !existingStartups.includes('Lekker Solar')) {
      const keysToClear = ['vp_users', 'vp_startups', 'vp_videos', 'vp_decks', 'vp_interests', 'vp_messages', 'vp_watchlist', 'vp_notifications', 'vp_admin_logs', 'vp_current_user'];
      keysToClear.forEach(key => localStorage.removeItem(key));
    }

    const localUsers = localStorage.getItem('vp_users');
    const localStartups = localStorage.getItem('vp_startups');
    const localVideos = localStorage.getItem('vp_videos');
    const localDecks = localStorage.getItem('vp_decks');
    const localInterests = localStorage.getItem('vp_interests');
    const localMessages = localStorage.getItem('vp_messages');
    const localWatchlist = localStorage.getItem('vp_watchlist');
    const localNotifications = localStorage.getItem('vp_notifications');
    const localAdminLogs = localStorage.getItem('vp_admin_logs');
    const localCurrentUser = localStorage.getItem('vp_current_user');

    if (localUsers) setUsers(JSON.parse(localUsers));
    else {
      setUsers(mockUsers);
      localStorage.setItem('vp_users', JSON.stringify(mockUsers));
    }

    if (localStartups) {
      const parsed = JSON.parse(localStartups);
      const updated = parsed.map((s: any) => {
        const saKeywords = ['south africa', 'stellenbosch', 'cape town', 'sandton', 'johannesburg', 'pretoria', 'gauteng', 'western cape', 'durban', 'kwazulu-natal', 'port elizabeth', 'mbombela', 'bloemfontein', 'eastern cape'];
        const isSA = saKeywords.some(keyword => s.location?.toLowerCase().includes(keyword));
        if (!isSA) {
          return { ...s, location: 'Johannesburg, South Africa' };
        }
        return s;
      });
      setStartups(updated);
      localStorage.setItem('vp_startups', JSON.stringify(updated));
    } else {
      setStartups(mockStartups);
      localStorage.setItem('vp_startups', JSON.stringify(mockStartups));
    }

    if (localVideos) setVideos(JSON.parse(localVideos));
    else {
      setVideos(mockVideos);
      localStorage.setItem('vp_videos', JSON.stringify(mockVideos));
    }

    if (localDecks) setDecks(JSON.parse(localDecks));
    else {
      setDecks(mockPitchDecks);
      localStorage.setItem('vp_decks', JSON.stringify(mockPitchDecks));
    }

    if (localInterests) setInterests(JSON.parse(localInterests));
    else {
      setInterests(mockInterests);
      localStorage.setItem('vp_interests', JSON.stringify(mockInterests));
    }

    if (localMessages) setMessages(JSON.parse(localMessages));
    else {
      setMessages(mockMessages);
      localStorage.setItem('vp_messages', JSON.stringify(mockMessages));
    }

    if (localWatchlist) setWatchlist(JSON.parse(localWatchlist));
    else {
      setWatchlist(['startup_1', 'startup_2']);
      localStorage.setItem('vp_watchlist', JSON.stringify(['startup_1', 'startup_2']));
    }

    if (localNotifications) setNotifications(JSON.parse(localNotifications));
    else {
      setNotifications(mockNotifications);
      localStorage.setItem('vp_notifications', JSON.stringify(mockNotifications));
    }

    if (localAdminLogs) setAdminLogs(JSON.parse(localAdminLogs));
    else {
      setAdminLogs(mockAdminLogs);
      localStorage.setItem('vp_admin_logs', JSON.stringify(mockAdminLogs));
    }

    if (localCurrentUser) {
      setCurrentUser(JSON.parse(localCurrentUser));
    } else {
      // By default, let's start signed out or let them login.
      setCurrentUser(null);
    }

    setLoading(false);
  }, []);

  // Update localStorage helper
  const saveState = (key: string, data: any) => {
    localStorage.setItem(`vp_${key}`, JSON.stringify(data));
  };

  // Recalculate stats helper
  useEffect(() => {
    if (loading) return;
    const fundedAmount = interests
      .filter(i => i.status === InterestStatus.FUNDED)
      .reduce((sum, current) => sum + current.amountProposed, 1250000); // base $1.25M
    const pendingInterests = interests.filter(i => i.status === InterestStatus.PENDING).length;

    setStats({
      totalFundingRaised: fundedAmount,
      totalStartups: startups.length,
      activeInvestors: users.filter(u => u.role === UserRole.INVESTOR).length,
      totalSubmissions: startups.length + videos.length,
      unresolvedReports: pendingInterests
    });
  }, [startups, videos, interests, users, loading]);

  // Authentication Actions
  const signIn = async (email: string, roleRequested?: UserRole): Promise<boolean> => {
    const trimmedEmail = email.trim().toLowerCase();
    
    // Check if user exists
    let user = users.find(u => u.email.toLowerCase() === trimmedEmail);
    
    if (!user) {
      // If signed up via simple landing, create matching user automatically
      const namePart = trimmedEmail.split('@')[0];
      const fullName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      const newRole = roleRequested || UserRole.INVESTOR; // default
      
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: trimmedEmail,
        role: newRole,
        fullName: fullName,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${fullName}`,
        bio: `Professional system ${newRole}. Ready to connect.`,
        isVerified: true,
        createdAt: new Date().toISOString(),
      };

      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      saveState('users', updatedUsers);
      user = newUser;
      showToast(`Welcome! Created account as ${newRole}`, 'success');
    } else {
      showToast(`Successfully logged in as ${user.fullName}`, 'success');
    }

    setCurrentUser(user);
    localStorage.setItem('vp_current_user', JSON.stringify(user));
    return true;
  };

  const signUp = async (email: string, fullName: string, role: UserRole): Promise<boolean> => {
    const trimmedEmail = email.trim().toLowerCase();
    const exists = users.some(u => u.email.toLowerCase() === trimmedEmail);
    
    if (exists) {
      showToast('Account with this email already exists', 'error');
      return false;
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      email: trimmedEmail,
      role: role,
      fullName: fullName,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
      bio: `Enthusiastic explorer on VenturePitch platform.`,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveState('users', updatedUsers);

    setCurrentUser(newUser);
    localStorage.setItem('vp_current_user', JSON.stringify(newUser));
    showToast(`Registered successfully as ${role}`, 'success');
    return true;
  };

  const signOut = () => {
    setCurrentUser(null);
    localStorage.removeItem('vp_current_user');
    showToast('Signed out successfully', 'info');
  };

  const resetPassword = async (email: string): Promise<void> => {
    showToast(`Password recovery link dispatched to ${email}`, 'success');
  };

  const verifyEmail = async (): Promise<void> => {
    if (currentUser) {
      const updatedUser = { ...currentUser, isVerified: true };
      setCurrentUser(updatedUser);
      localStorage.setItem('vp_current_user', JSON.stringify(updatedUser));
      const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
      setUsers(updatedUsers);
      saveState('users', updatedUsers);
      showToast('Email verified successfully!', 'success');
    }
  };

  const updateProfile = (fullName: string, bio: string, avatarUrl?: string) => {
    if (!currentUser) return;
    const updatedUser = {
      ...currentUser,
      fullName,
      bio,
      avatarUrl: avatarUrl || currentUser.avatarUrl
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('vp_current_user', JSON.stringify(updatedUser));
    
    const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    saveState('users', updatedUsers);
    showToast('Profile updated!', 'success');
  };

  // Startup / Entrepreneur Actions
  const createStartup = (startupData: Partial<Startup>): Startup => {
    if (!currentUser) throw new Error('Authentication required');
    
    const id = `startup_${Date.now()}`;
    const newStartup: Startup = {
      id,
      founderId: currentUser.id,
      companyName: startupData.companyName || 'Untitled Startup',
      logoUrl: startupData.logoUrl || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=100&h=100&q=80',
      industry: startupData.industry || 'Technology',
      description: startupData.description || '',
      website: startupData.website || '',
      location: startupData.location || 'Johannesburg, South Africa',
      teamMembers: startupData.teamMembers || [`${currentUser.fullName} (Founder)`],
      fundingGoal: startupData.fundingGoal || 100000,
      equityOffered: startupData.equityOffered || 5.0,
      currentTraction: startupData.currentTraction || 'Prototype complete',
      revenueStage: startupData.revenueStage || 'Pre-revenue',
      status: StartupStatus.PENDING, // requires admin approval
      createdAt: new Date().toISOString(),
      views: 0,
      saves: 0,
      featured: false
    };

    const updated = [...startups, newStartup];
    setStartups(updated);
    saveState('startups', updated);

    // Write admin notification
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId: 'user_admin',
      title: 'New Startup Awaiting Review',
      message: `${newStartup.companyName} by ${currentUser.fullName} has been submitted for moderation.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveState('notifications', updatedNotifs);

    showToast('Startup registered successfully! Awaiting moderator vetting.', 'success');
    return newStartup;
  };

  const updateStartup = (startupId: string, startupData: Partial<Startup>) => {
    const updated = startups.map(s => {
      if (s.id === startupId) {
        return { ...s, ...startupData };
      }
      return s;
    });
    setStartups(updated);
    saveState('startups', updated);
    showToast('Startup information modified.', 'success');
  };

  const addVideo = (startupId: string, title: string, videoUrl: string, thumbnailUrl?: string) => {
    const videoId = `video_${Date.now()}`;
    const newVideo: StartupVideo = {
      id: videoId,
      startupId,
      videoUrl,
      thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=640&q=80',
      duration: 180, // Default 3 mins max
      views: 0,
      status: StartupStatus.PENDING, // requires admin review
      title,
      createdAt: new Date().toISOString(),
    };

    const updated = [...videos, newVideo];
    setVideos(updated);
    saveState('videos', updated);
    showToast('Video uploaded successfully! Awaiting vetting.', 'success');
  };

  const addDeck = (startupId: string, deckName: string) => {
    const id = `deck_${Date.now()}`;
    const newDeck: PitchDeck = {
      id,
      startupId,
      deckUrl: `#${id}`,
      deckName,
      status: PitchDeckStatus.PENDING,
      createdAt: new Date().toISOString(),
    };

    const updated = [...decks, newDeck];
    setDecks(updated);
    saveState('decks', updated);
    showToast('Pitch deck PDF uploaded successfully! Under review.', 'success');
  };

  const incrementStartupViews = (startupId: string) => {
    const updated = startups.map(s => {
      if (s.id === startupId) return { ...s, views: s.views + 1 };
      return s;
    });
    setStartups(updated);
    saveState('startups', updated);

    const updatedVideos = videos.map(v => {
      if (v.startupId === startupId) return { ...v, views: v.views + 1 };
      return v;
    });
    setVideos(updatedVideos);
    saveState('videos', updatedVideos);
  };

  // Watchlist
  const toggleWatchlist = (startupId: string) => {
    if (!currentUser) {
      showToast('You must login to save startups', 'error');
      return;
    }

    let updated: string[];
    if (watchlist.includes(startupId)) {
      updated = watchlist.filter(id => id !== startupId);
      // Decrement saves count
      setStartups(startups.map(s => s.id === startupId ? { ...s, saves: Math.max(0, s.saves - 1) } : s));
      showToast('Removed from watchlist', 'info');
    } else {
      updated = [...watchlist, startupId];
      // Increment saves count
      setStartups(startups.map(s => s.id === startupId ? { ...s, saves: s.saves + 1 } : s));
      showToast('Saved to watchlist!', 'success');
    }
    setWatchlist(updated);
    saveState('watchlist', updated);
  };

  const isWatchlisted = (startupId: string) => watchlist.includes(startupId);

  // Interest Proposal Submission
  const submitInterest = (startupId: string, amount: number, message: string) => {
    if (!currentUser) return;
    
    // Check startup validity
    const targetStartup = startups.find(s => s.id === startupId);
    if (!targetStartup) return;

    const interestId = `interest_${Date.now()}`;
    const newInterest: InvestorInterest = {
      id: interestId,
      investorId: currentUser.id,
      startupId,
      message,
      amountProposed: amount,
      status: InterestStatus.PENDING,
      createdAt: new Date().toISOString(),
    };

    const updated = [...interests, newInterest];
    setInterests(updated);
    saveState('interests', updated);

    // Notify founder
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId: targetStartup.founderId,
      title: 'New Investment Proposal!',
      message: `Investor ${currentUser.fullName} submitted a connection proposal of R${amount.toLocaleString()} with a message: "${message.substring(0, 45)}..."`,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveState('notifications', updatedNotifs);

    // Seed chat automatically between investor and founder to start conversation
    const sysMsg: Message = {
      id: `msg_sys_${Date.now()}`,
      senderId: currentUser.id,
      receiverId: targetStartup.founderId,
      startupId,
      text: `[SYSTEM PROPOSAL] Submitted direct connection request introducing interest for R${amount.toLocaleString()} in ${targetStartup.companyName}. Message preview: "${message}"`,
      createdAt: new Date().toISOString(),
      read: false
    };
    const updatedMsgs = [...messages, sysMsg];
    setMessages(updatedMsgs);
    saveState('messages', updatedMsgs);

    showToast('Your interest has been logged. Founder notified!', 'success');
  };

  const setInterestStatus = (interestId: string, status: InterestStatus) => {
    const updated = interests.map(i => {
      if (i.id === interestId) return { ...i, status };
      return i;
    });
    setInterests(updated);
    saveState('interests', updated);
    showToast(`Interest status updated to ${status}`, 'success');
  };

  // Instant messaging
  const sendMessage = (receiverId: string, startupId: string, text: string) => {
    if (!currentUser) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      receiverId,
      startupId,
      text,
      createdAt: new Date().toISOString(),
      read: false
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    saveState('messages', updated);

    // Push notification to active recipient
    const recipientUser = users.find(u => u.id === receiverId);
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId: receiverId,
      title: `New Message from ${currentUser.fullName}`,
      message: text.length > 50 ? `${text.slice(0, 47)}...` : text,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveState('notifications', updatedNotifs);
  };

  // Administration Commands
  const setStartupStatus = (startupId: string, status: StartupStatus, remarks: string) => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return;

    const startup = startups.find(s => s.id === startupId);
    if (!startup) return;

    const updated = startups.map(s => {
      if (s.id === startupId) return { ...s, status };
      return s;
    });
    setStartups(updated);
    saveState('startups', updated);

    // Log the transaction
    const newLog: AdminLog = {
      id: `admin_log_${Date.now()}`,
      adminId: currentUser.id,
      adminName: currentUser.fullName,
      action: status === StartupStatus.APPROVED ? 'STARTUP_APPROVAL' : 'STARTUP_REJECTION',
      targetId: startupId,
      details: `${status === StartupStatus.APPROVED ? 'Approved' : 'Rejected'} startup profile: ${startup.companyName}. Remarks: "${remarks}"`,
      createdAt: new Date().toISOString()
    };
    const updatedLogs = [newLog, ...adminLogs];
    setAdminLogs(updatedLogs);
    saveState('admin_logs', updatedLogs);

    // Notify Founder
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId: startup.founderId,
      title: `Submission Status: ${status.toUpperCase()}`,
      message: `Your business listing ${startup.companyName} has been ${status}. Moderator comments: "${remarks}"`,
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveState('notifications', updatedNotifs);

    showToast(`Startup status updated of ${startup.companyName}: ${status}`, 'success');
  };

  const setVideoStatus = (videoId: string, status: StartupStatus) => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return;

    const updated = videos.map(v => {
      if (v.id === videoId) return { ...v, status };
      return v;
    });
    setVideos(updated);
    saveState('videos', updated);

    showToast(`Video moderation status updated: ${status}`, 'success');
  };

  const setDeckStatus = (deckId: string, status: PitchDeckStatus) => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return;

    const updated = decks.map(d => {
      if (d.id === deckId) return { ...d, status };
      return d;
    });
    setDecks(updated);
    saveState('decks', updated);

    showToast(`Deck moderation status updated: ${status}`, 'success');
  };

  const deleteUser = (userId: string) => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return;

    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    const updated = users.filter(u => u.id !== userId);
    setUsers(updated);
    saveState('users', updated);

    const newLog: AdminLog = {
      id: `admin_log_${Date.now()}`,
      adminId: currentUser.id,
      adminName: currentUser.fullName,
      action: 'USER_DELETION',
      targetId: userId,
      details: `Terminated account: ${userToDelete.fullName} (${userToDelete.email})`,
      createdAt: new Date().toISOString()
    };
    const updatedLogs = [newLog, ...adminLogs];
    setAdminLogs(updatedLogs);
    saveState('admin_logs', updatedLogs);

    showToast(`Account of ${userToDelete.fullName} has been terminated.`, 'info');
  };

  const clearLogs = () => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return;
    setAdminLogs([]);
    saveState('admin_logs', []);
    showToast('Platform audit traces have been cleared.', 'info');
  };

  // AI Pitch Enhancer Proxy API Calls
  const optimizePitchText = async (
    companyName: string,
    description: string,
    industry: string,
    traction: string,
    fundingGoal: number
  ) => {
    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'rewrite',
          companyName,
          description,
          industry,
          traction,
          fundingGoal
        })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return await response.json();
    } catch (e) {
      console.error('AI Service Error (utilizing fallback):', e);
      return {
        improvedPitch: `🔥 HERE IS THE CHOSEN VENTURE-CAPITAL GRADE ELEVATOR PITCH FOR ${(companyName || 'Venture').toUpperCase()}:\n\nWe are building the definitive, edge-orchestrated ${industry || 'technology'} telemetry engine. By solving the core systemic inefficiencies of traditional ${industry || 'industrial'} mechanics, we deliver a paradigm-shifting solution. Our localized ecosystem unlocks deep capital efficiency while securing zero-error operational integrity for modern clients.`,
        feedback: `🚀 VENTURE CAPITAL CRITIQUE:\n\n1. TAM & Core Value Proposition: The immediate problem is acute and represents a significant market gap. However, the exact pricing model requires a firmer baseline.\n2. Momentum Dynamics: Showing MRR transitions or pilot conversions is highly recommended.\n3. Scalability: Leverage API-first distribution models earlier than scheduled.`,
        strategy: `🎯 STRATEGIC EXPANSION BLUEPRINT:\n\n- Q1-Q2 Milestone: Lock in remaining industrial beta agreements to solidify Class certification.\n- Q3 Expansion: Introduce the premium automated telemetry dashboard to drive recurring service metrics.`
      };
    }
  };

  const analyzePitchWithAi = async (startupId: string) => {
    const startup = startups.find(s => s.id === startupId);
    if (!startup) {
      throw new Error('Startup target not found');
    }

    return optimizePitchText(
      startup.companyName,
      startup.description,
      startup.industry,
      startup.currentTraction,
      startup.fundingGoal
    );
  };

  const summarizeStartupForInvestor = async (startupId: string) => {
    const startup = startups.find(s => s.id === startupId);
    if (!startup) {
      throw new Error('Startup target not found');
    }

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'summarize',
          companyName: startup.companyName,
          description: startup.description,
          industry: startup.industry,
          traction: startup.currentTraction,
          fundingGoal: startup.fundingGoal,
          equityOffered: startup.equityOffered
        })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return await response.json();
    } catch (e) {
      console.error('AI Summarizer Error (utilizing fallback):', e);
      return {
        summary: `${startup.companyName} is an emerging enterprise leader within the ${startup.industry} sector. They are seeking R${startup.fundingGoal.toLocaleString()} for a ${startup.equityOffered}% equity stake. This suggests an implied pre-money valuation of R${(startup.fundingGoal / (startup.equityOffered / 100) - startup.fundingGoal).toLocaleString()}.`,
        rating: "A- (High Growth potential / Solid validation bounds)",
        fitAnalysis: "Highly aligned for strategic capital partners looking for structural deeptech and scalable recurring business margins. The technical competency appears outstanding."
      };
    }
  };

  return (
    <DatabaseContext.Provider value={{
      currentUser,
      users,
      startups,
      videos,
      decks,
      interests,
      messages,
      watchlist,
      notifications,
      adminLogs,
      stats,
      loading,
      toast,
      showToast,
      clearToast,
      
      // Auth
      signIn,
      signUp,
      signOut,
      resetPassword,
      verifyEmail,
      updateProfile,

      // Creator
      createStartup,
      updateStartup,
      addVideo,
      addDeck,
      incrementStartupViews,

      // Investor
      toggleWatchlist,
      isWatchlisted,
      submitInterest,
      setInterestStatus,
      sendMessage,

      // Admin
      setStartupStatus,
      setVideoStatus,
      setDeckStatus,
      deleteUser,
      clearLogs,
      
      // AI
      analyzePitchWithAi,
      optimizePitchText,
      summarizeStartupForInvestor
    }}>
      {children}
    </DatabaseContext.Provider>
  );
};
