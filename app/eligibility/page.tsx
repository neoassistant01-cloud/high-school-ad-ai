'use client';
import { mockEligibilityChecks, mockAthletes, mockSports } from '@/data/mock';
import { mshslComplianceRules } from '@/data/mshsl-compliance';

export default function EligibilityPage() {
  const getAthleteName = (id: string) => {
    const a = mockAthletes.find(a => a.id === id);
    return a ? `${a.firstName} ${a.lastName}` : id;
  };

  const getSportName = (id: string) => {
    return mockSports.find(s => s.id === id)?.name || id;
  };

  const groupedRules = mshslComplianceRules.reduce((acc, rule) => {
    if (!acc[rule.category]) acc[rule.category] = [];
    acc[rule.category].push(rule);
    return acc;
  }, {} as Record<string, typeof mshslComplianceRules>);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">✅ Eligibility Management</h1>

      {/* Current Eligibility Status */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Active Eligibility Checks</h2>
        </div>
        <div className="p-4">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Athlete</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sport</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Season</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Last Checked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {mockEligibilityChecks.map(check => (
                <tr key={check.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{getAthleteName(check.athleteId)}</td>
                  <td className="px-4 py-3 text-slate-500">{getSportName(check.sportId)}</td>
                  <td className="px-4 py-3 text-slate-500 capitalize">{check.season}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      check.status === 'eligible' ? 'bg-green-100 text-green-800' :
                      check.status === 'ineligible' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>{check.status}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-sm">{new Date(check.checkedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MSHSL Compliance Rules */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">📋 MSHSL Compliance Rules</h2>
        </div>
        <div className="p-4">
          {Object.entries(groupedRules).map(([category, rules]) => (
            <div key={category} className="mb-6">
              <h3 className="font-medium text-slate-700 capitalize mb-3">{category} Requirements</h3>
              <div className="space-y-2">
                {rules.map(rule => (
                  <div key={rule.id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="font-medium text-slate-900">{rule.name}</div>
                      {rule.mshslReference && (
                        <span className="text-xs text-slate-500">MSHSL {rule.mshslReference}</span>
                      )}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">{rule.description}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
