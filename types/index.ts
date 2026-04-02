// Core type definitions for High School AD AI

// ==================== ATHLETES ====================
export interface Athlete {
  id: string;
  firstName: string;
  lastName: string;
  grade: 9 | 10 | 11 | 12;
  studentId: string;
  dateOfBirth: string; // ISO date
  gender: 'M' | 'F';
  email: string;
  phone?: string;
  address?: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  sports: string[]; // sport IDs
  status: 'active' | 'inactive' | 'graduated' | 'transferred';
  createdAt: string;
  updatedAt: string;
}

export interface AthleteStats {
  athleteId: string;
  season: string;
  sport: string;
  stats: Record<string, number | string>;
}

// ==================== SPORTS ====================
export interface Sport {
  id: string;
  name: string;
  shortName: string;
  gender: 'M' | 'F' | 'B' | 'G'; // M=Male, F=Female, B=Both, G=Girls (co-ed)
  season: 'fall' | 'winter' | 'spring' | 'summer';
  maxRosterSize?: number;
  minPlayers?: number;
  isPIRLSport: boolean;
  requiresPhysical: boolean;
}

// ==================== ELIGIBILITY ====================
export type EligibilityStatus = 'eligible' | 'ineligible' | 'pending' | 'pending-review';

export interface EligibilityRule {
  id: string;
  name: string;
  category: 'academic' | 'attendance' | 'age' | 'transfer' | 'physical' | 'other';
  description: string;
  mshslReference?: string;
  active: boolean;
}

export interface EligibilityCheck {
  id: string;
  athleteId: string;
  sportId: string;
  season: string;
  schoolYear: string;
  status: EligibilityStatus;
  checks: {
    ruleId: string;
    passed: boolean;
    notes?: string;
    checkedAt: string;
  }[];
  overallNotes?: string;
  checkedAt: string;
  expiresAt?: string;
}

// ==================== MESSAGES ====================
export interface Message {
  id: string;
  senderId: string;
  senderType: 'coach' | 'ad' | 'admin' | 'system';
  recipientId: string;
  recipientType: 'coach' | 'athlete' | 'parent' | 'ad';
  subject: string;
  body: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  read: boolean;
  createdAt: string;
  readAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'eligibility' | 'schedule' | 'message' | 'budget' | 'reminder' | 'alert';
  title: string;
  body: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

// ==================== SCHEDULES ====================
export interface ScheduleEvent {
  id: string;
  sportId: string;
  season: string;
  schoolYear: string;
  title: string;
  type: 'practice' | 'game' | 'tournament' | 'meet' | 'event' | 'other';
  location: string;
  address?: string;
  startTime: string; // ISO datetime
  endTime?: string;
  opponent?: string;
  notes?: string;
  busDepartureTime?: string;
  uniform?: string;
  cancelled: boolean;
  result?: 'win' | 'loss' | 'tie' | 'pending';
  score?: string;
}

export interface ScheduleRecurrence {
  id: string;
  sportId: string;
  dayOfWeek: number; // 0-6, Sunday-Saturday
  startTime: string; // HH:mm
  endTime: string;
  location: string;
  startDate: string;
  endDate: string;
}

// ==================== BUDGETS ====================
export interface Budget {
  id: string;
  sportId: string;
  season: string;
  schoolYear: string;
  category: 'equipment' | 'travel' | 'uniforms' | 'facilities' | 'officials' | 'other';
  description: string;
  amount: number;
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface BudgetSummary {
  sportId: string;
  season: string;
  schoolYear: string;
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  categories: Record<string, number>;
}

// ==================== USER / COACH ====================
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ad' | 'coach' | 'admin' | 'assistant';
  sportIds?: string[];
  phone?: string;
  createdAt: string;
}

// ==================== SCHOOL ====================
export interface School {
  id: string;
  name: string;
  mshslId: string;
  conference: string;
  address: string;
  phone: string;
  athleticDirectorId: string;
}

// ==================== ROSTER ====================
export interface RosterEntry {
  id: string;
  athleteId: string;
  sportId: string;
  season: string;
  schoolYear: string;
  jerseyNumber: number | null;
  position: string;
  role: 'varsity' | 'jv' | 'junior-high' | 'freshman';
  isCaptain: boolean;
  isManager: boolean;
  addedAt: string;
  removedAt?: string;
  status: 'active' | 'removed';
}

export interface AthleteAcademics {
  gpa: number;
  hasPhysical: boolean;
  physicalExpiry: string;
  hasConsentForm: boolean;
  hasConcussionForm: boolean;
  hasTransportForm: boolean;
}
