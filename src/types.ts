/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ENTREPRENEUR = 'entrepreneur',
  INVESTOR = 'investor',
  ADMIN = 'admin',
}

export enum StartupStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum PitchDeckStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum InterestStatus {
  PENDING = 'pending',
  CONTACTED = 'contacted',
  FUNDED = 'funded',
  DECLINED = 'declined',
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Startup {
  id: string;
  founderId: string;
  companyName: string;
  logoUrl: string;
  industry: string;
  description: string;
  website: string;
  location: string;
  teamMembers: string[];
  fundingGoal: number;
  equityOffered: number;
  currentTraction: string;
  revenueStage: string;
  status: StartupStatus;
  createdAt: string;
  views: number;
  saves: number;
  featured?: boolean;
}

export interface StartupVideo {
  id: string;
  startupId: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  views: number;
  status: StartupStatus;
  title: string;
  createdAt: string;
}

export interface PitchDeck {
  id: string;
  startupId: string;
  deckUrl: string;
  deckName: string;
  status: PitchDeckStatus;
  createdAt: string;
}

export interface InvestorInterest {
  id: string;
  investorId: string;
  startupId: string;
  message: string;
  amountProposed: number;
  status: InterestStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  startupId: string; // context startup
  text: string;
  createdAt: string;
  read: boolean;
}

export interface Watchlist {
  id: string;
  investorId: string;
  startupId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AdminLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface PlatformStats {
  totalFundingRaised: number;
  totalStartups: number;
  activeInvestors: number;
  totalSubmissions: number;
  unresolvedReports: number;
}
