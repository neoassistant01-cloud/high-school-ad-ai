// Facility Booking Database Layer
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';


// Facilities table
export const facilities = sqliteTable('facilities', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // gym, field, court, pool, track
  capacity: integer('capacity'),
  location: text('location'),
});

// Bookings table
export const bookings = sqliteTable('bookings', {
  id: text('id').primaryKey(),
  facilityId: text('facility_id').notNull(),
  teamId: text('team_id').notNull(),
  teamName: text('team_name').notNull(),
  title: text('title').notNull(),
  startTime: integer('start_time', { mode: 'number' }).notNull(),
  endTime: integer('end_time', { mode: 'number' }).notNull(),
  date: text('date').notNull(), // YYYY-MM-DD format
  status: text('status').default('confirmed'), // confirmed, pending, cancelled
  createdAt: integer('created_at', { mode: 'number' }),
});

// Types
export interface Facility {
  id: string;
  name: string;
  type: string;
  capacity?: number;
  location?: string;
}

export interface Booking {
  id: string;
  facilityId: string;
  facilityName?: string;
  teamId: string;
  teamName: string;
  title: string;
  startTime: Date;
  endTime: Date;
  date: string;
  status: string;
  createdAt?: Date;
}

// Mock facilities data
export const mockFacilities: Facility[] = [
  { id: 'gym-main', name: 'Main Gymnasium', type: 'gym', capacity: 500, location: 'Building A' },
  { id: 'gym-aux', name: 'Auxiliary Gym', type: 'gym', capacity: 200, location: 'Building A' },
  { id: 'field-football', name: 'Football Field', type: 'field', capacity: 2000, location: 'Outdoor Complex' },
  { id: 'field-baseball', name: 'Baseball Field', type: 'field', capacity: 500, location: 'Outdoor Complex' },
  { id: 'court-tennis', name: 'Tennis Courts', type: 'court', capacity: 100, location: 'Outdoor Complex' },
  { id: 'pool', name: 'Aquatic Center', type: 'pool', capacity: 300, location: 'Building B' },
  { id: 'track', name: 'Track & Field', type: 'track', capacity: 1000, location: 'Outdoor Complex' },
];

// Mock bookings
let mockBookings: Booking[] = [
  {
    id: 'b1',
    facilityId: 'gym-main',
    facilityName: 'Main Gymnasium',
    teamId: 'bb-varsity',
    teamName: 'Basketball',
    title: 'Varsity Practice',
    startTime: new Date('2026-04-02T15:00:00'),
    endTime: new Date('2026-04-02T17:00:00'),
    date: '2026-04-02',
    status: 'confirmed'
  },
  {
    id: 'b2',
    facilityId: 'gym-main',
    facilityName: 'Main Gymnasium',
    teamId: 'vb',
    teamName: 'Volleyball',
    title: ' JV Practice',
    startTime: new Date('2026-04-02T17:30:00'),
    endTime: new Date('2026-04-02T19:30:00'),
    date: '2026-04-02',
    status: 'confirmed'
  },
  {
    id: 'b3',
    facilityId: 'field-football',
    facilityName: 'Football Field',
    teamId: 'fb-varsity',
    teamName: 'Football',
    title: 'Spring Practice',
    startTime: new Date('2026-04-02T14:00:00'),
    endTime: new Date('2026-04-02T16:30:00'),
    date: '2026-04-02',
    status: 'confirmed'
  },
  {
    id: 'b4',
    facilityId: 'pool',
    facilityName: 'Aquatic Center',
    teamId: 'swim',
    teamName: 'Swimming',
    title: 'Morning Practice',
    startTime: new Date('2026-04-03T06:00:00'),
    endTime: new Date('2026-04-03T08:00:00'),
    date: '2026-04-03',
    status: 'confirmed'
  },
];

// Database functions
export async function getFacilities(): Promise<Facility[]> {
  return mockFacilities;
}

export async function getBookings(date?: string): Promise<Booking[]> {
  if (date) {
    return mockBookings.filter(b => b.date === date);
  }
  return mockBookings;
}

export async function getBookingsByFacility(facilityId: string, date?: string): Promise<Booking[]> {
  let result = mockBookings.filter(b => b.facilityId === facilityId);
  if (date) {
    result = result.filter(b => b.date === date);
  }
  return result;
}

export async function createBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Promise<Booking> {
  const newBooking: Booking = {
    ...booking,
    id: `b${Date.now()}`,
    createdAt: new Date(),
  };
  mockBookings.push(newBooking);
  return newBooking;
}

export async function deleteBooking(id: string): Promise<void> {
  mockBookings = mockBookings.filter(b => b.id !== id);
}

// Teams for dropdown
export const teams = [
  { id: 'fb-varsity', name: 'Football (Varsity)' },
  { id: 'fb-jv', name: 'Football (JV)' },
  { id: 'bb-varsity', name: 'Basketball (Varsity)' },
  { id: 'bb-jv', name: 'Basketball (JV)' },
  { id: 'vb', name: 'Volleyball' },
  { id: 'swim', name: 'Swimming' },
  { id: 'trk', name: 'Track & Field' },
  { id: 'sb', name: 'Softball' },
  { id: 'bsb', name: 'Baseball' },
  { id: 'tn', name: 'Tennis' },
  { id: 'xc', name: 'Cross Country' },
];
