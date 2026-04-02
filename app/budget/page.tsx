'use client';
import { mockBudgets, mockSports } from '@/data/mock';
import { useState } from 'react';
import { Budget } from '@/types';

interface NewBudget {
  sportId: string;
  category: string;
  description: string;
  amount: number;
  season: string;
}

export default function BudgetPage() {
  const [budgets, setBudgets] = useState(mockBudgets);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingBudgetId, setDeletingBudgetId] = useState<string | null>(null);
  const [newBudget, setNewBudget] = useState<NewBudget>({
    sportId: 'fb',
    category: 'equipment',
    description: '',
    amount: 0,
    season: 'fall',
  });

  const getSportName = (id: string) => mockSports.find(s => s.id === id)?.name || id;

  const total = budgets.reduce((sum, b) => sum + b.amount, 0);
  const approved = budgets.filter(b => b.approved).reduce((sum, b) => sum + b.amount, 0);
  const pending = total - approved;

  const byCategory = budgets.reduce((acc, b) => {
    if (!acc[b.category]) acc[b.category] = 0;
    acc[b.category] += b.amount;
    return acc;
  }, {} as Record<string, number>);

  const bySport = budgets.reduce((acc, b) => {
    if (!acc[b.sportId]) acc[b.sportId] = 0;
    acc[b.sportId] += b.amount;
    return acc;
  }, {} as Record<string, number>);

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const budgetId = editingBudget?.id || `bud-${Date.now()}`;
    const createdBudget: Budget = {
      id: budgetId,
      sportId: newBudget.sportId,
      season: newBudget.season,
      schoolYear: '2025-26',
      category: newBudget.category as Budget['category'],
      description: newBudget.description,
      amount: newBudget.amount,
      approved: editingBudget?.approved || false,
      createdAt: editingBudget?.createdAt || new Date().toISOString().split('T')[0],
      approvedBy: editingBudget?.approvedBy,
      approvedAt: editingBudget?.approvedAt,
    };
    
    if (editingBudget) {
      setBudgets(budgets.map(b => b.id === editingBudget.id ? createdBudget : b));
    } else {
      setBudgets([...budgets, createdBudget]);
    }
    
    closeForm();
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setNewBudget({
      sportId: budget.sportId,
      category: budget.category,
      description: budget.description,
      amount: budget.amount,
      season: budget.season,
    });
    setShowCreateForm(true);
  };

  const handleDelete = (id: string) => {
    setBudgets(budgets.filter(b => b.id !== id));
    setDeletingBudgetId(null);
  };

  const handleApprove = (id: string) => {
    setBudgets(budgets.map(b => 
      b.id === id ? { ...b, approved: true, approvedBy: 'user-001', approvedAt: new Date().toISOString().split('T')[0] } : b
    ));
  };

  const closeForm = () => {
    setShowCreateForm(false);
    setEditingBudget(null);
    setNewBudget({
      sportId: 'fb',
      category: 'equipment',
      description: '',
      amount: 0,
      season: 'fall',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">💰 Budget Management</h1>
          <p className="text-slate-500 text-sm">Track, request, and approve budget items</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
        >
          <span>+</span> New Request
        </button>
      </div>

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
          <div className="text-sm text-slate-500">Pending Approval</div>
          <div className="text-2xl font-bold text-orange-700">${pending.toLocaleString()}</div>
        </div>
      </div>

      {/* By Category & Sport */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">By Category</h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(byCategory).map(([cat, amt]) => (
                <div key={cat} className="p-3 bg-slate-50 rounded-lg text-center">
                  <div className="text-lg font-bold text-blue-600">${amt.toLocaleString()}</div>
                  <div className="text-xs text-slate-500 capitalize">{cat}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">By Sport</h2>
          </div>
          <div className="p-4 space-y-2">
            {Object.entries(bySport).map(([sportId, amt]) => (
              <div key={sportId} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                <span className="text-sm text-slate-700">{getSportName(sportId)}</span>
                <span className="text-sm font-medium text-slate-900">${amt.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create/Edit Budget Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  {editingBudget ? 'Edit Budget Request' : 'New Budget Request'}
                </h2>
                <button onClick={closeForm} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
              </div>
              <form onSubmit={handleCreateBudget} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sport</label>
                    <select
                      value={newBudget.sportId}
                      onChange={(e) => setNewBudget({...newBudget, sportId: e.target.value})}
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
                      value={newBudget.season}
                      onChange={(e) => setNewBudget({...newBudget, season: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    >
                      <option value="fall">Fall</option>
                      <option value="winter">Winter</option>
                      <option value="spring">Spring</option>
                      <option value="summer">Summer</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newBudget.category}
                    onChange={(e) => setNewBudget({...newBudget, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  >
                    <option value="equipment">Equipment</option>
                    <option value="travel">Travel</option>
                    <option value="uniforms">Uniforms</option>
                    <option value="facilities">Facilities</option>
                    <option value="officials">Officials</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={newBudget.description}
                    onChange={(e) => setNewBudget({...newBudget, description: e.target.value})}
                    placeholder="What is this budget for?"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget({...newBudget, amount: parseInt(e.target.value) || 0})}
                    min="1"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingBudget ? 'Save Changes' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBudgetId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Delete Budget?</h3>
                  <p className="text-sm text-slate-500">This action cannot be undone.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeletingBudgetId(null)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deletingBudgetId)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Budget Items */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-900">Budget Requests</h2>
          <span className="text-sm text-slate-500">{budgets.length} items</span>
        </div>
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sport</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Season</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {budgets.map(budget => (
              <tr key={budget.id} className="hover:bg-slate-50">
                <td className="px-4 py-4 text-sm text-slate-900 font-medium">{getSportName(budget.sportId)}</td>
                <td className="px-4 py-4 text-sm text-slate-500 capitalize">{budget.season}</td>
                <td className="px-4 py-4 text-sm text-slate-500 capitalize">{budget.category}</td>
                <td className="px-4 py-4 text-sm text-slate-900">{budget.description}</td>
                <td className="px-4 py-4 text-sm font-medium text-slate-900">${budget.amount.toLocaleString()}</td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    budget.approved ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                  }`}>{budget.approved ? 'Approved' : 'Pending'}</span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    {!budget.approved && (
                      <button
                        onClick={() => handleApprove(budget.id)}
                        className="text-sm text-green-600 hover:text-green-800 font-medium"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(budget)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingBudgetId(budget.id)}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
