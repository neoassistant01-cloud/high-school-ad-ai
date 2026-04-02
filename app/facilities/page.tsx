'use client';
import { useState } from 'react';
import Link from 'next/link';

// Types
interface Facility {
  id: string;
  name: string;
  type: 'gymnasium' | 'field' | 'court' | 'track' | 'pool' | 'building';
  capacity: number;
  location: string;
  amenities: string[];
  available: boolean;
}

interface Booking {
  id: string;
  facilityId: string;
  sportId: string;
  team: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: 'practice' | 'game' | 'event' | 'meeting' | 'training';
  status: 'pending' | 'approved' | 'cancelled';
  notes?: string;
  createdBy: string;
}

// Mock data
const mockFacilities: Facility[] = [
  {
    id: 'main-gym',
    name: 'Main Gymnasium',
    type: 'gymnasium',
    capacity: 1200,
    location: 'Building A - East Wing',
    amenities: ['Scoreboard', 'Bleachers', 'Concessions', 'Restrooms'],
    available: true,
  },
  {
    id: 'aux-gym',
    name: 'Auxiliary Gym',
    type: 'gymnasium',
    capacity: 400,
    location: 'Building A - West Wing',
    amenities: ['Bleachers', 'Restrooms'],
    available: true,
  },
  {
    id: 'football-field',
    name: 'Football Stadium',
    type: 'field',
    capacity: 5000,
    location: 'Athletic Complex',
    amenities: ['Track', 'Lights', 'Scoreboard', ' concession Stand', 'Restrooms'],
    available: true,
  },
  {
    id: 'soccer-field-1',
    name: 'Soccer Field #1',
    type: 'field',
    capacity: 500,
    location: 'Athletic Complex',
    amenities: ['Lights', 'Goals'],
    available: true,
  },
  {
    id: 'soccer-field-2',
    name: 'Soccer Field #2',
    type: 'field',
    capacity: 500,
    location: 'Athletic Complex',
    amenities: ['Lights', 'Goals'],
    available: true,
  },
  {
    id: 'baseball-field',
    name: 'Baseball Field',
    type: 'field',
    capacity: 300,
    location: 'Athletic Complex',
    amenities: ['Bleachers', 'Fencing', 'Scoreboard'],
    available: true,
  },
  {
    id: 'softball-field',
    name: 'Softball Field',
    type: 'field',
    capacity: 200,
    location: 'Athletic Complex',
    amenities: ['Bleachers', 'Fencing'],
    available: true,
  },
  {
    id: 'tennis-courts',
    name: 'Tennis Courts',
    type: 'court',
    capacity: 100,
    location: 'Tennis Complex',
    amenities: ['6 Courts', 'Fencing', 'Bleachers'],
    available: true,
  },
  {
    id: 'track',
    name: 'Track & Field',
    type: 'track',
    capacity: 2000,
    location: 'Athletic Complex',
    amenities: ['8 Lanes', 'Field Events', 'Bleachers'],
    available: true,
  },
  {
    id: 'weight-room',
    name: 'Weight Room',
    type: 'building',
    capacity: 50,
    location: 'Building C',
    amenities: ['Equipment', 'Mirror', 'Sound System'],
    available: true,
  },
];

const mockBookings: Booking[] = [
  {
    id: 'bk-001',
    facilityId: 'main-gym',
    sportId: 'fb',
    team: 'Varsity Football',
    date: '2026-04-03',
    startTime: '15:30',
    endTime: '18:00',
    purpose: 'practice',
    status: 'approved',
    createdBy: 'Coach Martinez',
  },
  {
    id: 'bk-002',
    facilityId: 'main-gym',
    sportId: 'vb',
    team: 'Varsity Volleyball',
    date: '2026-04-03',
    startTime: '18:00',
    endTime: '21:00',
    purpose: 'practice',
    status: 'approved',
    createdBy: 'Coach Johnson',
  },
  {
    id: 'bk-003',
    facilityId: 'football-field',
    sportId: 'fb',
    team: 'Varsity Football',
    date: '2026-04-04',
    startTime: '09:00',
    endTime: '11:00',
    purpose: 'practice',
    status: 'approved',
    createdBy: 'Coach Martinez',
  },
  {
    id: 'bk-004',
    facilityId: 'weight-room',
    sportId: 'wr',
    team: 'Strength & Conditioning',
    date: '2026-04-03',
    startTime: '06:00',
    endTime: '07:30',
    purpose: 'training',
    status: 'approved',
    createdBy: 'Coach Davis',
  },
  {
    id: 'bk-005',
    facilityId: 'soccer-field-1',
    sportId: 'soc',
    team: 'JV Soccer',
    date: '2026-04-05',
    startTime: '15:30',
    endTime: '17:30',
    purpose: 'practice',
    status: 'pending',
    createdBy: 'Coach Williams',
  },
];

const sportNames: Record<string, string> = {
  fb: 'Football',
  vb: 'Volleyball',
  soc: 'Soccer',
  bb_m: 'Baseball',
  bb_f: 'Softball',
  wr: 'Wrestling',
  cc: 'Cross Country',
  tn: 'Tennis',
  tf: 'Track & Field',
  go: 'Golf',
};

// Helper functions
const getFacility = (id: string) => mockFacilities.find(f => f.id === id);
const _getSportName = (id: string) => sportNames[id] || id;

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    gymnasium: '🏀',
    field: '🏈',
    court: '🎾',
    track: '田径',
    pool: '🏊',
    building: '🏢',
  };
  return icons[type] || '📍';
};

const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    gymnasium: 'bg-orange-100 text-orange-800',
    field: 'bg-green-100 text-green-800',
    court: 'bg-blue-100 text-blue-800',
    track: 'bg-purple-100 text-purple-800',
    pool: 'bg-cyan-100 text-cyan-800',
    building: 'bg-slate-100 text-slate-800',
  };
  return colors[type] || 'bg-slate-100 text-slate-800';
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-slate-100 text-slate-800';
};

export default function FacilitiesPage() {
  const [bookings, setBookings] = useState(mockBookings);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [viewMode, setViewMode] = useState<'facilities' | 'calendar'>('facilities');
  
  // New booking form state
  const [newBooking, setNewBooking] = useState({
    facilityId: '',
    sportId: 'fb',
    team: '',
    date: '',
    startTime: '15:30',
    endTime: '18:00',
    purpose: 'practice',
    notes: '',
  });

  // Filter facilities
  const filteredFacilities = mockFacilities.filter(f => {
    if (typeFilter !== 'all' && f.type !== typeFilter) return false;
    return true;
  });

  // Get bookings for selected facility or all
  const facilityBookings = selectedFacility 
    ? bookings.filter(b => b.facilityId === selectedFacility.id)
    : bookings;

  // Filter by date if selected
  const filteredBookings = dateFilter
    ? facilityBookings.filter(b => b.date === dateFilter)
    : facilityBookings.sort((a, b) => a.date.localeCompare(b.date));

  // Create new booking
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const newBk: Booking = {
      id: `bk-${Date.now()}`,
      facilityId: newBooking.facilityId,
      sportId: newBooking.sportId,
      team: newBooking.team || sportNames[newBooking.sportId],
      date: newBooking.date,
      startTime: newBooking.startTime,
      endTime: newBooking.endTime,
      purpose: newBooking.purpose as Booking['purpose'],
      status: 'pending',
      notes: newBooking.notes,
      createdBy: 'AD (Cory)',
    };
    setBookings([...bookings, newBk]);
    setShowBookingModal(false);
    setNewBooking({
      facilityId: '',
      sportId: 'fb',
      team: '',
      date: '',
      startTime: '15:30',
      endTime: '18:00',
      purpose: 'practice',
      notes: '',
    });
  };

  // Quick stats
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.date === today && b.status === 'approved');
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const availableFacilities = filteredFacilities.filter(f => f.available).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">🏟️ Facilities</h1>
          <p className="text-slate-500 text-sm">Manage athletic facilities and bookings</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowBookingModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            + Book Facility
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
          <div className="text-sm text-slate-500">Total Facilities</div>
          <div className="text-2xl font-bold text-slate-900">{mockFacilities.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
          <div className="text-sm text-slate-500">Available</div>
          <div className="text-2xl font-bold text-green-600">{availableFacilities}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-orange-500">
          <div className="text-sm text-slate-500">Today&apos;s Bookings</div>
          <div className="text-2xl font-bold text-orange-600">{todayBookings.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-500">
          <div className="text-sm text-slate-500">Pending Approval</div>
          <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('facilities')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'facilities' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
              }`}
            >
              Facilities
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'calendar' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
              }`}
            >
              Calendar
            </button>
          </div>
          
          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="all">All Types</option>
            <option value="gymnasium">Gymnasiums</option>
            <option value="field">Fields</option>
            <option value="court">Courts</option>
            <option value="track">Track</option>
            <option value="building">Indoor Rooms</option>
          </select>
          
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          
          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="text-sm text-slate-600 hover:text-slate-800"
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {viewMode === 'facilities' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFacilities.map(facility => {
            const facilityTodayBookings = bookings.filter(
              b => b.facilityId === facility.id && b.date === today && b.status === 'approved'
            );
            
            return (
              <div 
                key={facility.id} 
                className={`bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-md transition-shadow border-2 ${
                  selectedFacility?.id === facility.id ? 'border-blue-500' : 'border-transparent'
                }`}
                onClick={() => setSelectedFacility(selectedFacility?.id === facility.id ? null : facility)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getTypeIcon(facility.type)}</span>
                    <div>
                      <h3 className="font-semibold text-slate-900">{facility.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded ${getTypeColor(facility.type)}`}>
                        {facility.type}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    facility.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {facility.available ? 'Available' : 'In Use'}
                  </span>
                </div>
                
                <div className="space-y-1 text-sm text-slate-600 mb-3">
                  <div className="flex items-center gap-2">
                    <span>📍</span>
                    <span>{facility.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>👥</span>
                    <span>Capacity: {facility.capacity}</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {facility.amenities.slice(0, 3).map((amenity, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {amenity}
                    </span>
                  ))}
                  {facility.amenities.length > 3 && (
                    <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      +{facility.amenities.length - 3}
                    </span>
                  )}
                </div>
                
                {facilityTodayBookings.length > 0 && (
                  <div className="border-t pt-3 mt-3">
                    <div className="text-xs text-slate-500 mb-1">Today&apos;s Schedule</div>
                    <div className="space-y-1">
                      {facilityTodayBookings.slice(0, 2).map(bk => (
                        <div key={bk.id} className="text-xs flex justify-between">
                          <span className="text-slate-700">{bk.startTime}-{bk.endTime}</span>
                          <span className="text-slate-500">{bk.team}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Pending Requests */}
          {pendingCount > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">⏳</span>
                <h3 className="font-semibold text-yellow-800">Pending Booking Requests</h3>
                <span className="bg-yellow-200 text-yellow-800 text-xs px-2 py-1 rounded-full">
                  {pendingCount}
                </span>
              </div>
              <div className="space-y-2">
                {bookings.filter(b => b.status === 'pending').map(bk => {
                  const fac = getFacility(bk.facilityId);
                  return (
                    <div key={bk.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                      <div>
                        <div className="font-medium text-slate-900">{bk.team}</div>
                        <div className="text-sm text-slate-500">{fac?.name} • {bk.date} {bk.startTime}-{bk.endTime}</div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200">
                          Approve
                        </button>
                        <button className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200">
                          Deny
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Full Calendar View */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">
                {dateFilter ? `Bookings for ${dateFilter}` : 'All Upcoming Bookings'}
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {filteredBookings.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  No bookings found. Select a date or create a new booking.
                </div>
              ) : (
                filteredBookings.map(bk => {
                  const fac = getFacility(bk.facilityId);
                  return (
                    <div key={bk.id} className="p-4 hover:bg-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center min-w-[60px]">
                          <div className="text-lg font-bold text-slate-900">
                            {new Date(bk.date).getDate()}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(bk.date).toLocaleDateString('en-US', { weekday: 'short' })}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{bk.team}</div>
                          <div className="text-sm text-slate-500">
                            {fac?.name} • {bk.startTime} - {bk.endTime} • {bk.purpose}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 text-xs rounded ${getStatusColor(bk.status)}`}>
                          {bk.status}
                        </span>
                        {bk.createdBy !== 'AD (Cory)' && (
                          <span className="text-xs text-slate-500">via {bk.createdBy}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">Book Facility</h2>
                <button 
                  onClick={() => setShowBookingModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-2xl"
                >
                  &times;
                </button>
              </div>
              
              <form onSubmit={handleCreateBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Facility</label>
                  <select
                    value={newBooking.facilityId}
                    onChange={(e) => setNewBooking({...newBooking, facilityId: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  >
                    <option value="">Select a facility...</option>
                    {mockFacilities.map(fac => (
                      <option key={fac.id} value={fac.id}>{fac.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sport/Team</label>
                    <select
                      value={newBooking.sportId}
                      onChange={(e) => setNewBooking({...newBooking, sportId: e.target.value, team: sportNames[e.target.value]})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    >
                      {Object.entries(sportNames).map(([id, name]) => (
                        <option key={id} value={id}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Purpose</label>
                    <select
                      value={newBooking.purpose}
                      onChange={(e) => setNewBooking({...newBooking, purpose: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    >
                      <option value="practice">Practice</option>
                      <option value="game">Game</option>
                      <option value="event">Event</option>
                      <option value="meeting">Meeting</option>
                      <option value="training">Training</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={newBooking.date}
                      onChange={(e) => setNewBooking({...newBooking, date: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={newBooking.startTime}
                      onChange={(e) => setNewBooking({...newBooking, startTime: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                    <input
                      type="time"
                      value={newBooking.endTime}
                      onChange={(e) => setNewBooking({...newBooking, endTime: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
                  <textarea
                    value={newBooking.notes}
                    onChange={(e) => setNewBooking({...newBooking, notes: e.target.value})}
                    placeholder="Any special requirements or notes..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    rows={3}
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Integration */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤖</span>
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">Need help scheduling?</h3>
            <p className="text-sm text-slate-600 mb-2">Ask the AI Assistant to find available times or resolve scheduling conflicts.</p>
          </div>
          <Link href="/assistant" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium">
            Ask AI
          </Link>
        </div>
      </div>
    </div>
  );
}
