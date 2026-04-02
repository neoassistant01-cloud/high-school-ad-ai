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
];

export const mockUsers: User[] = [
  { id: 'user-001', email: 'cory.herrmann@district196.org', firstName: 'Cory', lastName: 'Herrmann', role: 'ad', phone: '952-555-0001', createdAt: '2024-01-01' },
  { id: 'user-002', email: 'coach.johnson@avhs.org', firstName: 'Mike', lastName: 'Johnson', role: 'coach', sportIds: ['fb'], phone: '952-555-0002', createdAt: '2024-01-01' },
  { id: 'user-003', email: 'coach.smith@avhs.org', firstName: 'Sarah', lastName: 'Smith', role: 'coach', sportIds: ['vb', 'bb-f'], phone: '952-555-0003', createdAt: '2024-01-01' },
  { id: 'user-004', email: 'coach.chen@avhs.org', firstName: 'David', lastName: 'Chen', role: 'coach', sportIds: ['cc', 'tf'], phone: '651-555-0004', createdAt: '2024-01-01' },
];

export const mockSchedule: ScheduleEvent[] = [
  { id: 'evt-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', title: 'Varsity Football vs. Lakeville North', type: 'game', location: 'Apple Valley High School', address: '14450 Hayes Rd, Apple Valley, MN 55124', startTime: '2024-09-27T19:00:00', opponent: 'Lakeville North', uniform: 'White', cancelled: false, result: 'win', score: '28-14' },
  { id: 'evt-002', sportId: 'fb', season: 'fall', schoolYear: '2024-25', title: 'JV Football vs. Lakeville North', type: 'game', location: 'Lakeville North High School', startTime: '2024-09-27T17:00:00', opponent: 'Lakeville North', uniform: 'White', cancelled: false, result: 'win', score: '21-7' },
  { id: 'evt-003', sportId: 'vb', season: 'fall', schoolYear: '2024-25', title: 'Varsity Volleyball vs. Eagan', type: 'game', location: 'Apple Valley High School', startTime: '2024-10-01T18:30:00', opponent: 'Eagan', cancelled: false, result: 'loss', score: '2-3' },
  { id: 'evt-004', sportId: 'cc', season: 'fall', schoolYear: '2024-25', title: 'Conference Meet', type: 'meet', location: 'Lebanon Hills Park', startTime: '2024-10-12T09:00:00', cancelled: false },
  { id: 'evt-005', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', title: 'Varsity Basketball vs. Burnsville', type: 'game', location: 'Apple Valley High School', startTime: '2024-12-06T19:00:00', opponent: 'Burnsville', cancelled: false },
  { id: 'evt-006', sportId: 'wr', season: 'winter', schoolYear: '2024-25', title: 'Conference Duals', type: 'tournament', location: 'Eastview High School', startTime: '2024-12-14T10:00:00', cancelled: false },
  { id: 'evt-007', sportId: 'bb-m-sp', season: 'spring', schoolYear: '2024-25', title: 'Spring Training', type: 'practice', location: 'AVHS Baseball Field', startTime: '2025-03-17T16:00:00', endTime: '2025-03-17T18:00:00', cancelled: false },
  { id: 'evt-008', sportId: 'tf', season: 'spring', schoolYear: '2024-25', title: 'Section Meet', type: 'meet', location: 'St. Michael-Albertville HS', startTime: '2025-05-24T09:00:00', cancelled: false },
];

export const mockBudgets: Budget[] = [
  { id: 'bud-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'equipment', description: 'Football equipment (helmets, pads)', amount: 8500, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-002', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'travel', description: 'Away game travel', amount: 3200, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-003', sportId: 'fb', season: 'fall', schoolYear: '2024-25', category: 'uniforms', description: 'Game jerseys', amount: 2400, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-004', sportId: 'vb', season: 'fall', schoolYear: '2024-25', category: 'equipment', description: 'Volleyballs, nets', amount: 1200, approved: true, approvedBy: 'user-001', approvedAt: '2024-07-15', createdAt: '2024-07-01' },
  { id: 'bud-005', sportId: 'wr', season: 'winter', schoolYear: '2024-25', category: 'officials', description: 'Wrestling meet officials', amount: 800, approved: true, approvedBy: 'user-001', approvedAt: '2024-10-01', createdAt: '2024-09-15' },
  { id: 'bud-006', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', category: 'travel', description: 'Tournament travel', amount: 4500, approved: false, createdAt: '2024-11-01' },
];

export const mockMessages: Message[] = [
  { id: 'msg-001', senderId: 'user-002', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Equipment Request', body: 'Need 10 new football helmets for upcoming season. Current ones are showing wear.', priority: 'high', read: false, createdAt: '2025-01-08T10:30:00' },
  { id: 'msg-002', senderId: 'user-003', senderType: 'coach', recipientId: 'user-001', recipientType: 'ad', subject: 'Schedule Change', body: 'Can we move Tuesday practice to 4pm? Conflicting with AP Calc.', priority: 'normal', read: true, createdAt: '2025-01-07T14:20:00', readAt: '2025-01-07T15:00:00' },
  { id: 'msg-003', senderId: 'system', senderType: 'system', recipientId: 'user-001', recipientType: 'ad', subject: 'Eligibility Alert - Marcus Johnson', body: 'Marcus Johnson has 2 failing grades. Eligibility review required.', priority: 'urgent', read: false, createdAt: '2025-01-10T08:00:00' },
];

export const mockEligibilityChecks: EligibilityCheck[] = [
  { id: 'elig-001', athleteId: 'ath-001', sportId: 'fb', season: 'fall', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'phys-1', passed: true, notes: 'Physical dated 04/15/24', checkedAt: '2024-08-20' }], checkedAt: '2024-08-20', expiresAt: '2025-08-20' },
  { id: 'elig-002', athleteId: 'ath-002', sportId: 'vb', season: 'fall', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-08-20' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-08-20' }], checkedAt: '2024-08-20', expiresAt: '2025-08-20' },
  { id: 'elig-003', athleteId: 'ath-001', sportId: 'bb-m', season: 'winter', schoolYear: '2024-25', status: 'eligible', checks: [{ ruleId: 'acad-1', passed: true, checkedAt: '2024-11-15' }, { ruleId: 'attend-1', passed: true, checkedAt: '2024-11-15' }, { ruleId: 'phys-1', passed: true, checkedAt: '2024-11-15' }], checkedAt: '2024-11-15', expiresAt: '2025-11-15' },
];

// Helper function to simulate async data fetching
export const fetchMockData = async <T>(data: T, delay = 300): Promise<T> => {
  return new Promise(resolve => setTimeout(() => resolve(data), delay));
};
