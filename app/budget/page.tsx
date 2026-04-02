'use client';
import { mockBudgets, mockSports } from '@/data/mock';

export default function BudgetPage() {
  const getSportName = (id: string) => mockSports.find(s => s.id === id)?.name || id;

  const total = mockBudgets.reduce((sum, b) => sum + b.amount, 0);
  const approved = mockBudgets.filter(b => b.approved).reduce((sum, b) => sum + b.amount, 0);
  const pending = total - approved;

  const byCategory = mockBudgets.reduce((acc, b) => {
    if (!acc[b.category]) acc[b.category] = 0;
    acc[b.category] += b.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">💰 Budget Management</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <div className="text-sm text-slate-500">Total Budget</div>
          <div className="text-2xl font-bold text-slate-900">${total.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-green-500">
          <div className="text-sm text-slate-500">Approved</div>
          <div className="text-2xl font-bold text-green-700">${approved.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-orange-500">
          <div className="text-sm text-slate-500">Pending</div>
          <div className="text-2xl font-bold text-orange-700">${pending.toLocaleString()}</div>
        </div>
      </div>

      {/* By Category */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">By Category</h2>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(byCategory).map(([cat, amt]) => (
              <div key={cat} className="p-3 bg-slate-50 rounded-lg text-center">
                <div className="text-lg font-bold text-blue-600">${amt.toLocaleString()}</div>
                <div className="text-xs text-slate-500 capitalize">{cat}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget Items */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Budget Requests</h2>
        </div>
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sport</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {mockBudgets.map(budget => (
              <tr key={budget.id}>
                <td className="px-6 py-4 text-sm text-slate-900">{getSportName(budget.sportId)}</td>
                <td className="px-6 py-4 text-sm text-slate-500 capitalize">{budget.category}</td>
                <td className="px-6 py-4 text-sm text-slate-900">{budget.description}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-900">${budget.amount.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    budget.approved ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                  }`}>{budget.approved ? 'Approved' : 'Pending'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
