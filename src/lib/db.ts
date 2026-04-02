// SQLite Database Layer
// This module provides a unified data layer for the dashboard
// In production, this would connect to SQLite (migrated from Supabase)

// Types for the application
export interface Event {
  id: string;
  teamId: string;
  teamName: string;
  title: string;
  eventType: 'Practice' | 'Game' | 'Meet' | 'Tournament';
  startTime: Date;
  endTime?: Date;
  location: string;
  notes?: string;
}

export interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  timestamp: Date;
  read: boolean;
  priority: 'normal' | 'high' | 'urgent';
}

export interface BudgetCategory {
  name: string;
  allocated: number;
  spent: number;
  remaining: number;
}

export interface Budget {
  totalAllocated: number;
  totalSpent: number;
  categories: BudgetCategory[];
}

// Mock data - in production these would be SQLite queries
const mockEvents: Event[] = [
  {
    id: '1',
    teamId: 'fb-varsity',
    teamName: 'Football',
    title: 'Varsity Football Practice',
    eventType: 'Practice',
    startTime: new Date(Date.now() + 86400000), // Tomorrow
    location: 'Main Field',
    notes: 'Bring full pads'
  },
  {
    id: '2',
    teamId: 'bb-jv',
    teamName: 'Basketball',
    title: 'JV Basketball Game vs. Eastview',
    eventType: 'Game',
    startTime: new Date(Date.now() + 172800000), // In 2 days
    location: 'Home Gym',
  },
  {
    id: '3',
    teamId: 'trk-all',
    teamName: 'Track',
    title: 'Conference Meet',
    eventType: 'Meet',
    startTime: new Date(Date.now() + 432000000), // In 5 days
    location: 'Central Stadium',
  },
  {
    id: '4',
    teamId: 'swim',
    teamName: 'Swimming',
    title: 'Dual Meet',
    eventType: 'Meet',
    startTime: new Date(Date.now() + 604800000), // In 7 days
    location: 'Aquatic Center',
  }
];

const mockMessages: Message[] = [
  {
    id: '1',
    from: 'Coach Martinez (Football)',
    subject: 'Equipment Request for Friday',
    preview: 'We need additional helmets for the upcoming...',
    timestamp: new Date(Date.now() - 3600000),
    read: false,
    priority: 'high'
  },
  {
    id: '2',
    from: 'Athletic Office',
    subject: 'Compliance Deadline Reminder',
    preview: 'All physical forms must be submitted by...',
    timestamp: new Date(Date.now() - 7200000),
    read: false,
    priority: 'urgent'
  },
  {
    id: '3',
    from: 'Parent (John Smith)',
    subject: 'Question about tryout schedule',
    preview: 'Hi, when are the basketball tryouts...',
    timestamp: new Date(Date.now() - 86400000),
    read: true,
    priority: 'normal'
  },
  {
    id: '4',
    from: 'Coach Williams (Track)',
    subject: 'Travel Reimbursement',
    preview: 'Here are the receipts from the meet...',
    timestamp: new Date(Date.now() - 172800000),
    read: true,
    priority: 'normal'
  }
];

const mockBudget: Budget = {
  totalAllocated: 85000,
  totalSpent: 62350,
  categories: [
    { name: 'Equipment', allocated: 25000, spent: 21800, remaining: 3200 },
    { name: 'Travel', allocated: 20000, spent: 15200, remaining: 4800 },
    { name: 'Facilities', allocated: 15000, spent: 12350, remaining: 2650 },
    { name: 'Uniforms', allocated: 15000, spent: 8500, remaining: 6500 },
    { name: 'Training', allocated: 10000, spent: 4500, remaining: 5500 }
  ]
};

// Database functions
export async function getUpcomingEvents(limit = 5): Promise<Event[]> {
  // In production: SQLite query
  return mockEvents.slice(0, limit);
}

export async function getMessages(limit = 5): Promise<Message[]> {
  // In production: SQLite query
  return mockMessages.slice(0, limit);
}

export async function getUnreadMessageCount(): Promise<number> {
  return mockMessages.filter(m => !m.read).length;
}

export async function getBudget(): Promise<Budget> {
  // In production: SQLite query
  return mockBudget;
}

export async function markMessageAsRead(id: string): Promise<void> {
  const msg = mockMessages.find(m => m.id === id);
  if (msg) msg.read = true;
}
