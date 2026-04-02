'use client';
import { mockSports, mockAthletes } from '@/data/mock';

export default function SportsPage() {
  const sportsBySeason = {
    fall: mockSports.filter(s => s.season === 'fall'),
    winter: mockSports.filter(s => s.season === 'winter'),
    spring: mockSports.filter(s => s.season === 'spring'),
  };

  const getRosterCount = (sportId: string) => {
    return mockAthletes.filter(a => a.sports.includes(sportId)).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">⚽ Sports Programs</h1>
        <div className="text-sm text-slate-500">
          Total: {mockSports.length} sports | {mockAthletes.length} athletes
        </div>
      </div>
      
      {Object.entries(sportsBySeason).map(([season, sports]) => (
        <div key={season} className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-semibold text-slate-900 capitalize">🏈 {season} Sports</h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sports.map(sport => {
                const rosterCount = getRosterCount(sport.id);
                return (
                  <div key={sport.id} className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{sport.name}</h3>
                        <span className="text-xs px-2 py-1 bg-slate-100 rounded">{sport.shortName}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{rosterCount}</div>
                        <div className="text-xs text-slate-500">athletes</div>
                      </div>
                    </div>
                    <div className="space-y-1 text-sm text-slate-500">
                      <div>Gender: {sport.gender === 'B' ? 'Boys/Girls' : sport.gender === 'F' ? 'Girls' : sport.gender === 'G' ? 'Girls' : 'Boys'}</div>
                      <div>PIRL: {sport.isPIRLSport ? '✓ Yes' : '—'}</div>
                      <div>Physical Required: {sport.requiresPhysical ? '✓ Yes' : '—'}</div>
                      {sport.maxRosterSize && (
                        <div className={rosterCount >= sport.maxRosterSize ? 'text-orange-600' : ''}>
                          Max Roster: {rosterCount}/{sport.maxRosterSize}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
