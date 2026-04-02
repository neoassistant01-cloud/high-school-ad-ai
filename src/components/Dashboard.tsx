'use client';

import { useState, useEffect } from 'react';
import { Event, Message, Budget, getUpcomingEvents, getMessages, getBudget, getUnreadMessageCount } from '../lib/db';

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// Format date/time
function formatEventDate(date: Date): string {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return date.toLocaleDateString('en-US', { weekday: 'short' });
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatEventTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatMessageTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

// Calendar Widget
function CalendarWidget({ events }: { events: Event[] }) {
  return (
    <div className="widget">
      <div className="widget-header">
        <h3>📅 Upcoming Events</h3>
        <a href="/schedules" className="view-all">View All</a>
      </div>
      <div className="event-list">
        {events.map((event) => (
          <div key={event.id} className="event-item">
            <div className="event-date">
              <span className="date-day">{formatEventDate(event.startTime)}</span>
              <span className="date-time">{formatEventTime(event.startTime)}</span>
            </div>
            <div className="event-details">
              <span className="event-title">{event.title}</span>
              <span className="event-meta">
                <span className="event-team">{event.teamName}</span>
                <span className={`event-type ${event.eventType.toLowerCase()}`}>
                  {event.eventType}
                </span>
              </span>
            </div>
            <div className="event-location">
              📍 {event.location}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Messages Widget
function MessagesWidget({ messages, unreadCount }: { messages: Message[]; unreadCount: number }) {
  return (
    <div className="widget">
      <div className="widget-header">
        <h3>💬 Messages {unreadCount > 0 && <span className="badge">{unreadCount}</span>}</h3>
        <a href="/messages" className="view-all">View All</a>
      </div>
      <div className="message-list">
        {messages.map((message) => (
          <div key={message.id} className={`message-item ${message.read ? 'read' : 'unread'}`}>
            <div className="message-priority-indicator" data-priority={message.priority} />
            <div className="message-content">
              <div className="message-header">
                <span className="message-from">{message.from}</span>
                <span className="message-time">{formatMessageTime(message.timestamp)}</span>
              </div>
              <div className="message-subject">{message.subject}</div>
              <div className="message-preview">{message.preview}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Budget Widget
function BudgetWidget({ budget }: { budget: Budget }) {
  const percentUsed = Math.round((budget.totalSpent / budget.totalAllocated) * 100);
  
  return (
    <div className="widget">
      <div className="widget-header">
        <h3>💰 Budget Overview</h3>
        <a href="/budget" className="view-all">View Details</a>
      </div>
      <div className="budget-summary">
        <div className="budget-total">
          <span className="budget-label">Total Budget</span>
          <span className="budget-value">{formatCurrency(budget.totalAllocated)}</span>
        </div>
        <div className="budget-spent">
          <span className="budget-label">Spent YTD</span>
          <span className="budget-value">{formatCurrency(budget.totalSpent)}</span>
        </div>
        <div className="budget-remaining">
          <span className="budget-label">Remaining</span>
          <span className="budget-value">{formatCurrency(budget.totalAllocated - budget.totalSpent)}</span>
        </div>
      </div>
      <div className="budget-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percentUsed}%` }} />
        </div>
        <span className="progress-label">{percentUsed}% Used</span>
      </div>
      <div className="budget-categories">
        {budget.categories.slice(0, 4).map((cat) => {
          const catPercent = Math.round((cat.spent / cat.allocated) * 100);
          return (
            <div key={cat.name} className="category-row">
              <span className="category-name">{cat.name}</span>
              <div className="category-bar">
                <div 
                  className="category-fill" 
                  style={{ width: `${catPercent}%` }}
                  data-over={catPercent > 90}
                />
              </div>
              <span className="category-amount">{formatCurrency(cat.spent)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Quick Actions
function QuickActions() {
  const actions = [
    { icon: '📋', label: 'New Event', href: '/schedules/new' },
    { icon: '📤', label: 'Send Message', href: '/messages/new' },
    { icon: '💵', label: 'Submit Reimbursement', href: '/budget/expense' },
    { icon: '👥', label: 'Manage Roster', href: '/roster' },
    { icon: '📊', label: 'Generate Report', href: '/reports' },
    { icon: '⚙️', label: 'Settings', href: '/settings' },
  ];

  return (
    <div className="widget quick-actions-widget">
      <div className="widget-header">
        <h3>⚡ Quick Actions</h3>
      </div>
      <div className="actions-grid">
        {actions.map((action) => (
          <a key={action.label} href={action.href} className="action-button">
            <span className="action-icon">{action.icon}</span>
            <span className="action-label">{action.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// Main Dashboard Component
export default function Dashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsData, messagesData, budgetData, unread] = await Promise.all([
          getUpcomingEvents(4),
          getMessages(4),
          getBudget(),
          getUnreadMessageCount()
        ]);
        setEvents(eventsData);
        setMessages(messagesData);
        setBudget(budgetData);
        setUnreadCount(unread);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Athletic Director Dashboard</h1>
          <p className="subtitle">Apple Valley High School</p>
        </div>
        <div className="header-date">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>
      
      <div className="dashboard-grid">
        <CalendarWidget events={events} />
        <MessagesWidget messages={messages} unreadCount={unreadCount} />
        {budget && <BudgetWidget budget={budget} />}
        <QuickActions />
      </div>

      <style jsx>{`
        .dashboard {
          padding: 24px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid #e5e7eb;
        }

        .dashboard-header h1 {
          font-size: 28px;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .subtitle {
          color: #6b7280;
          margin: 4px 0 0;
          font-size: 14px;
        }

        .header-date {
          color: #6b7280;
          font-size: 14px;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
        }

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          color: #6b7280;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e5e7eb;
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <style jsx global>{`
        .widget {
          background: #ffffff;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .widget-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f3f4f6;
        }

        .widget-header h3 {
          font-size: 16px;
          font-weight: 600;
          color: #111827;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .view-all {
          font-size: 13px;
          color: #3b82f6;
          text-decoration: none;
        }

        .view-all:hover {
          text-decoration: underline;
        }

        .badge {
          background: #ef4444;
          color: white;
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 10px;
          font-weight: 600;
        }

        /* Calendar Widget Styles */
        .event-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .event-item {
          display: grid;
          grid-template-columns: 70px 1fr;
          gap: 12px;
          padding: 12px;
          background: #f9fafb;
          border-radius: 8px;
        }

        .event-date {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .date-day {
          font-size: 12px;
          font-weight: 600;
          color: #3b82f6;
        }

        .date-time {
          font-size: 11px;
          color: #6b7280;
        }

        .event-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .event-title {
          font-size: 14px;
          font-weight: 500;
          color: #111827;
        }

        .event-meta {
          display: flex;
          gap: 8px;
          font-size: 12px;
        }

        .event-team {
          color: #6b7280;
        }

        .event-type {
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .event-type.practice {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .event-type.game {
          background: #fef3c7;
          color: #b45309;
        }

        .event-type.meet {
          background: #d1fae5;
          color: #047857;
        }

        .event-type.tournament {
          background: #ede9fe;
          color: #6d28d9;
        }

        .event-location {
          grid-column: 1 / -1;
          font-size: 12px;
          color: #9ca3af;
        }

        /* Messages Widget Styles */
        .message-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .message-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          background: #f9fafb;
          border-radius: 8px;
          cursor: pointer;
        }

        .message-item:hover {
          background: #f3f4f6;
        }

        .message-item.unread {
          background: #eff6ff;
        }

        .message-item.unread:hover {
          background: #dbeafe;
        }

        .message-priority-indicator {
          width: 4px;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .message-priority-indicator[data-priority="urgent"] {
          background: #ef4444;
        }

        .message-priority-indicator[data-priority="high"] {
          background: #f59e0b;
        }

        .message-priority-indicator[data-priority="normal"] {
          background: #d1d5db;
        }

        .message-content {
          flex: 1;
          min-width: 0;
        }

        .message-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .message-from {
          font-size: 13px;
          font-weight: 500;
          color: #111827;
        }

        .message-time {
          font-size: 11px;
          color: #9ca3af;
        }

        .message-subject {
          font-size: 13px;
          color: #374151;
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .message-preview {
          font-size: 12px;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Budget Widget Styles */
        .budget-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 16px;
        }

        .budget-total,
        .budget-spent,
        .budget-remaining {
          display: flex;
          flex-direction: column;
          text-align: center;
          padding: 12px;
          background: #f9fafb;
          border-radius: 8px;
        }

        .budget-label {
          font-size: 11px;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .budget-value {
          font-size: 18px;
          font-weight: 600;
          color: #111827;
          margin-top: 4px;
        }

        .budget-remaining .budget-value {
          color: #059669;
        }

        .budget-progress {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .progress-bar {
          flex: 1;
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6, #1d4ed8);
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .progress-label {
          font-size: 13px;
          font-weight: 500;
          color: #6b7280;
          min-width: 60px;
        }

        .budget-categories {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .category-row {
          display: grid;
          grid-template-columns: 100px 1fr 80px;
          align-items: center;
          gap: 12px;
        }

        .category-name {
          font-size: 13px;
          color: #374151;
        }

        .category-bar {
          height: 6px;
          background: #e5e7eb;
          border-radius: 3px;
          overflow: hidden;
        }

        .category-fill {
          height: 100%;
          background: #3b82f6;
          border-radius: 3px;
        }

        .category-fill[data-over="true"] {
          background: #f59e0b;
        }

        .category-amount {
          font-size: 12px;
          color: #6b7280;
          text-align: right;
        }

        /* Quick Actions Styles */
        .quick-actions-widget {
          grid-column: 1 / -1;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .action-button {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 16px 12px;
          background: #f9fafb;
          border-radius: 8px;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .action-button:hover {
          background: #3b82f6;
          transform: translateY(-2px);
        }

        .action-button:hover .action-label {
          color: white;
        }

        .action-icon {
          font-size: 24px;
        }

        .action-label {
          font-size: 12px;
          color: #374151;
          text-align: center;
        }
      `}</style>
    </div>
  );
}
