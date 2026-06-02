/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { StartupStatus, UserRole, Startup } from '../types.ts';
import { Users, FileCheck, ShieldAlert, BarChart3, Clock, Trash2, Eye } from 'lucide-react';

interface AdminDashboardProps {
  onInspectStartup?: (startup: Startup) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onInspectStartup }) => {
  const { 
    users, 
    startups, 
    videos,
    decks,
    interests, 
    adminLogs, 
    clearLogs, 
    setStartupStatus, 
    showToast 
  } = useDatabase();

  const sysUsers = users || [];
  const logs = adminLogs || [];

  const totalUsers = sysUsers.length;
  const totalStartups = startups.length;
  const pendingStartups = startups.filter(s => s.status === StartupStatus.PENDING).length;
  const approvedStartups = startups.filter(s => s.status === StartupStatus.APPROVED).length;

  const handleApprove = (startupId: string) => {
    setStartupStatus(startupId, StartupStatus.APPROVED, 'Approved by Administrator');
  };

  const handleReject = (startupId: string) => {
    setStartupStatus(startupId, StartupStatus.REJECTED, 'Rejected by Administrator');
  };

  return (
    <div className="min-h-screen bg-vp-navy text-gray-100 py-24 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Block */}
        <div className="mb-8 border-b border-gray-900 pb-5">
          <span className="text-xs text-rose-500 font-mono uppercase tracking-widest font-semibold animate-pulse">Root Administrative Control Portal</span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Platform Approvals & Audits</h1>
          <p className="text-xs text-gray-400 mt-0.5">Approve business summaries, trace investor inquiries, moderate accounts and review platform audit trails.</p>
        </div>

        {/* METRIC CARDS TRACK */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          
          <div className="rounded-2xl border border-gray-900 bg-gray-950 p-5">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Core Users</span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-white text-2xl tracking-tight">{totalUsers} Active</strong>
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-900 bg-gray-950 p-5">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Total Sourced Businesses</span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-white text-2xl tracking-tight">{totalStartups} Listings</strong>
              <FileCheck className="w-5 h-5 text-vp-teal" />
            </div>
          </div>

          <div className="rounded-2xl border border-rose-950/40 bg-gray-950 p-5">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Vetting Backlog</span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-rose-400 text-2xl tracking-tight font-mono">{pendingStartups} Backlog</strong>
              <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-900 bg-gray-950 p-5">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Active Approved Deals</span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-emerald-400 text-2xl tracking-tight font-mono">{approvedStartups} Live</strong>
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </div>
          </div>

        </div>

        {/* DOUBLE COLUMN LAYOUT (Left approving list, Right User audits ledger) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT CHANNELS: MODERATION PIPELINE (Grid span 7) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 shadow">
              <h2 className="font-display font-semibold text-sm text-white border-b border-gray-900 pb-3 mb-5 uppercase tracking-wider">
                Listing Moderation Backlog ({pendingStartups})
              </h2>

              {startups.length > 0 ? (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {startups.map(startup => {
                    const isPending = startup.status === StartupStatus.PENDING;
                    const subVideo = videos.find(v => v.startupId === startup.id);
                    const subDeck = decks.find(d => d.startupId === startup.id);
                    return (
                      <div 
                        key={startup.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between ${
                          isPending ? 'bg-amber-950/10 border-amber-900/30' : 'bg-gray-900/40 border-gray-850'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-full">
                            <div className="flex items-center space-x-2.5">
                              <img 
                                src={startup.logoUrl} 
                                alt={startup.companyName} 
                                className="w-8 h-8 rounded-lg object-cover"
                              />
                              <h3 className="font-display font-bold text-sm text-white">{startup.companyName}</h3>
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-850 border border-gray-800 text-gray-400">{startup.industry}</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-2 italic leading-relaxed">
                              "{startup.description}"
                            </p>

                            {/* Submitted Files Attachments display for Admin audit */}
                            <div className="mt-3.5 pt-3 border-t border-gray-900 grid grid-cols-2 gap-3.5 text-[11px]">
                              <div>
                                <span className="block text-[9px] text-gray-500 uppercase tracking-widest font-semibold font-mono mb-1">📽️ Pitch Video file</span>
                                {subVideo ? (
                                  <div className="p-2 rounded bg-gray-900/60 border border-gray-900 flex items-center justify-between">
                                    <span className="text-gray-300 font-medium truncate max-w-[120px]" title={subVideo.title}>{subVideo.title}</span>
                                    <a 
                                      href={subVideo.videoUrl} 
                                      target="_blank" 
                                      rel="noreferrer" 
                                      className="text-vp-teal hover:underline font-mono text-[9px] flex items-center shrink-0"
                                    >
                                      Open (MP4) →
                                    </a>
                                  </div>
                                ) : (
                                  <span className="text-gray-600 italic text-[10px]">No video attached</span>
                                )}
                              </div>
                              <div>
                                <span className="block text-[9px] text-gray-500 uppercase tracking-widest font-semibold font-mono mb-1">📄 Slide Presentation deck</span>
                                {subDeck ? (
                                  <div className="p-2 rounded bg-gray-900/60 border border-gray-900 flex items-center justify-between">
                                    <span className="text-gray-300 font-medium truncate max-w-[120px]" title={subDeck.deckName}>{subDeck.deckName}</span>
                                    <span className="text-indigo-400 font-mono text-[9px] shrink-0">Simulated slider</span>
                                  </div>
                                ) : (
                                  <span className="text-gray-600 italic text-[10px]">No PDF attached</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center mt-4 border-t border-gray-900 pt-3 text-[10px] text-gray-500 font-mono">
                          <div className="flex items-center space-x-3">
                            <span>Target Goal: <span className="text-white font-bold">R{startup.fundingGoal.toLocaleString()}</span></span>
                            {onInspectStartup && (
                              <button
                                onClick={() => onInspectStartup(startup)}
                                className="flex items-center space-x-1 text-[10px] font-bold text-teal-400 bg-teal-950/40 hover:bg-teal-950/85 px-2.5 py-1 rounded transition-colors"
                              >
                                <Eye className="w-3 h-3 text-teal-400" />
                                <span>Inspect Pitch</span>
                              </button>
                            )}
                          </div>
                          
                          <div className="flex space-x-2">
                            {isPending ? (
                              <>
                                <button
                                  onClick={() => handleReject(startup.id)}
                                  className="text-[10px] font-bold text-rose-400 bg-rose-950/40 hover:bg-rose-950/80 px-2.5 py-1 rounded"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleApprove(startup.id)}
                                  className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 hover:bg-emerald-950/80 px-2.5 py-1 rounded"
                                >
                                  Approve Live
                                </button>
                              </>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                                startup.status === StartupStatus.APPROVED ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                              }`}>{startup.status}</span>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-gray-500 py-12 text-center">
                  No startups submitted for review yet.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT CHANNELS: AUDIT LEDGERS & USER MAP (Grid span 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* PLATFORM AUDITS */}
            <div className="rounded-2xl border border-gray-800 bg-gray-950 p-6 shadow h-[320px] flex flex-col">
              <div className="flex justify-between items-center border-b border-gray-900 pb-3 mb-4">
                <h2 className="font-display font-semibold text-xs text-white uppercase tracking-wider flex items-center">
                  <Clock className="w-4 h-4 text-rose-500 mr-1.5" /> Platform Action Audits
                </h2>
                <button
                  onClick={clearLogs}
                  className="text-gray-500 hover:text-white transition-colors"
                  title="Clear Audit"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {logs.length > 0 ? (
                <div className="flex-1 overflow-y-auto space-y-2.5 text-[10px] font-mono pr-1">
                  {logs.map((log, index) => (
                    <div 
                      key={index}
                      className="p-2 rounded bg-gray-900/50 border border-gray-900 text-gray-400 leading-normal flex flex-col justify-between"
                    >
                      <div className="flex justify-between font-bold text-rose-400 mb-0.5">
                        <span>[{log.role}] {log.actor}</span>
                        <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <span className="text-[11px] text-gray-300">{log.action}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-gray-500 py-12 text-center flex-1 flex flex-col justify-center">
                  Audit trace cleared or empty.
                </div>
              )}
            </div>

            {/* REGISTERED USER MASTER DIRECTORY */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950 p-6 shadow h-[250px] flex flex-col">
              <h2 className="font-display font-semibold text-xs text-white border-b border-gray-900 pb-3 mb-4 uppercase tracking-wider">
                Core User Directories ({totalUsers})
              </h2>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
                {sysUsers.map(u => (
                  <div 
                    key={u.id}
                    className="p-2.5 rounded-xl border border-gray-900 bg-gray-900/40 flex items-center justify-between"
                  >
                    <div>
                      <strong className="block text-white leading-none">{u.fullName}</strong>
                      <span className="text-[10px] text-gray-500 block mt-1">{u.email}</span>
                    </div>
                    
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                      u.role === UserRole.ADMIN ? 'bg-rose-950 text-rose-400' :
                      u.role === UserRole.INVESTOR ? 'bg-indigo-950 text-indigo-400' : 'bg-teal-950 text-teal-400'
                    }`}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
