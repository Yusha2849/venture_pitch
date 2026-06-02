/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { UserRole } from '../types.ts';
import { Mail, User as UserIcon, Shield, X, HelpCircle, Award } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'signin' }) => {
  const { signIn, signUp, showToast } = useDatabase();
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.INVESTOR);
  const [errorLocal, setErrorLocal] = useState('');
  const [showDemoTips, setShowDemoTips] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLocal('');

    if (!email) {
      setErrorLocal('Please input an email address.');
      return;
    }

    if (isSignUp) {
      if (!fullName) {
        setErrorLocal('Please input your name.');
        return;
      }
      const success = await signUp(email, fullName, role);
      if (success) onClose();
    } else {
      const success = await signIn(email, role);
      if (success) onClose();
    }
  };

  const loginDemoAccount = async (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    // automatically sign in
    const success = await signIn(demoEmail, demoRole);
    if (success) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 pb-6 shadow-2xl glow-purple animate-fade-in">
        
        {/* Modal Top Branding */}
        <div className="flex items-center justify-between border-b border-gray-800 px-6 py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-vp-purple to-vp-teal flex items-center justify-center font-display font-medium text-white shadow-md">
              V
            </div>
            <span className="font-display font-semibold text-lg text-white tracking-tight">VenturePitch Auth Gate</span>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200 p-1.5 rounded-lg hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Entry Form */}
        <div className="px-6 pt-5">
          {errorLocal && (
            <div className="mb-4 rounded-xl border border-rose-900 bg-rose-950/40 p-3 text-xs text-rose-300">
              {errorLocal}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Rostova"
                    className="w-full rounded-xl border border-gray-800 bg-gray-900/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 hover:border-gray-700 focus:border-vp-purple focus:outline-none focus:ring-1 focus:ring-vp-purple transition-all duration-200"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-gray-800 bg-gray-900/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 hover:border-gray-700 focus:border-vp-purple focus:outline-none focus:ring-1 focus:ring-vp-purple transition-all duration-200"
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Select Core Identity Profile</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.ENTREPRENEUR)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-200 ${
                      role === UserRole.ENTREPRENEUR 
                        ? 'border-vp-purple bg-vp-purple/20 text-white shadow-sm ring-1 ring-vp-purple' 
                        : 'border-gray-800 bg-gray-900/30 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <Award className="w-5 h-5 mb-1.5 text-vp-teal" />
                    <span className="text-xs font-semibold">Entrepreneur</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">Pitching start-ups</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole(UserRole.INVESTOR)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-200 ${
                      role === UserRole.INVESTOR 
                        ? 'border-vp-purple bg-vp-purple/20 text-white shadow-sm ring-1 ring-vp-purple' 
                        : 'border-gray-800 bg-gray-900/30 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <Shield className="w-5 h-5 mb-1.5 text-indigo-400" />
                    <span className="text-xs font-semibold">Angel Investor</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">Deploying capital</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-vp-purple to-vp-indigo py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-98 transition-all duration-200"
            >
              {isSignUp ? 'Establish Portfolio Account' : 'Authenticate Security Core'}
            </button>
          </form>

          {/* Prompt Toggle */}
          <div className="mt-4 text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-gray-400 hover:text-vp-teal transition-colors duration-200"
            >
              {isSignUp ? 'Already registered? Log in here' : 'New to global venture? Request platform profile'}
            </button>
          </div>

          {/* Quick Sandbox Simulation Switcher */}
          {showDemoTips && (
            <div className="mt-5 border-t border-gray-900 pt-4">
              <div className="flex items-center space-x-2 text-xs font-medium text-gray-400 mb-2">
                <HelpCircle className="w-3.5 h-3.5 text-vp-teal" />
                <span>Immediate Sandbox Role Explorer (1-Click)</span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                {/* Entrepreneur Option */}
                <button
                  onClick={() => loginDemoAccount('elena@verdantai.eco', UserRole.ENTREPRENEUR)}
                  className="flex flex-col items-center p-2 rounded-lg bg-gray-900/60 border border-gray-800 text-gray-300 hover:border-vp-purple/40 transition-all duration-200"
                >
                  <span className="font-semibold text-vp-teal">Founder Elena</span>
                  <span className="text-[8px] text-gray-500 mt-0.5">VerdantAI Listing</span>
                </button>

                {/* Investor Option */}
                <button
                  onClick={() => loginDemoAccount('marcus@sterlingcap.com', UserRole.INVESTOR)}
                  className="flex flex-col items-center p-2 rounded-lg bg-gray-900/60 border border-gray-800 text-gray-300 hover:border-vp-purple/40 transition-all duration-200"
                >
                  <span className="font-semibold text-indigo-400">Investor Marcus</span>
                  <span className="text-[8px] text-gray-500 mt-0.5">Sterling Capital</span>
                </button>

                {/* Administrator Option */}
                <button
                  onClick={() => loginDemoAccount('admin@venturepitch.co', UserRole.ADMIN)}
                  className="flex flex-col items-center p-2 rounded-lg bg-gray-900/60 border border-gray-800 text-gray-300 hover:border-vp-purple/40 transition-all duration-200"
                >
                  <span className="font-semibold text-purple-400">Admin Sophia</span>
                  <span className="text-[8px] text-gray-500 mt-0.5">Control Panel</span>
                </button>
              </div>

              {/* Secure Log-in with user email */}
              <div className="mt-2.5 text-center">
                <button
                  onClick={() => loginDemoAccount('yusuf.rawat@insightguard.co.za', UserRole.INVESTOR)}
                  className="text-[10px] text-gray-400 hover:text-white underline"
                >
                  Log in as Active Personal Profile (Yusuf Rawat)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
