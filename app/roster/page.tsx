'use client';
import { mockAthletes, mockSports, mockRoster, mockAthletesWithAcademics } from '@/data/mock';
import { useState } from 'react';
import { Athlete, RosterEntry, AthleteAcademics, Sport } from '@/types';

// Helper to get athlete by ID
const getAthlete = (id: string): Athlete | undefined => 
  mockAthletes.find(a => a.id === id);

// Helper to get sport by ID
const getSport = (id: string): Sport | undefined => 
  mockSports.find(s => s.id === id);

// Helper to get academics
const getAcademics = (athleteId: string): AthleteAcademics | undefined => 
  mockAthletesWithAcademics[athleteId];

// Check if athlete is eligible (not on roster or has issues)
const getEligibilityWarnings = (athleteId: string): string[] => {
  const warnings: string[] = [];
  const academics = getAcademics(athleteId);
  
  if (!academics) return ['No academic record found'];
  
  // Check GPA threshold (2.0 for MSHSL eligibility)
  if (academics.gpa < 2.0) {
    warnings.push(`Low GPA: ${academics.gpa.toFixed(2)} (below 2.0)`);
  } else if (academics.gpa < 2.5) {
    warnings.push(`Warning: GPA ${academics.gpa.toFixed(2)} (below 2.5)`);
  }
  
  // Check physical
  if (!academics.hasPhysical) {
    warnings.push('Missing physical exam');
  } else if (academics.physicalExpiry) {
    const expiryDate = new Date(academics.physicalExpiry);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilExpiry < 0) {
      warnings.push('Physical expired');
    } else if (daysUntilExpiry < 30) {
      warnings.push(`Physical expires in ${daysUntilExpiry} days`);
    }
  }
  
  // Check required forms
  if (!academics.hasConsentForm) warnings.push('Missing consent form');
  if (!academics.hasConcussionForm) warnings.push('Missing concussion form');
  if (!academics.hasTransportForm) warnings.push('Missing transport form');
  
  return warnings;
};

// Roster entry with athlete data
interface RosterAthlete extends RosterEntry {
  athlete: Athlete;
  academics?: AthleteAcademics;
  warnings: string[];
}

export default function RosterPage() {
  const [selectedSport, setSelectedSport] = useState<string>('all');
  const [selectedSeason, setSelectedSeason] = useState<string>('all');
  const [selectedAthlete, setSelectedAthlete] = useState<RosterAthlete | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Filter roster entries
  const filteredRoster = mockRoster.filter((entry: RosterEntry) => {
    const athlete = getAthlete(entry.athleteId);
    if (!athlete) return false;
    
    const sport = getSport(entry.sportId);
    
    if (selectedSport !== 'all' && entry.sportId !== selectedSport) return false;
    if (selectedSeason !== 'all' && sport?.season !== selectedSeason) return false;
    if (entry.status !== 'active') return false;
    
    return true;
  });
  
  // Build roster with athlete data
  const rosterWithAthletes: RosterAthlete[] = filteredRoster.map((entry: RosterEntry) => {
    const athlete = getAthlete(entry.athleteId)!;
    const academics = getAcademics(entry.athleteId);
    const warnings = getEligibilityWarnings(entry.athleteId);
    return { ...entry, athlete, academics, warnings };
  });
  
  // Group by sport for display
  const groupedRoster = rosterWithAthletes.reduce((acc, entry) => {
    const sportName = getSport(entry.sportId)?.name || entry.sportId;
    if (!acc[sportName]) acc[sportName] = [];
    acc[sportName].push(entry);
    return acc;
  }, {} as Record<string, RosterAthlete[]>);
  
  // Get unique seasons from sports
  const seasons = Array.from(new Set(mockSports.map(s => s.season)));
  
  // Calculate roster count per sport
  const rosterCounts = mockRoster
    .filter(e => e.status === 'active')
    .reduce((acc, entry) => {
      acc[entry.sportId] = (acc[entry.sportId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-slate-900">👥 Roster Management</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          + Add Athlete to Roster
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <select 
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Seasons</option>
            {seasons.map(season => (
              <option key={season} value={season} className="capitalize">{season}</option>
            ))}
          </select>
          
          <select 
            value={selectedSport}
            onChange={(e) => setSelectedSport(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Sports ({filteredRoster.length} total)</option>
            {mockSports.map(sport => (
              <option key={sport.id} value={sport.id}>
                {sport.name} ({rosterCounts[sport.id] || 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Eligibility Warning Banner */}
      {rosterWithAthletes.some(r => r.warnings.length > 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="font-semibold text-yellow-800">Eligibility Warnings</h3>
              <p className="text-sm text-yellow-700 mt-1">
                {rosterWithAthletes.filter(r => r.warnings.length > 0).length} athlete(s) have eligibility issues that need attention.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Roster by Sport */}
      <div className="space-y-6">
        {Object.entries(groupedRoster).map(([sportName, athletes]) => {
          const sport = getSport(athletes[0].sportId);
          const maxSize = sport?.maxRosterSize;
          
          return (
            <div key={sportName} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{sportName}</h2>
                  <p className="text-sm text-slate-500 capitalize">{athletes[0].season} • {athletes[0].schoolYear}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    maxSize && athletes.length > maxSize 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {athletes.length}{maxSize ? ` / ${maxSize}` : ''} athletes
                  </span>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">#</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Athlete</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Grade</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Position</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Eligibility</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {athletes.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <span className="text-lg font-bold text-slate-700">
                            {entry.jerseyNumber || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">
                              {entry.athlete.firstName} {entry.athlete.lastName}
                            </span>
                            {entry.isCaptain && (
                              <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                                Cpt
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">{entry.athlete.studentId}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm">{entry.athlete.grade}th</span>
                        </td>
                        <td className="px-4 py-3">
                          <input 
                            type="text" 
                            defaultValue={entry.position}
                            className="w-32 px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                            placeholder="Position"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select 
                            defaultValue={entry.role}
                            className="px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="varsity">Varsity</option>
                            <option value="jv">JV</option>
                            <option value="junior-high">Junior High</option>
                            <option value="freshman">Freshman</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          {entry.warnings.length > 0 ? (
                            <button
                              onClick={() => setSelectedAthlete(entry)}
                              className="flex items-center gap-1 text-left"
                            >
                              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                                {entry.warnings.length} issue{entry.warnings.length > 1 ? 's' : ''}
                              </span>
                            </button>
                          ) : entry.academics ? (
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                                Eligible
                              </span>
                              <span className="text-xs text-slate-500">
                                GPA: {entry.academics.gpa.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded">
                              Unknown
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedAthlete(entry)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3"
                          >
                            View
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
        
        {rosterWithAthletes.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center text-slate-500">
            No roster entries found. Select different filters or add athletes to a roster.
          </div>
        )}
      </div>

      {/* Athlete Detail Modal */}
      {selectedAthlete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedAthlete.athlete.firstName} {selectedAthlete.athlete.lastName}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {selectedAthlete.athlete.studentId} • {selectedAthlete.athlete.grade}th Grade
                  </p>
                </div>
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
                {/* Roster Info */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Roster Information</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-blue-700">Sport:</span>
                      <span className="ml-2 font-medium">{getSport(selectedAthlete.sportId)?.name}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Season:</span>
                      <span className="ml-2 font-medium capitalize">{selectedAthlete.season}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Jersey #:</span>
                      <input 
                        type="number" 
                        defaultValue={selectedAthlete.jerseyNumber || ''}
                        className="ml-2 w-16 px-2 py-0.5 border border-blue-300 rounded"
                        placeholder="#"
                      />
                    </div>
                    <div>
                      <span className="text-blue-700">Role:</span>
                      <span className="ml-2 font-medium capitalize">{selectedAthlete.role.replace('-', ' ')}</span>
                    </div>
                  </div>
                </div>
                
                {/* Eligibility Status */}
                <div>
                  <h3 className="font-semibold text-slate-700 mb-2">Academic Eligibility</h3>
                  {selectedAthlete.academics ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="text-slate-600">GPA</span>
                        <span className={`font-bold ${
                          selectedAthlete.academics.gpa >= 2.5 ? 'text-green-600' : 
                          selectedAthlete.academics.gpa >= 2.0 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {selectedAthlete.academics.gpa.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                          <span className="text-slate-600">Physical Exam</span>
                          <span className={`text-sm ${selectedAthlete.academics.hasPhysical ? 'text-green-600' : 'text-red-600'}`}>
                            {selectedAthlete.academics.hasPhysical 
                              ? `Valid until ${selectedAthlete.academics.physicalExpiry || 'Unknown'}` 
                              : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                          <span className="text-slate-600">Consent Form</span>
                          <span className={`text-sm ${selectedAthlete.academics.hasConsentForm ? 'text-green-600' : 'text-red-600'}`}>
                            {selectedAthlete.academics.hasConsentForm ? 'Submitted' : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                          <span className="text-slate-600">Concussion Form</span>
                          <span className={`text-sm ${selectedAthlete.academics.hasConcussionForm ? 'text-green-600' : 'text-red-600'}`}>
                            {selectedAthlete.academics.hasConcussionForm ? 'Submitted' : 'Missing'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                          <span className="text-slate-600">Transport Form</span>
                          <span className={`text-sm ${selectedAthlete.academics.hasTransportForm ? 'text-green-600' : 'text-red-600'}`}>
                            {selectedAthlete.academics.hasTransportForm ? 'Submitted' : 'Missing'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500">No academic record found.</p>
                  )}
                </div>
                
                {/* Warnings */}
                {selectedAthlete.warnings.length > 0 && (
                  <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                    <h3 className="font-semibold text-red-800 mb-2">⚠️ Eligibility Issues</h3>
                    <ul className="space-y-1">
                      {selectedAthlete.warnings.map((warning, i) => (
                        <li key={i} className="text-sm text-red-700 flex items-center gap-2">
                          <span>•</span> {warning}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {/* Contact Info */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-slate-700 mb-2">Emergency Contact</h3>
                  {selectedAthlete.athlete.emergencyContact && (
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <div className="font-medium">{selectedAthlete.athlete.emergencyContact.name}</div>
                      <div className="text-sm text-slate-600">
                        {selectedAthlete.athlete.emergencyContact.relationship} • {selectedAthlete.athlete.emergencyContact.phone}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Athlete Modal (simplified placeholder) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900">Add Athlete to Roster</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Sport</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg">
                  <option value="">Choose a sport...</option>
                  {mockSports.map(sport => (
                    <option key={sport.id} value={sport.id}>{sport.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Athlete</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg">
                  <option value="">Choose an athlete...</option>
                  {mockAthletes.map(athlete => (
                    <option key={athlete.id} value={athlete.id}>
                      {athlete.firstName} {athlete.lastName} ({athlete.grade}th)
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Jersey Number</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg"
                    placeholder="e.g., 23"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Position</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg"
                    placeholder="e.g., Guard"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg">
                  <option value="varsity">Varsity</option>
                  <option value="jv">JV</option>
                  <option value="junior-high">Junior High</option>
                  <option value="freshman">Freshman</option>
                </select>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add to Roster
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
