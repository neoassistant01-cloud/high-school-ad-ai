'use client';

import { useState } from 'react';

// Types
interface Injury {
  id: string;
  athleteId: string;
  athleteName: string;
  sport: string;
  injuryType: string;
  bodyPart: string;
  severity: 'minor' | 'moderate' | 'severe';
  status: 'active' | 'recovering' | 'cleared' | 'season-ending';
  dateOccurred: string;
  expectedReturn?: string;
  notes: string;
  createdBy: string;
}

// Mock data
const mockInjuries: Injury[] = [
  {
    id: '1',
    athleteId: 'a1',
    athleteName: 'Marcus Thompson',
    sport: 'Football',
    injuryType: 'ACL Tear',
    bodyPart: 'Knee',
    severity: 'severe',
    status: 'recovering',
    dateOccurred: '2025-01-15',
    expectedReturn: '2025-04-01',
    notes: 'Surgery scheduled for Jan 22. Physical therapy 3x/week.',
    createdBy: 'Coach Johnson',
  },
  {
    id: '2',
    athleteId: 'a2',
    athleteName: 'Emma Rodriguez',
    sport: 'Girls Soccer',
    injuryType: 'Ankle Sprain',
    bodyPart: 'Ankle',
    severity: 'minor',
    status: 'recovering',
    dateOccurred: '2025-01-28',
    expectedReturn: '2025-02-10',
    notes: 'Doing PT exercises. May return to light practice.',
    createdBy: 'Coach Smith',
  },
  {
    id: '3',
    athleteId: 'a3',
    athleteName: 'Jake Williams',
    sport: 'Wrestling',
    injuryType: 'Concussion',
    bodyPart: 'Head',
    severity: 'moderate',
    status: 'active',
    dateOccurred: '2025-01-30',
    expectedReturn: '2025-02-14',
    notes: 'Following concussion protocol. No screen time for 48 hours.',
    createdBy: 'Coach Davis',
  },
  {
    id: '4',
    athleteId: 'a4',
    athleteName: 'Sofia Chen',
    sport: 'Volleyball',
    injuryType: 'Shoulder strain',
    bodyPart: 'Shoulder',
    severity: 'minor',
    status: 'cleared',
    dateOccurred: '2025-01-10',
    notes: 'Fully recovered. Cleared for full practice.',
    createdBy: 'Coach Smith',
  },
  {
    id: '5',
    athleteId: 'a5',
    athleteName: 'Tyler Brooks',
    sport: 'Basketball',
    injuryType: 'Fracture',
    bodyPart: 'Wrist',
    severity: 'severe',
    status: 'season-ending',
    dateOccurred: '2025-01-20',
    notes: 'Out for season. Surgery required. Will rehab over summer.',
    createdBy: 'Coach Johnson',
  },
];

export default function InjuriesPage() {
  const [injuries] = useState<Injury[]>(mockInjuries);
  const [filter, setFilter] = useState<string>('all');

  const activeInjuries = injuries.filter(i => i.status === 'active' || i.status === 'recovering');
  const severeInjuries = injuries.filter(i => i.severity === 'severe' && (i.status === 'active' || i.status === 'recovering'));

  const filteredInjuries = filter === 'all' 
    ? injuries 
    : injuries.filter(i => i.status === filter);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return 'bg-red-100 text-red-800 border-red-300';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'minor': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-red-500';
      case 'recovering': return 'bg-yellow-500';
      case 'cleared': return 'bg-green-500';
      case 'season-ending': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">🏥 Injury Tracker</h1>
          <p className="text-slate-600">Monitor athlete injuries and recovery</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-red-500">
          <div className="text-sm text-slate-500">Active Cases</div>
          <div className="text-2xl font-bold text-slate-900">{activeInjuries.length}</div>
          <div className="text-xs text-slate-500">Currently injured</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-500">
          <div className="text-sm text-slate-500">Recovering</div>
          <div className="text-2xl font-bold text-slate-900">{injuries.filter(i => i.status === 'recovering').length}</div>
          <div className="text-xs text-slate-500">In rehab</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-orange-500">
          <div className="text-sm text-slate-500">Severe</div>
          <div className="text-2xl font-bold text-slate-900">{severeInjuries.length}</div>
          <div className="text-xs text-slate-500">Serious injuries</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
          <div className="text-sm text-slate-500">Cleared</div>
          <div className="text-2xl font-bold text-slate-900">{injuries.filter(i => i.status === 'cleared').length}</div>
          <div className="text-xs text-slate-500">Ready to play</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'active', 'recovering', 'cleared', 'season-ending'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
              filter === f 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-600 hover:bg-slate-100 border'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {/* Injury List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {filter === 'all' ? 'All Injuries' : `${filter} Injuries`}
            <span className="ml-2 text-sm font-normal text-slate-500">({filteredInjuries.length})</span>
          </h2>
        </div>
        
        {filteredInjuries.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No injuries found in this category.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredInjuries.map(injury => (
              <div key={injury.id} className="p-4 hover:bg-slate-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-slate-900">{injury.athleteName}</span>
                      <span className="text-sm text-slate-500">• {injury.sport}</span>
                    </div>
                    <div className="text-sm text-slate-600 mb-2">
                      {injury.injuryType} — {injury.bodyPart}
                    </div>
                    <div className="text-xs text-slate-500">
                      Occurred: {new Date(injury.dateOccurred).toLocaleDateString()}
                      {injury.expectedReturn && ` • Expected return: ${new Date(injury.expectedReturn).toLocaleDateString()}`}
                    </div>
                    {injury.notes && (
                      <div className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                        📝 {injury.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(injury.severity)}`}>
                      {injury.severity}
                    </span>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(injury.status)}`}></div>
                      <span className="text-xs text-slate-500 capitalize">{injury.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">📋 MSHSL Concussion Protocol</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Remove athlete from play immediately if concussion suspected</li>
          <li>• Must be cleared by licensed healthcare provider before return</li>
          <li>• 7-day minimum rest before return-to-play progression</li>
          <li>• Document all concussions in athlete&apos;s medical file</li>
        </ul>
      </div>
    </div>
  );
}
