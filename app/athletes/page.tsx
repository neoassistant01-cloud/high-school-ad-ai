'use client';
import { mockAthletes, mockSports } from '@/data/mock';
import { useState } from 'react';
import { Athlete } from '@/types';

export default function AthletesPage() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null);

  const filteredAthletes = mockAthletes.filter(athlete => {
    // Grade filter
    if (filter !== 'all' && athlete.grade !== parseInt(filter)) return false;
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      const fullName = `${athlete.firstName} ${athlete.lastName}`.toLowerCase();
      const matchesName = fullName.includes(searchLower);
      const matchesId = athlete.studentId.toLowerCase().includes(searchLower);
      const matchesSport = athlete.sports.some(sportId => {
        const sport = mockSports.find(s => s.id === sportId);
        return sport?.name.toLowerCase().includes(searchLower) || sport?.shortName.toLowerCase().includes(searchLower);
      });
      return matchesName || matchesId || matchesSport;
    }
    return true;
  });

  const getSportNames = (sportIds: string[]) => {
    return sportIds.map(id => mockSports.find(s => s.id === id)?.shortName).join(', ');
  };

  const getFullSportNames = (sportIds: string[]) => {
    return sportIds.map(id => mockSports.find(s => s.id === id)?.name).join(', ');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-slate-900">🏃 Athletes</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
          + Add Athlete
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              type="text"
              placeholder="Search by name, student ID, or sport..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Grades</option>
            <option value="9">9th Grade</option>
            <option value="10">10th Grade</option>
            <option value="11">11th Grade</option>
            <option value="12">12th Grade</option>
          </select>
        </div>
        {search && (
          <div className="mt-2 text-sm text-slate-500">
            Found {filteredAthletes.length} athlete{filteredAthletes.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Athletes Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Grade</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Student ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sports</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredAthletes.map(athlete => (
                <tr key={athlete.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900">{athlete.firstName} {athlete.lastName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">{athlete.grade}th</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{athlete.studentId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{getSportNames(athlete.sports)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      athlete.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                    }`}>{athlete.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedAthlete(athlete)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAthletes.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No athletes found matching your search.
          </div>
        )}
      </div>

      {/* Athlete Detail Modal */}
      {selectedAthlete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedAthlete.firstName} {selectedAthlete.lastName}
                </h2>
                <button
                  onClick={() => setSelectedAthlete(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-slate-500">Grade</div>
                    <div className="font-medium">{selectedAthlete.grade}th Grade</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-500">Student ID</div>
                    <div className="font-medium">{selectedAthlete.studentId}</div>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-slate-500">Sports</div>
                  <div className="font-medium">{getFullSportNames(selectedAthlete.sports)}</div>
                </div>
                
                {selectedAthlete.email && (
                  <div>
                    <div className="text-sm text-slate-500">Email</div>
                    <div className="font-medium">{selectedAthlete.email}</div>
                  </div>
                )}
                
                {selectedAthlete.phone && (
                  <div>
                    <div className="text-sm text-slate-500">Phone</div>
                    <div className="font-medium">{selectedAthlete.phone}</div>
                  </div>
                )}
                
                {selectedAthlete.dateOfBirth && (
                  <div>
                    <div className="text-sm text-slate-500">Date of Birth</div>
                    <div className="font-medium">{new Date(selectedAthlete.dateOfBirth).toLocaleDateString()}</div>
                  </div>
                )}
                
                {selectedAthlete.emergencyContact && (
                  <div className="border-t pt-4 mt-4">
                    <div className="text-sm font-semibold text-slate-700 mb-2">🚨 Emergency Contact</div>
                    <div className="bg-red-50 p-3 rounded-lg">
                      <div className="font-medium">{selectedAthlete.emergencyContact.name}</div>
                      <div className="text-sm text-slate-600">{selectedAthlete.emergencyContact.relationship}</div>
                      <div className="text-sm text-slate-600">{selectedAthlete.emergencyContact.phone}</div>
                    </div>
                  </div>
                )}
                
                <div className="border-t pt-4 mt-4">
                  <div className="text-sm text-slate-500">Status</div>
                  <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded ${
                    selectedAthlete.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                  }`}>{selectedAthlete.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
