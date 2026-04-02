// Mock data for development - replaces Supabase data until DB is connected
import { 
  Athlete, 
  Sport, 
  ScheduleEvent, 
  Budget, 
  User, 
  Message,
  EligibilityCheck 
} from '@/types';

export const mockSports: Sport[] = [
  { id: 'fb', name: 'Football', shortName: 'FB', gender: 'M', season: 'fall', maxRosterSize: 65, isPIRLSport: true, requiresPhysical: true },
  { id: 'vb', name: 'Volleyball', shortName: 'VB', gender: 'F', season: 'fall', maxRosterSize: 18, isPIRLSport: true, requiresPhysical: true },
  { id: 'cc', name: 'Cross Country', shortName: 'CC', gender: 'B', season: 'fall', isPIRLSport: true, requiresPhysical: true },
  { id: 'soc', name: 'Soccer', shortName: 'SOC', gender: 'B', season: 'fall', maxRosterSize: 22, isPIRLSport: true, requiresPhysical: true },
  { id: 'fb-g', name: 'Football (Girls)', shortName: 'FB-G', gender: 'G', season: 'fall', isPIRLSport: false, requiresPhysical: true },
  { id: 'bb-m', name: 'Basketball (Boys)', shortName: 'BB-M', gender: 'M', season: 'winter', maxRosterSize: 15, isPIRLSport: true, requiresPhysical: true },
  { id: 'bb-f', name: 'Basketball (Girls)', shortName: 'BB-F', gender: 'F', season: 'winter', maxRosterSize: 15, isPIRLSport: true, requiresPhysical: true },
  { id: 'wr', name: 'Wrestling', shortName: 'WR', gender: 'B', season: 'winter', isPIRLSport: true, requiresPhysical: true },
  { id: 'hb', name: 'Hockey (Boys)', shortName: 'HB', gender: 'M', season: 'winter', isPIRLSport: true, requiresPhysical: true },
  { id: 'hg', name: 'Hockey (Girls)', shortName: 'HG', gender: 'F', season: 'winter', isPIRLSport: true, requiresPhysical: true },
  { id: 'bb-m-sp', name: 'Baseball', shortName: 'BB', gender: 'M', season: 'spring', maxRosterSize: 20, isPIRLSport: true, requiresPhysical: true },
  { id: 'sb', name: 'Softball', shortName: 'SB', gender: 'F', season: 'spring', maxRosterSize: 20, isPIRLSport: true, requiresPhysical: true },
  { id: 'tf', name: 'Track & Field', shortName: 'TF', gender: 'B', season: 'spring', isPIRLSport: true, requiresPhysical: true },
  { id: 'tn', name: 'Tennis', shortName: 'TN', gender: 'B', season: 'spring', isPIRLSport: true, requiresPhysical: true },
  { id: 'go', name: 'Golf', shortName: 'GO', gender: 'B', season: 'spring', isPIRLSport: true, requiresPhysical: true },
  { id: 'lc', name: 'Lacrosse', shortName: 'LC', gender: 'B', season: 'spring', isPIRLSport: true, requiresPhysical: true },
];

export const mockAthletes: Athlete[] = [
  { id: 'ath-001', firstName: 'Marcus', lastName: 'Johnson', grade: 12, studentId: 'AV-2024-001', dateOfBirth: '2007-03-15', gender: 'M', email: 'marcus.johnson@avhs.org', phone: '612-555-0101', sports: ['fb', 'bb-m'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Lisa Johnson', phone: '612-555-0102', relationship: 'Mother' } },
  { id: 'ath-002', firstName: 'Sofia', lastName: 'Garcia', grade: 11, studentId: 'AV-2024-002', dateOfBirth: '2008-06-22', gender: 'F', email: 'sofia.garcia@avhs.org', phone: '952-555-0103', sports: ['vb', 'bb-f'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Carlos Garcia', phone: '952-555-0104', relationship: 'Father' } },
  { id: 'ath-003', firstName: 'Tyler', lastName: 'Chen', grade: 10, studentId: 'AV-2024-003', dateOfBirth: '2009-09-10', gender: 'M', email: 'tyler.chen@avhs.org', sports: ['cc', 'tf'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Wei Chen', phone: '651-555-0105', relationship: 'Father' } },
  { id: 'ath-004', firstName: 'Emma', lastName: 'Williams', grade: 9, studentId: 'AV-2024-004', dateOfBirth: '2010-01-05', gender: 'F', email: 'emma.williams@avhs.org', sports: ['soc', 'sb'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Sarah Williams', phone: '952-555-0106', relationship: 'Mother' } },
  { id: 'ath-005', firstName: 'Jordan', lastName: 'Brown', grade: 11, studentId: 'AV-2024-005', dateOfBirth: '2008-11-30', gender: 'M', email: 'jordan.brown@avhs.org', sports: ['wr', 'lc'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Mike Brown', phone: '612-555-0107', relationship: 'Father' } },
  { id: 'ath-006', firstName: 'Ava', lastName: 'Martinez', grade: 12, studentId: 'AV-2024-006', dateOfBirth: '2007-04-18', gender: 'F', email: 'ava.martinez@avhs.org', sports: ['soc', 'hg'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Rosa Martinez', phone: '651-555-0108', relationship: 'Mother' } },
  { id: 'ath-007', firstName: 'Ryan', lastName: 'Thompson', grade: 10, studentId: 'AV-2024-007', dateOfBirth: '2009-07-25', gender: 'M', email: 'ryan.thompson@avhs.org', sports: ['bb-m', 'bb-m-sp'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Tom Thompson', phone: '952-555-0109', relationship: 'Father' } },
  { id: 'ath-008', firstName: 'Mia', lastName: 'Anderson', grade: 9, studentId: 'AV-2024-008', dateOfBirth: '2010-02-14', gender: 'F', email: 'mia.anderson@avhs.org', sports: ['tn', 'go'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'John Anderson', phone: '612-555-0110', relationship: 'Father' } },
  { id: 'ath-009', firstName: 'James', lastName: 'Wilson', grade: 12, studentId: 'AV-2024-009', dateOfBirth: '2007-08-20', gender: 'M', email: 'james.wilson@avhs.org', phone: '952-555-0111', sports: ['fb', 'wr'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Robert Wilson', phone: '952-555-0112', relationship: 'Father' } },
  { id: 'ath-010', firstName: 'Olivia', lastName: 'Davis', grade: 10, studentId: 'AV-2024-010', dateOfBirth: '2009-12-05', gender: 'F', email: 'olivia.davis@avhs.org', phone: '651-555-0113', sports: ['vb', 'tf'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Susan Davis', phone: '651-555-0114', relationship: 'Mother' } },
  { id: 'ath-011', firstName: 'Ethan', lastName: 'Miller', grade: 11, studentId: 'AV-2024-011', dateOfBirth: '2008-04-12', gender: 'M', email: 'ethan.miller@avhs.org', phone: '612-555-0115', sports: ['hb', 'bb-m'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'David Miller', phone: '612-555-0116', relationship: 'Father' } },
  { id: 'ath-012', firstName: 'Chloe', lastName: 'Taylor', grade: 9, studentId: 'AV-2024-012', dateOfBirth: '2010-05-18', gender: 'F', email: 'chloe.taylor@avhs.org', phone: '952-555-0117', sports: ['hg', 'sb'], status: 'active', createdAt: '2024-08-15', updatedAt: '2025-01-10', emergencyContact: { name: 'Jennifer Taylor', phone: '952-555-0118', relationship: 'Mother' } },
];

export const mockUsers: User[] = [
  { id: 'user-001', email: 'cory.herrmann@district196.org', firstName: 'Cory', lastName: 'Herrmann', role: 'ad', phone: '952-555-0001', createdAt: '2024-01-01' },
  { id: 'user-002', email: 'coach.johnson@avhs.org', firstName: 'Mike', lastName: 'Johnson', role: 'coach', sportIds: ['fb'], phone: '952-555-0002', createdAt: '2024-01-01' },
  { id: 'user-003', email: 'coach.smith@avhs.org', firstName: 'Sarah', lastName: 'Smith', role: 'coach', sportIds: ['vb', 'bb-f'], phone: '952-555-0003', createdAt: '2024-01-01' },
  { id: 'user-004', email: 'coach.chen@avhs.org', firstName: 'David', lastName: 'Chen', role: 'coach', sportIds: ['cc', 'tf'], phone: '651-555-0004', createdAt: '2024-01-01' },
  { id: 'user-005', email: 'coach.williams@avhs.org', firstName: 'Tom', lastName: 'Williams', role: 'coach', sportIds: ['wr'], phone: '612-555-0005', createdAt: '2024-01-01' },
  { id: 'user-006', email: 'coach.martinez@avhs.org', firstName: 'Rosa', lastName: 'Martinez', role: 'coach', sportIds: ['soc'], phone: '651-555-0006', createdAt: '2024-01-01' },
];

// Current school year events
const currentYear = new Date().getFullYear();
const nextMonth = new Date();
nextMonth.setMonth(nextMonth.getMonth() + 1);

export const mockSchedule: ScheduleEvent[] = [
  { id: 'evt-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', title: 'Varsity Football vs. Lakeville North', type: 'game', location: 'Apple Valley High School', address: '14450 Hayes Rd, Apple Valley, MN 55124', startTime: '2024-09-27T19:00:00', opponent: 'Lakeville North', uniform: 'White', cancelled: false, result: 'win', score: '28-14' },
  { id: 'evt-002', sportId: 'fb', season: 'fall', schoolYear: '2024-25', title: 'JV Football vs. Lakeville North', type: 'game', location: 'Lakeville North High School', startTime: '2024-09-27T17:00:00', opponent: 'Lakeville North', uniform: 'White', cancelled: false, result: 'win', score: '21-7' },
  { id: 'evt-003', sportId: 'vb', season: 'fall', schoolYear: '2024-25', title: 'Varsity Volleyball vs. Eagan', type: 'game', location: 'Apple Valley High School', startTime: '2024-10-01T18:30:00', opponent: 'Eagan', cancelled: false, result: 'loss', score: '2-3' },
  { id: 'evt-004', sportId: 'cc', season: 'fall', schoolYear: '2024-25', title: 'Conference Meet', type: 'meet', location: 'Lebanon Hills Park', startTime: '2024-10-12T09:00:00', cancelled: false },
  { id: 'evt-005', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', title: 'Varsity Basketball vs. Burnsville', type: 'game', location: 'Apple Valley High School', startTime: '2024-12-06T19:00:00', opponent: 'Burnsville', cancelled: false },
  { id: 'evt-006', sportId: 'wr', season: 'winter', schoolYear: '2024-25', title: 'Conference Duals', type: 'tournament', location: 'Eastview High School', startTime: '2024-12-14T10:00:00', cancelled: false },
  { id: 'evt-007', sportId: 'bb-m-sp', season: 'spring', schoolYear: '2024-25', title: 'Spring Training', type: 'practice', location: 'AVHS Baseball Field', startTime: '2025-03-17T16:00:00', endTime: '2025-03-17T18:00:00', cancelled: false },
  { id: 'evt-008', sportId: 'tf', season: 'spring', schoolYear: '2024-25', title: 'Section Meet', type: 'meet', location: 'St. Michael-Albertville HS', startTime: '2025-05-24T09:00:00', cancelled: false },
  // Upcoming events for current date
  { id: 'evt-009', sportId: 'bb-m', season: 'winter', schoolYear: '2025-26', title: 'Varsity Basketball vs. Eastview', type: 'game', location: 'Apple Valley High School', startTime: `${nextMonth.toISOString().split('T')[0]}T19:00:00`, opponent: 'Eastview', cancelled: false },
  { id: 'evt-010', sportId: 'wr', season: 'winter', schoolYear: '2025-26', title: 'JV Wrestling Duals', type: 'tournament', location: 'Apple Valley High School', startTime: `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-15T10:00:00`, cancelled: false },
  { id: 'evt-011', sportId: 'soc', season: 'fall', schoolYear: '2025-26', title: 'Soccer Practice', type: 'practice', location: 'AVHS Soccer Field', startTime: `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-18T16:00:00`, endTime: `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-18T18:00:00`, cancelled: false },
  { id: 'evt-012', sportId: 'tf', season: 'spring', schoolYear: '2025-26', title: 'Track & Field Invitational', type: 'meet', location: 'St. Paul Central HS', startTime: `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-22T09:00:00`, cancelled: false },
];

export const mockBudgets: Budget[] = [
  { id: 'bud-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'equipment', description: 'Football equipment (helmets, pads)', amount: 8500, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-002', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'travel', description: 'Away game travel', amount: 3200, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-003', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'uniforms', description: 'Game jerseys', amount: 2400, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-004', sportId: 'vb', season: 'fall', schoolYear: '2024-25', category: 'equipment', description: 'Volleyballs, nets', amount: 1200, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-005', sportId: 'wr', season: 'winter', schoolYear: '2024-25', category: 'officials', description: 'Wrestling meet officials', amount: 800, approved: true, approvedBy: 'user-001', approvedAt: '2024-10-01', createdAt: '2024-09-15' },
  { id: 'bud-006', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', category: 'travel', description: 'Tournament travel', amount: 4500, approved: false, createdAt: '2024-11-01' },
  { id: 'bud-007', sportId: 'bb-m-sp', season: 'spring', schoolYear: '2024-25', category: 'equipment', description: 'Baseball bats and balls', amount: 1800, approved: true, approvedBy: 'user-001', approvedAt: '2025-01-05', createdAt: '2024-12-15' },
  { id: 'bud-008', sportId: 'tf', season: 'spring', schoolYear: '2024-25', category: 'equipment', description: 'Track equipment (starting blocks, hurdles)', amount: 2200, approved: false, createdAt: '2025-01-08' },
];

export const mockMessages: Message[] = [
  { id: 'msg-001', senderId: 'user-002', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Equipment Request', body: 'Need 10 new football helmets for upcoming season. Current ones are showing wear.', priority: 'high', read: false, createdAt: '2025-01-08T10:30:00' },
  { id: 'msg-002', senderId: 'user-003', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Schedule Change', body: 'Can we move Tuesday practice to 4pm? Conflicting with AP Calc.', priority: 'normal', read: true, createdAt: '2025-01-07T14:20:00', readAt: '2025-01-07T15:00:00' },
  { id: 'msg-003', senderId: 'system', senderType: 'system', recipientId: 'user-001', recipientType: 'ad', subject: 'Eligibility Alert - Marcus Johnson', body: 'Marcus Johnson has 2 failing grades. Eligibility review required.', priority: 'urgent', read: false, createdAt: '2025-01-10T08:00:00' },
  { id: 'msg-004', senderId: 'user-005', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Wrestling Tournament Entry', body: 'Need approval for extra tournament entry fee. Deadline is Friday.', priority: 'high', read: false, createdAt: '2025-01-09T09:15:00' },
  { id: 'msg-005', senderId: 'user-004', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Cross Country Season Review', body: 'Great season! Here are the final results and notes for your review.', priority: 'low', read: true, createdAt: '2025-01-06T16:45:00', readAt: '2025-01-07T08:30:00' },
];

export const mockEligibilityChecks: EligibilityCheck[] = [
  { id: 'elig-001', athleteId: 'ath-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'phys-1', passed: true, notes: 'Physical dated 04/15/24', checkedAt: '2024-08-20' }], checkedAt: '2024-08-20', expiresAt: '2025-08-20' },
  { id: 'elig-002', athleteId: 'ath-002', sportId: 'vb', season: 'fall', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-08-20' }], checkedAt: '2024-08-20', expiresAt: '2025-08-20' },
  { id: 'elig-003', athleteId: 'ath-001', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-11-15' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-11-15' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-11-15' }], checkedAt: '2024-11-15', expiresAt: '2025-11-15' },
  { id: 'elig-004', athleteId: 'ath-003', sportId: 'cc', season: 'fall', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-08-20' }], checkedAt: '2024-08-20', expiresAt: '2025-08-20' },
  { id: 'elig-005', athleteId: 'ath-005', sportId: 'wr', season: 'winter', schoolYear: '2024-25', status: 'pending', checks: [{ ruleId: 'acad-1', passed: false, notes: 'One F in English', checkedAt: '2025-01-10' }, { ruleId: 'attend-1', passed: true, checkedAt: '2025-01-10' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-11-15' }], checkedAt: '2025-01-10' },
];

// Helper function to simulate async data fetching
export const fetchMockData = async <T>(data: T, delay = 300): Promise<T> => {
  return new Promise(resolve => setTimeout(() => resolve(data), delay));
};

import { RosterEntry, AthleteAcademics } from '@/types';

// Extended athlete data with academics
export const mockAthletesWithAcademics: Record<string, AthleteAcademics> = {
  'ath-001': { gpa: 3.85, hasPhysical: true, physicalExpiry: '2025-04-15', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-002': { gpa: 3.92, hasPhysical: true, physicalExpiry: '2025-05-20', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-003': { gpa: 2.85, hasPhysical: true, physicalExpiry: '2025-03-10', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: false },
  'ath-004': { gpa: 3.45, hasPhysical: true, physicalExpiry: '2025-06-01', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-005': { gpa: 1.95, hasPhysical: true, physicalExpiry: '2025-04-20', hasConsentForm: false, hasConcussionForm: true, hasTransportForm: true },
  'ath-006': { gpa: 3.78, hasPhysical: true, physicalExpiry: '2025-05-15', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-007': { gpa: 3.12, hasPhysical: false, physicalExpiry: '', hasConsentForm: true, hasConcussionForm: false, hasTransportForm: true },
  'ath-008': { gpa: 3.90, hasPhysical: true, physicalExpiry: '2025-04-30', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-009': { gpa: 2.65, hasPhysical: true, physicalExpiry: '2025-03-25', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-010': { gpa: 3.55, hasPhysical: true, physicalExpiry: '2025-05-10', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: false },
  'ath-011': { gpa: 3.28, hasPhysical: true, physicalExpiry: '2025-04-05', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
  'ath-012': { gpa: 3.70, hasPhysical: true, physicalExpiry: '2025-06-15', hasConsentForm: true, hasConcussionForm: true, hasTransportForm: true },
};

// Mock roster entries - connects athletes to sports with roster-specific data
export const mockRoster: RosterEntry[] = [
  // Football
  { id: 'rost-001', athleteId: 'ath-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', jerseyNumber: 12, position: 'QB', role: 'varsity', isCaptain: true, isManager: false, addedAt: '2024-08-15', status: 'active' },
  { id: 'rost-002', athleteId: 'ath-009', sportId: 'fb', season: 'fall', schoolYear: '2024-25', jerseyNumber: 52, position: 'DL', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-08-15', status: 'active' },
  // Volleyball
  { id: 'rost-003', athleteId: 'ath-002', sportId: 'vb', season: 'fall', schoolYear: '2024-25', jerseyNumber: 7, position: 'Setter', role: 'varsity', isCaptain: true, isManager: false, addedAt: '2024-08-15', status: 'active' },
  { id: 'rost-004', athleteId: 'ath-010', sportId: 'vb', season: 'fall', schoolYear: '2024-25', jerseyNumber: 3, position: 'Outside Hitter', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-08-15', status: 'active' },
  // Basketball (Boys)
  { id: 'rost-005', athleteId: 'ath-001', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', jerseyNumber: 12, position: 'Guard', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-11-15', status: 'active' },
  { id: 'rost-006', athleteId: 'ath-007', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', jerseyNumber: 23, position: 'Forward', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-11-15', status: 'active' },
  { id: 'rost-007', athleteId: 'ath-011', sportId: 'hb', season: 'winter', schoolYear: '2024-25', jerseyNumber: 1, position: 'Goalie', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-11-15', status: 'active' },
  // Cross Country
  { id: 'rost-008', athleteId: 'ath-003', sportId: 'cc', season: 'fall', schoolYear: '2024-25', jerseyNumber: null, position: 'Runner', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-08-15', status: 'active' },
  // Soccer
  { id: 'rost-009', athleteId: 'ath-004', sportId: 'soc', season: 'fall', schoolYear: '2024-25', jerseyNumber: 9, position: 'Forward', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-08-15', status: 'active' },
  { id: 'rost-010', athleteId: 'ath-006', sportId: 'soc', season: 'fall', schoolYear: '2024-25', jerseyNumber: 11, position: 'Midfielder', role: 'varsity', isCaptain: true, isManager: false, addedAt: '2024-08-15', status: 'active' },
  // Wrestling
  { id: 'rost-011', athleteId: 'ath-005', sportId: 'wr', season: 'winter', schoolYear: '2024-25', jerseyNumber: 145, position: '145 lbs', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-11-15', status: 'active' },
  { id: 'rost-012', athleteId: 'ath-009', sportId: 'wr', season: 'winter', schoolYear: '2024-25', jerseyNumber: 285, position: 'Heavyweight', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2024-11-15', status: 'active' },
  // Softball
  { id: 'rost-013', athleteId: 'ath-004', sportId: 'sb', season: 'spring', schoolYear: '2024-25', jerseyNumber: 22, position: 'Catcher', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2025-03-01', status: 'active' },
  { id: 'rost-014', athleteId: 'ath-012', sportId: 'sb', season: 'spring', schoolYear: '2024-25', jerseyNumber: 18, position: 'Pitcher', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2025-03-01', status: 'active' },
  // Track
  { id: 'rost-015', athleteId: 'ath-003', sportId: 'tf', season: 'spring', schoolYear: '2024-25', jerseyNumber: 456, position: 'Distance', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2025-03-01', status: 'active' },
  { id: 'rost-016', athleteId: 'ath-010', sportId: 'tf', season: 'spring', schoolYear: '2024-25', jerseyNumber: 102, position: 'Hurdles', role: 'varsity', isCaptain: false, isManager: false, addedAt: '2025-03-01', status: 'active' },
];
