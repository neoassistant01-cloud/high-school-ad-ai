'use client';
import { mockMessages, mockUsers, mockSports } from '@/data/mock';
import { useState } from 'react';

interface NewMessage {
  recipientId: string;
  subject: string;
  body: string;
  priority: string;
}

export default function MessagesPage() {
  const [filter, setFilter] = useState('all');
  const [messages, setMessages] = useState(mockMessages);
  const [showCompose, setShowCompose] = useState(false);
  const [newMessage, setNewMessage] = useState<NewMessage>({
    recipientId: '',
    subject: '',
    body: '',
    priority: 'normal',
  });

  const getSenderName = (id: string, type: string) => {
    if (type === 'system') return 'System';
    const user = mockUsers.find(u => u.id === id);
    return user ? `${user.firstName} ${user.lastName}` : id;
  };

  const getRecipientName = (id: string) => {
    const user = mockUsers.find(u => u.id === id);
    return user ? `${user.firstName} ${user.lastName}` : id;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const messageId = `msg-${Date.now()}`;
    
    const createdMessage = {
      id: messageId,
      senderId: 'user-001', // AD
      senderType: 'ad' as const,
      recipientId: newMessage.recipientId,
      recipientType: 'coach' as const,
      subject: newMessage.subject,
      body: newMessage.body,
      priority: newMessage.priority as 'low' | 'normal' | 'high' | 'urgent',
      read: false,
      createdAt: new Date().toISOString(),
    };
    
    setMessages([createdMessage, ...messages]);
    setShowCompose(false);
    setNewMessage({
      recipientId: '',
      subject: '',
      body: '',
      priority: 'normal',
    });
  };

  const filtered = filter === 'all' 
    ? messages 
    : filter === 'unread' 
      ? messages.filter(m => !m.read)
      : messages.filter(m => m.read);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">✉️ Messages</h1>
          <p className="text-slate-500 text-sm">Communicate with coaches and staff</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCompose(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
          >
            <span>+</span> Compose
          </button>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg"
          >
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">New Message</h2>
                <button onClick={() => setShowCompose(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
              </div>
              <form onSubmit={handleSendMessage} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">To</label>
                  <select
                    value={newMessage.recipientId}
                    onChange={(e) => setNewMessage({...newMessage, recipientId: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  >
                    <option value="">Select recipient...</option>
                    {mockUsers.filter(u => u.role === 'coach').map(user => (
                      <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} - {mockSports.find(s => s.id === user.sportIds?.[0])?.name || 'Coach' || 'Coach'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={newMessage.subject}
                    onChange={(e) => setNewMessage({...newMessage, subject: e.target.value})}
                    placeholder="Enter subject"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={newMessage.priority}
                    onChange={(e) => setNewMessage({...newMessage, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                  <textarea
                    value={newMessage.body}
                    onChange={(e) => setNewMessage({...newMessage, body: e.target.value})}
                    placeholder="Type your message..."
                    rows={5}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg resize-none"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCompose(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Send Message
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-slate-900">{messages.length}</div>
          <div className="text-sm text-slate-500">Total Messages</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-blue-600">
            {messages.filter(m => !m.read).length}
          </div>
          <div className="text-sm text-slate-500">Unread</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-red-600">
            {messages.filter(m => m.priority === 'urgent').length}
          </div>
          <div className="text-sm text-slate-500">Urgent</div>
        </div>
      </div>

      {/* Messages List */}
      <div className="bg-white rounded-lg shadow">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <span className="text-4xl mb-2 block">📭</span>
            No messages found
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map(msg => (
              <div key={msg.id} className={`p-4 ${!msg.read ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {!msg.read && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                    <span className="font-medium text-slate-900">{msg.subject}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded ${
                      msg.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                      msg.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>{msg.priority}</span>
                    <span className="text-xs text-slate-500">{new Date(msg.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="text-sm text-slate-600 mb-2">{msg.body}</div>
                <div className="text-xs text-slate-500 flex gap-4">
                  <span>From: {getSenderName(msg.senderId, msg.senderType)} ({msg.senderType})</span>
                  {msg.recipientId && <span>To: {getRecipientName(msg.recipientId)}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
