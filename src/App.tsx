/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext.tsx';
import { UserRole, Startup } from './types.ts';
import { LandingPage } from './components/LandingPage.tsx';
import { EntrepreneurDashboard } from './components/EntrepreneurDashboard.tsx';
import { InvestorDashboard } from './components/InvestorDashboard.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { LiveToast } from './components/LiveToast.tsx';
import { LogIn, LogOut, LayoutDashboard, Compass, Sparkles, BookOpen, User, Flame, KeyRound } from 'lucide-react';

const PrimaryAppContent: React.FC = () => {
  const { currentUser, signOut, showToast } = useDatabase();
  
  // Navigation Routing States
  // 'landing' | 'explore' | 'dashboard'
  const [activeTab, setActiveTab] = useState<'landing' | 'explore' | 'dashboard'>('landing');
  
  // Auth Gates
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Interactive selected startup context (for Investor detail view overlay)
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);

  // Monitor user state to direct to dashboard upon authentication / restore
  const [prevUserId, setPrevUserId] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser && currentUser.id !== prevUserId) {
      setActiveTab('dashboard');
      setSelectedStartup(null);
    }
    setPrevUserId(currentUser ? currentUser.id : null);
  }, [currentUser, prevUserId]);

  const triggerOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleSignOutClick = () => {
    signOut();
    setActiveTab('landing');
    setSelectedStartup(null);
  };

  const navigateToDashboard = () => {
    if (!currentUser) {
      triggerOpenAuth('signin');
      return;
    }
    setActiveTab('dashboard');
  };

  const handleSelectStartupFromLanding = (startup: Startup) => {
    if (!currentUser) {
      showToast('Please sign in as an Angel Investor to view advanced slides & details!', 'info');
      triggerOpenAuth('signin');
      return;
    }
    if (currentUser.role === UserRole.ENTREPRENEUR) {
      showToast('Entrepreneur accounts can view metrics on their own Pitch boards. Standard explorer requires Investor profile!', 'info');
      return;
    }
    setSelectedStartup(startup);
    setActiveTab('explore');
  };

  return (
    <div className="relative min-h-screen bg-vp-navy flex flex-col selection:bg-vp-purple selection:text-white">
      
      {/* GLOBAL FLOATING NAVIGATION RAIL */}
      <nav className="fixed inset-x-0 top-0 z-40 bg-vp-navy/65 backdrop-blur-md border-b border-white/5 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand Brandings */}
          <div 
            onClick={() => { setActiveTab('landing'); setSelectedStartup(null); }}
            className="flex items-center space-x-2.5 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-vp-purple to-vp-teal flex items-center justify-center font-display font-extrabold text-white text-base shadow-lg shadow-vp-purple/20">
              V
            </div>
            <div>
              <span className="font-display font-bold text-sm tracking-tight text-white block">VenturePitch</span>
              <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase block">Angel Hub Console</span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-1 sm:space-x-2.5 text-xs text-gray-300">
            
            <button
              onClick={() => { setActiveTab('landing'); setSelectedStartup(null); }}
              className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'landing' ? 'bg-gray-900 border border-gray-800 text-white' : 'hover:bg-gray-900/40 hover:text-white'
              }`}
            >
              <span className="flex items-center"><Compass className="w-3.5 h-3.5 sm:mr-1" /> <span className="hidden sm:inline">Discovery Pitch Feed</span></span>
            </button>

            {currentUser && currentUser.role !== UserRole.ENTREPRENEUR && (
              <button
                onClick={() => { setActiveTab('explore'); }}
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'explore' ? 'bg-gray-900 border border-gray-800 text-white' : 'hover:bg-gray-900/40 hover:text-white'
                }`}
              >
                <span className="flex items-center"><Sparkles className="w-3.5 h-3.5 sm:mr-1 text-teal-400" /> <span className="hidden sm:inline">Private Terminal</span></span>
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => { setActiveTab('dashboard'); setSelectedStartup(null); }}
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'dashboard' ? 'bg-gray-900 border border-gray-800 text-white' : 'hover:bg-gray-900/40 hover:text-white'
                }`}
              >
                <span className="flex items-center"><LayoutDashboard className="w-3.5 h-3.5 sm:mr-1 text-vp-teal" /> <span className="hidden sm:inline">Dashboard</span></span>
              </button>
            )}

          </div>

          {/* Auth Controllers and Session indicators */}
          <div className="flex items-center space-x-3.5 text-xs">
            {currentUser ? (
              <div className="flex items-center space-x-2">
                <div className="hidden md:flex flex-col items-end mr-1 text-right">
                  <span className="font-semibold text-white leading-none text-xs">{currentUser.fullName}</span>
                  <span className="text-[9px] text-gray-400 uppercase font-mono tracking-wider mt-1">{currentUser.role}</span>
                </div>
                
                <button
                  onClick={handleSignOutClick}
                  className="px-3 py-1.5 bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-lg text-gray-300 font-semibold transition-all hover:text-white active:scale-97 flex items-center"
                >
                  <LogOut className="w-3.5 h-3.5 md:mr-1" />
                  <span className="hidden md:inline">Exit Session</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => triggerOpenAuth('signin')}
                  className="px-3 py-1.5 rounded-lg border border-gray-850 bg-gray-950/40 text-gray-300 hover:text-white hover:border-gray-750 font-semibold transition-all active:scale-97 flex items-center"
                >
                  <LogIn className="w-3.5 h-3.5 mr-1" /> Sign In
                </button>
                <button
                  onClick={() => triggerOpenAuth('signup')}
                  className="hidden md:flex px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-vp-purple to-vp-indigo text-white font-semibold shadow hover:brightness-115 active:scale-97 items-center"
                >
                  Create Pitch Profile
                </button>
              </div>
            )}
          </div>

        </div>
      </nav>

      {/* RENDER ACTIVE PAGE CONTENT VIEW */}
      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingPage 
            onNavigateToDashboard={navigateToDashboard}
            onOpenAuth={triggerOpenAuth}
            onSelectStartup={handleSelectStartupFromLanding}
          />
        )}

        {activeTab === 'explore' && (
          <InvestorDashboard 
            selectedStartup={selectedStartup}
            onClearSelectedStartup={() => setSelectedStartup(null)}
            onSelectStartup={(st) => setSelectedStartup(st)}
          />
        )}

        {activeTab === 'dashboard' && currentUser && (
          <>
            {currentUser.role === UserRole.ENTREPRENEUR && <EntrepreneurDashboard />}
            {currentUser.role === UserRole.INVESTOR && (
              <InvestorDashboard 
                selectedStartup={selectedStartup}
                onClearSelectedStartup={() => setSelectedStartup(null)}
                // When on investor dashboard, let them select directly too
                onSelectStartup={(st) => setSelectedStartup(st)}
              />
            )}
            {currentUser.role === UserRole.ADMIN && (
              <AdminDashboard 
                onInspectStartup={(startup) => {
                  setSelectedStartup(startup);
                  setActiveTab('explore');
                }}
              />
            )}
          </>
        )}
      </main>

      {/* AUXILIARY INJECTS (Modals / Global micro widgets) */}
      <AuthModal 
        isOpen={authOpen} 
        onClose={() => setAuthOpen(false)} 
        initialMode={authMode} 
      />

      <LiveToast />

    </div>
  );
};

export default function App() {
  return (
    <DatabaseProvider>
      <PrimaryAppContent />
    </DatabaseProvider>
  );
}
