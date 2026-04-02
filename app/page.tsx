'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  mockAthletes, 
  mockSports, 
  mockSchedule, 
  mockBudgets, 
  mockMessages,
  mockEligibilityChecks,
  mockAthletesWithAcademics,

} from '@/data/mock';

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const totalAthletes = mockAthletes.length;
  const activeSports = mockSports.length;
  const unreadMessages = mockMessages.filter(m => !m.read).length;

  const thisWeek = new Date();
  thisWeek.setDate(thisWeek.getDate() + 7);
  const thisWeekEvents = mockSchedule.filter(e => 
    new Date(e.startTime) <= thisWeek && new Date(e.startTime) >= new Date() && !e.cancelled
  ).length;

  const totalBudget = mockBudgets.reduce((sum, b) => sum + b.amount, 0);
  const approvedBudget = mockBudgets.filter(b => b.approved).reduce((sum, b) => sum + b.amount, 0);

  const recentMessages = mockMessages.slice(0, 3);
  const nextEvents = mockSchedule
    .filter(e => new Date(e.startTime) >= new Date() && !e.cancelled)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 4);

  // Eligibility alerts from mock data
  const eligibilityAlerts: { type: string; athlete: string; message: string; severity: string }[] = [];
  
  // Check pending eligibility
  mockEligibilityChecks.forEach(check => {
    if (check.status === 'pending') {
      const athlete = mockAthletes.find(a => a.id === check.athleteId);
      const failedCheck = check.checks.find(c => !c.passed);
      if (athlete && failedCheck) {
        eligibilityAlerts.push({
          type: 'Eligibility',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: failedCheck.notes || 'Requires review',
          severity: 'urgent',
        });
      }
    }
  });

  // Check academic issues (GPA < 2.0 for MSHSL eligibility)
  Object.entries(mockAthletesWithAcademics).forEach(([athleteId, acad]) => {
    if (acad.gpa < 2.0) {
      const athlete = mockAthletes.find(a => a.id === athleteId);
      if (athlete) {
        eligibilityAlerts.push({
          type: 'Academic',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: `GPA: ${acad.gpa.toFixed(2)} - Below 2.0 threshold`,
          severity: 'urgent',
        });
      }
    }
  });

  // Check missing physicals
  Object.entries(mockAthletesWithAcademics).forEach(([athleteId, acad]) => {
    if (!acad.hasPhysical && acad.physicalExpiry === '') {
      const athlete = mockAthletes.find(a => a.id === athleteId);
      if (athlete) {
        eligibilityAlerts.push({
          type: 'Physical',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: 'Missing physical exam',
          severity: 'high',
        });
      }
    }
  });

  // Check expiring physicals (within 30 days)
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  Object.entries(mockAthletesWithAcademics).forEach(([athleteId, acad]) => {
    if (acad.hasPhysical && acad.physicalExpiry && acad.physicalExpiry !== '') {
      const expiry = new Date(acad.physicalExpiry);
      if (expiry <= thirtyDaysFromNow) {
        const athlete = mockAthletes.find(a => a.id === athleteId);
        if (athlete) {
          eligibilityAlerts.push({
            type: 'Physical',
            athlete: `${athlete.firstName} ${athlete.lastName}`,
            message: `Physical expires ${acad.physicalExpiry}`,
            severity: 'warning',
          });
        }
      }
    }
  });

  // Check missing forms
  Object.entries(mockAthletesWithAcademics).forEach(([athleteId, acad]) => {
    if (!acad.hasConsentForm) {
      const athlete = mockAthletes.find(a => a.id === athleteId);
      if (athlete) {
        eligibilityAlerts.push({
          type: 'Form',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: 'Missing consent form',
          severity: 'warning',
        });
      }
    }
    if (!acad.hasConcussionForm) {
      const athlete = mockAthletes.find(a => a.id === athleteId);
      if (athlete) {
        eligibilityAlerts.push({
          type: 'Form',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: 'Missing concussion form',
          severity: 'warning',
        });
      }
    }
    if (!acad.hasTransportForm) {
      const athlete = mockAthletes.find(a => a.id === athleteId);
      if (athlete) {
        eligibilityAlerts.push({
          type: 'Form',
          athlete: `${athlete.firstName} ${athlete.lastName}`,
          message: 'Missing transport form',
          severity: 'warning',
        });
      }
    }
  });

  // Quick links for AD tasks
  const quickLinks = [
    { label: 'Ask AI', href: '/assistant', icon: '🤖', color: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100' },
    { label: 'Add Athlete', href: '/athletes', icon: '➕', color: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100' },
    { label: 'New Event', href: '/schedule', icon: '📅', color: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' },
    { label: 'Budget Request', href: '/budget', icon: '💵', color: 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-slate-900">🏈 Athletic Director Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome back, Cory! Here&apos;s your program overview.</p>
      </div>

      {/* Eligibility Alerts - Critical for AD */}
      {eligibilityAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg shadow">
          <div className="p-4 border-b border-red-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-red-800">⚠️ Eligibility Alerts ({eligibilityAlerts.length})</h2>
            <Link href="/eligibility" className="text-sm text-red-700 hover:underline">Review all →</Link>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {eligibilityAlerts.slice(0, 6).map((alert, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === 'urgent' ? 'bg-red-100 border-red-500' :
                    alert.severity === 'high' ? 'bg-orange-100 border-orange-500' :
                    'bg-yellow-100 border-yellow-500'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="font-medium text-slate-900 text-sm">{alert.athlete}</div>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      alert.severity === 'urgent' ? 'bg-red-200 text-red-800' :
                      alert.severity === 'high' ? 'bg-orange-200 text-orange-800' :
                      'bg-yellow-200 text-yellow-800'
                    }`}>{alert.type}</span>
                  </div>
                  <div className="text-sm text-slate-600 mt-1">{alert.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickLinks.map((link, idx) => (
          <Link key={idx} href={link.href} className={`p-4 rounded-lg border ${link.color} transition-all hover:shadow-md text-center`}>
            <div className="text-2xl mb-1">{link.icon}</div>
            <div className="font-medium text-sm">{link.label}</div>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Athletes */}
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm text-slate-500">Total Athletes</div>
              <div className="text-3xl font-bold text-slate-900">{totalAthletes}</div>
            </div>
            <span className="text-2xl">🏃</span>
          </div>
          <div className="text-sm text-green-600 mt-2">+12 this season</div>
        </div>
        
        {/* Active Sports */}
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-green-500">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm text-slate-500">Active Sports</div>
              <div className="text-3xl font-bold text-slate-900">{activeSports}</div>
            </div>
            <span className="text-2xl">⚽</span>
          </div>
          <div className="text-sm text-slate-500 mt-2">PIRL & MSHSL</div>
        </div>
        
        {/* This Week */}
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-orange-500">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm text-slate-500">This Week</div>
              <div className="text-3xl font-bold text-slate-900">{thisWeekEvents}</div>
            </div>
            <span className="text-2xl">📅</span>
          </div>
          <div className="text-sm text-slate-500 mt-2">Events scheduled</div>
        </div>
        
        {/* Unread Messages */}
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-red-500">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm text-slate-500">Unread Messages</div>
              <div className="text-3xl font-bold text-slate-900">{unreadMessages}</div>
            </div>
            <span className="text-2xl">✉️</span>
          </div>
          <div className={`text-sm mt-2 ${unreadMessages > 0 ? 'text-red-600 font-medium' : 'text-green-600'}`}>
            {unreadMessages > 0 ? 'Action needed' : 'All clear'}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">📅 Upcoming Events</h2>
            <Link href="/schedule" className="text-sm text-blue-600 hover:underline">View all →</Link>
          </div>
          <div className="p-4">
            {nextEvents.length === 0 ? (
              <p className="text-slate-500">No upcoming events</p>
            ) : (
              <div className="space-y-3">
                {nextEvents.map(event => {
                  const sport = mockSports.find(s => s.id === event.sportId);
                  return (
                    <div key={event.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-lg">
                          {sport?.shortName || '🏃'}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{event.title}</div>
                          <div className="text-sm text-slate-500">{sport?.name} • {event.location}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-slate-700">
                          {new Date(event.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-xs text-slate-500">
                          {new Date(event.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Messages */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">✉️ Messages</h2>
            <div className="flex items-center gap-2">
              {unreadMessages > 0 && <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">{unreadMessages} unread</span>}
              <Link href="/messages" className="text-sm text-blue-600 hover:underline">View all →</Link>
            </div>
          </div>
          <div className="p-4">
            {recentMessages.length === 0 ? (
              <p className="text-slate-500">No messages</p>
            ) : (
              <div className="space-y-3">
                {recentMessages.map(msg => (
                  <div key={msg.id} className={`p-3 rounded-lg ${!msg.read ? 'bg-blue-50 border-l-4 border-blue-500' : 'bg-slate-50'}`}>
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-medium text-slate-900 text-sm">{msg.subject}</div>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        msg.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                        msg.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>{msg.priority}</span>
                    </div>
                    <div className="text-sm text-slate-600 line-clamp-1">{msg.body}</div>
                    <div className="text-xs text-slate-400 mt-1">{new Date(msg.createdAt).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Budget Overview */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-900">💰 Budget Overview</h2>
          <Link href="/budget" className="text-sm text-blue-600 hover:underline">Manage budget →</Link>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <div className="text-sm text-slate-500">Total Budget</div>
              <div className="text-2xl font-bold text-slate-900">${totalBudget.toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-sm text-green-700">Approved</div>
              <div className="text-2xl font-bold text-green-700">${approvedBudget.toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="text-sm text-orange-700">Pending</div>
              <div className="text-2xl font-bold text-orange-700">${(totalBudget - approvedBudget).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
