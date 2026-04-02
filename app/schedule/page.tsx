'use client';
import { mockSchedule, mockSports } from '@/data/mock';
import { useState } from 'react';
import Link from 'next/link';

interface NewEvent {
  sportId: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  opponent: string;
  season: string;
}

export default function SchedulePage() {
  const [seasonFilter, setSeasonFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [events, setEvents] = useState(mockSchedule);
  const [newEvent, setNewEvent] = useState<NewEvent>({
    sportId: 'fb',
    title: '',
    type: 'game',
    date: '',
    time: '18:00',
    location: 'Apple Valley High School',
    opponent: '',
    season: 'fall',
  });

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const eventId = `evt-${Date.now()}`;
    const startTime = `${newEvent.date}T${newEvent.time}:00`;
    
    const seasonMap: Record<string, string> = {
      'fall': 'fall',
      'winter': 'winter', 
      'spring': 'spring',
    };
    
    const createdEvent = {
      id: eventId,
      sportId: newEvent.sportId,
      season: seasonMap[newEvent.season] || 'fall',
      schoolYear: '2024-25',
      title: newEvent.title || (newEvent.type === 'game' ? `Varsity ${mockSports.find(s => s.id === newEvent.sportId)?.name} vs ${newEvent.opponent}` : `${mockSports.find(s => s.id === newEvent.sportId)?.name} ${newEvent.type}`),
      type: newEvent.type as 'practice' | 'game' | 'tournament' | 'meet' | 'event',
      location: newEvent.location,
      startTime,
      opponent: newEvent.opponent || undefined,
      cancelled: false,
    };
    
    setEvents([...events, createdEvent]);
    setShowCreateForm(false);
    setNewEvent({
      sportId: 'fb',
      title: '',
      type: 'game',
      date: '',
      time: '18:00',
      location: 'Apple Valley High School',
      opponent: '',
      season: 'fall',
    });
  };

  const filtered = events.filter(e => {
    if (seasonFilter !== 'all' && e.season !== seasonFilter) return false;
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    return true;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const _getSportName = (id: string) => mockSports.find(s => s.id === id)?.name || id;
  const getSportColor = (id: string) => {
    const colors: Record<string, string> = {
      'fb': 'bg-orange-100 text-orange-800',
      'vb': 'bg-purple-100 text-purple-800',
      'cc': 'bg-green-100 text-green-800',
      'soc': 'bg-teal-100 text-teal-800',
      'bb-m': 'bg-red-100 text-red-800',
      'bb-f': 'bg-pink-100 text-pink-800',
      'wr': 'bg-indigo-100 text-indigo-800',
      'hb': 'bg-blue-100 text-blue-800',
      'hg': 'bg-cyan-100 text-cyan-800',
      'bb-m-sp': 'bg-yellow-100 text-yellow-800',
      'sb': 'bg-rose-100 text-rose-800',
      'tf': 'bg-lime-100 text-lime-800',
      'tn': 'bg-emerald-100 text-emerald-800',
      'go': 'bg-amber-100 text-amber-800',
      'lc': 'bg-violet-100 text-violet-800',
    };
    return colors[id] || 'bg-slate-100 text-slate-800';
  };

  // Group by month for calendar view
  const groupedByMonth = filtered.reduce((acc, event) => {
    const month = new Date(event.startTime).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!acc[month]) acc[month] = [];
    acc[month].push(event);
    return acc;
  }, {} as Record<string, typeof filtered>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">📅 Schedule</h1>
          <p className="text-slate-500 text-sm">Manage games, practices, and events</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
          >
            <span>+</span> Add Event
          </button>
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
              }`}
            >
              List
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
          
          <select value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            <option value="all">All Seasons</option>
            <option value="fall">Fall</option>
            <option value="winter">Winter</option>
            <option value="spring">Spring</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            <option value="all">All Types</option>
            <option value="practice">Practice</option>
            <option value="game">Game</option>
            <option value="tournament">Tournament</option>
            <option value="meet">Meet</option>
          </select>
        </div>
      </div>

      {/* Create Event Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">Create New Event</h2>
                <button onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
              </div>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sport</label>
                    <select
                      value={newEvent.sportId}
                      onChange={(e) => setNewEvent({...newEvent, sportId: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    >
                      {mockSports.map(sport => (
                        <option key={sport.id} value={sport.id}>{sport.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Season</label>
                    <select
                      value={newEvent.season}
                      onChange={(e) => setNewEvent({...newEvent, season: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    >
                      <option value="fall">Fall</option>
                      <option value="winter">Winter</option>
                      <option value="spring">Spring</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Event Type</label>
                  <select
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({...newEvent, type: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  >
                    <option value="game">Game</option>
                    <option value="practice">Practice</option>
                    <option value="tournament">Tournament</option>
                    <option value="meet">Meet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title (optional)</label>
                  <input
                    type="text"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="Auto-generated if empty"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                    <input
                      type="time"
                      value={newEvent.time}
                      onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Opponent (for games)</label>
                  <input
                    type="text"
                    value={newEvent.opponent}
                    onChange={(e) => setNewEvent({...newEvent, opponent: e.target.value})}
                    placeholder="e.g., Lakeville North"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Event
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-slate-900">{filtered.length}</div>
          <div className="text-sm text-slate-500">Total Events</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-green-600">
            {filtered.filter(e => e.type === 'game').length}
          </div>
          <div className="text-sm text-slate-500">Games</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-blue-600">
            {filtered.filter(e => e.type === 'practice').length}
          </div>
          <div className="text-sm text-slate-500">Practices</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-purple-600">
            {filtered.filter(e => ['tournament', 'meet'].includes(e.type)).length}
          </div>
          <div className="text-sm text-slate-500">Tournaments/Meets</div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sport</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Result</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filtered.map(event => {
                const sport = mockSports.find(s => s.id === event.sportId);
                return (
                  <tr key={event.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-900">
                      <div>{new Date(event.startTime).toLocaleDateString()}</div>
                      <div className="text-slate-500 text-xs">{new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getSportColor(event.sportId)}`}>
                        {sport?.shortName}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm font-medium text-slate-900">
                      {event.title}
                      {event.opponent && <div className="text-slate-500 text-xs">vs {event.opponent}</div>}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded capitalize">{event.type}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">{event.location}</td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {event.result ? (
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          event.result === 'win' ? 'bg-green-100 text-green-700' :
                          event.result === 'loss' ? 'bg-red-100 text-red-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>{event.result.toUpperCase()} {event.score}</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByMonth).map(([month, events]) => (
            <div key={month} className="bg-white rounded-lg shadow">
              <div className="p-4 border-b border-slate-200 bg-slate-50">
                <h3 className="font-semibold text-slate-900">{month}</h3>
              </div>
              <div className="divide-y divide-slate-200">
                {events.map(event => {
                  const sport = mockSports.find(s => s.id === event.sportId);
                  return (
                    <div key={event.id} className="p-4 hover:bg-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 text-center">
                          <div className="text-lg font-bold text-slate-900">{new Date(event.startTime).getDate()}</div>
                          <div className="text-xs text-slate-500">{new Date(event.startTime).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{event.title}</div>
                          <div className="text-sm text-slate-500">{sport?.name} • {event.type} • {event.location}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {event.result && (
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            event.result === 'win' ? 'bg-green-100 text-green-700' :
                            event.result === 'loss' ? 'bg-red-100 text-red-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>{event.result.toUpperCase()} {event.score}</span>
                        )}
                        {event.cancelled && (
                          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">Cancelled</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Assistant Integration */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤖</span>
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">Need help with the schedule?</h3>
            <p className="text-sm text-slate-600 mb-2">Ask the AI Assistant about game times, conflicts, or schedule optimization.</p>
          </div>
          <Link href="/assistant" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium">
            Ask AI
          </Link>
        </div>
      </div>
    </div>
  );
}
