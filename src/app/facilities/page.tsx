'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Facility, 
  Booking, 
  getFacilities, 
  getBookings, 
  createBooking,
  deleteBooking,
  teams 
} from '../../lib/db-facilities';

// Format time for display
function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// Get today's date in YYYY-MM-DD format
function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

// Facility Type Icon
function getFacilityIcon(type: string): string {
  switch (type) {
    case 'gym': return '🏀';
    case 'field': return '🏈';
    case 'court': return '🎾';
    case 'pool': return '🏊';
    case 'track': return '田径';
    default: return '📍';
  }
}

// Booking Modal Component
function BookingModal({ 
  facility, 
  selectedDate,
  onClose, 
  onSuccess 
}: { 
  facility: Facility; 
  selectedDate: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState('');
  const [teamId, setTeamId] = useState('');
  const [startTime, setStartTime] = useState('15:00');
  const [endTime, setEndTime] = useState('17:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const team = teams.find(t => t.id === teamId);
      await createBooking({
        facilityId: facility.id,
        facilityName: facility.name,
        teamId,
        teamName: team?.name || '',
        title,
        startTime: new Date(`${selectedDate}T${startTime}`),
        endTime: new Date(`${selectedDate}T${endTime}`),
        date: selectedDate,
        status: 'confirmed'
      });
      onSuccess();
      onClose();
    } catch {
      setError('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Book {facility.name}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Varsity Practice"
              required
            />
          </div>
          <div className="form-group">
            <label>Team</label>
            <select value={teamId} onChange={e => setTeamId(e.target.value)} required>
              <option value="">Select a team...</option>
              {teams.map(team => (
                <option key={team.id} value={team.id}>{team.name}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Main Facilities Page
export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [facilitiesData, bookingsData] = await Promise.all([
        getFacilities(),
        getBookings(selectedDate)
      ]);
      setFacilities(facilitiesData);
      setBookings(bookingsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleDateChange(date: string) {
    setSelectedDate(date);
    getBookings(date).then(setBookings);
  }

  function openBookingModal(facility: Facility) {
    setSelectedFacility(facility);
    setShowModal(true);
  }

  async function handleDeleteBooking(id: string) {
    if (confirm('Are you sure you want to cancel this booking?')) {
      await deleteBooking(id);
      const updatedBookings = await getBookings(selectedDate);
      setBookings(updatedBookings);
    }
  }

  // Get bookings for a specific facility on the selected date
  function getFacilityBookings(facilityId: string): Booking[] {
    return bookings.filter(b => b.facilityId === facilityId);
  }

  if (loading) {
    return <div className="loading">Loading facilities...</div>;
  }

  // Simple date navigation
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }

  return (
    <div className="facilities-page">
      <header className="page-header">
        <h1>📅 Facility Booking</h1>
        <p className="subtitle">Manage gym, field, and facility reservations</p>
      </header>

      <div className="date-selector">
        {dates.map(date => (
          <button
            key={date}
            className={`date-btn ${date === selectedDate ? 'active' : ''}`}
            onClick={() => handleDateChange(date)}
          >
            <span className="date-day">
              {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
            </span>
            <span className="date-num">{new Date(date).getDate()}</span>
          </button>
        ))}
      </div>

      <div className="facilities-grid">
        {facilities.map(facility => {
          const facilityBookings = getFacilityBookings(facility.id);
          return (
            <div key={facility.id} className="facility-card">
              <div className="facility-header">
                <span className="facility-icon">{getFacilityIcon(facility.type)}</span>
                <div className="facility-info">
                  <h3>{facility.name}</h3>
                  <span className="facility-meta">
                    {facility.location} • Cap: {facility.capacity}
                  </span>
                </div>
                <button 
                  className="book-btn"
                  onClick={() => openBookingModal(facility)}
                >
                  + Book
                </button>
              </div>
              <div className="bookings-list">
                {facilityBookings.length === 0 ? (
                  <p className="no-bookings">No bookings for this date</p>
                ) : (
                  facilityBookings.map(booking => (
                    <div key={booking.id} className="booking-item">
                      <div className="booking-time">
                        {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                      </div>
                      <div className="booking-details">
                        <span className="booking-title">{booking.title}</span>
                        <span className="booking-team">{booking.teamName}</span>
                      </div>
                      <button 
                        className="delete-btn"
                        onClick={() => handleDeleteBooking(booking.id)}
                        title="Cancel booking"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && selectedFacility && (
        <BookingModal
          facility={selectedFacility}
          selectedDate={selectedDate}
          onClose={() => setShowModal(false)}
          onSuccess={loadData}
        />
      )}

      <style jsx>{`
        .facilities-page {
          padding: 24px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .page-header {
          margin-bottom: 24px;
        }

        .page-header h1 {
          font-size: 28px;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .subtitle {
          color: #6b7280;
          margin: 4px 0 0;
        }

        .date-selector {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          overflow-x: auto;
          padding-bottom: 8px;
        }

        .date-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px 16px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          min-width: 60px;
        }

        .date-btn:hover {
          border-color: #3b82f6;
        }

        .date-btn.active {
          background: #3b82f6;
          border-color: #3b82f6;
          color: white;
        }

        .date-day {
          font-size: 12px;
          text-transform: uppercase;
        }

        .date-num {
          font-size: 20px;
          font-weight: 600;
        }

        .facilities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 16px;
        }

        .facility-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }

        .facility-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
        }

        .facility-icon {
          font-size: 28px;
        }

        .facility-info {
          flex: 1;
        }

        .facility-info h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #111827;
        }

        .facility-meta {
          font-size: 12px;
          color: #6b7280;
        }

        .book-btn {
          padding: 8px 16px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s;
        }

        .book-btn:hover {
          background: #1d4ed8;
        }

        .bookings-list {
          padding: 12px;
          min-height: 80px;
        }

        .no-bookings {
          color: #9ca3af;
          font-size: 13px;
          text-align: center;
          padding: 20px;
        }

        .booking-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          background: #f9fafb;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .booking-time {
          font-size: 12px;
          font-weight: 500;
          color: #3b82f6;
          min-width: 100px;
        }

        .booking-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .booking-title {
          font-size: 13px;
          color: #111827;
        }

        .booking-team {
          font-size: 11px;
          color: #6b7280;
        }

        .delete-btn {
          width: 24px;
          height: 24px;
          border: none;
          background: #fee2e2;
          color: #dc2626;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
        }

        .delete-btn:hover {
          background: #fecaca;
        }

        .loading {
          text-align: center;
          padding: 40px;
          color: #6b7280;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
        }

        .modal {
          background: white;
          border-radius: 12px;
          padding: 24px;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          color: #6b7280;
          cursor: pointer;
        }

        .form-group {
          margin-bottom: 16px;
        }

        .form-group label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 10px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .error {
          color: #dc2626;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 20px;
        }

        .btn-secondary {
          padding: 10px 16px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          background: white;
          color: #374151;
          cursor: pointer;
        }

        .btn-primary {
          padding: 10px 16px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }

        .btn-primary:disabled {
          opacity: 0.6;
        }
      `}</style>
    </div>
  );
}
