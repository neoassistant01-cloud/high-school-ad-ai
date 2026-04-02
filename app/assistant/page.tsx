'use client';

import { useState, useRef, useEffect } from 'react';
import { mockAthletes, mockSports, mockSchedule, mockBudgets, mockEligibilityChecks } from '@/data/mock';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const quickActions = [
  { label: 'Roster by sport', prompt: 'How many athletes do we have in each sport?' },
  { label: 'Upcoming games', prompt: 'What are our upcoming games this week?' },
  { label: 'Eligibility issues', prompt: 'Show me any eligibility issues' },
  { label: 'Budget summary', prompt: 'What is our current budget status?' },
  { label: 'Coaches list', prompt: 'Who are our coaches?' },
];

// Rule-based responses for demo (would be AI in production)
const generateResponse = (userMessage: string): string => {
  const msg = userMessage.toLowerCase();
  
  if (msg.includes('roster') || msg.includes('how many') || msg.includes('athletes in') || msg.includes('breakdown')) {
    const counts = mockSports.map(sport => {
      const count = mockAthletes.filter(a => a.sports.includes(sport.id)).length;
      return `${sport.name}: ${count} athletes`;
    });
    return `📊 **Roster Breakdown**\n\n${counts.join('\n')}\n\n**Total: ${mockAthletes.length} athletes across ${mockSports.length} sports**`;
  }
  
  if (msg.includes('upcoming') || msg.includes('game') || msg.includes('schedule') || msg.includes('next')) {
    const upcoming = mockSchedule
      .filter(e => new Date(e.startTime) >= new Date() && !e.cancelled)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, 5);
    
    if (upcoming.length === 0) return '📅 No upcoming games scheduled.';
    
    return `🏆 **Your Upcoming Events**\n\n${upcoming.map(e => {
      const sport = mockSports.find(s => s.id === e.sportId);
      return `**${sport?.name}**: ${e.title}\n📅 ${new Date(e.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${new Date(e.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}\n📍 ${e.location}`;
    }).join('\n\n')}`;
  }
  
  if (msg.includes('eligibility') || msg.includes('eligible') || msg.includes('ineligible') || msg.includes('issues')) {
    const issues = mockEligibilityChecks.filter(e => e.status !== 'eligible');
    if (issues.length === 0) {
      return '✅ **Eligibility Status**\n\nAll eligibility checks are passing!\n\nAll 8 athletes across all sports meet MSHSL requirements.';
    }
    return `⚠️ **Eligibility Alert**\n\nFound ${issues.length} eligibility item(s) requiring attention.\n\nVisit the Eligibility page for details.`;
  }
  
  if (msg.includes('budget') || msg.includes('money') || msg.includes('spending') || msg.includes('cost')) {
    const total = mockBudgets.reduce((sum, b) => sum + b.amount, 0);
    const approved = mockBudgets.filter(b => b.approved).reduce((sum, b) => sum + b.amount, 0);
    const pending = total - approved;
    
    return `💰 **Budget Overview (2024-25)**\n\n• **Total Budget:** $${total.toLocaleString()}\n• **Approved:** $${approved.toLocaleString()}\n• **Pending:** $${pending.toLocaleString()}\n\n${pending > 0 ? `⚠️ ${mockBudgets.filter(b => !b.approved).length} request(s) waiting for approval.` : '✅ All budgets approved!'}`;
  }
  
  if (msg.includes('coach') || msg.includes('who is') || msg.includes('staff')) {
    return `👨‍🏫 **Coaching Staff**\n\n• **Mike Johnson** - Football\n• **Sarah Smith** - Volleyball & Girls Basketball\n• **David Chen** - Cross Country & Track\n\nVisit the Sports page for full contact details.`;
  }
  
  if (msg.includes('compliance') || msg.includes('mshsl') || msg.includes('pirl') || msg.includes('rules')) {
    return `📋 **MSHSL & PIRL Compliance**\n\nYour program follows these key requirements:\n\n• **Academic** - Pass 3+ classes\n• **Attendance** - No more than 10 absences/semester\n• **Age** - Must be under 20\n• **Physical** - Valid within 3 years\n• **Transfer** - Rules vary by situation\n\nAll athletes are monitored for compliance.`;
  }
  
  if (msg.includes('help') || msg.includes('what can you do') || msg.includes('commands')) {
    return `🤖 **I can help you with:**\n\n• **Roster queries** - "How many athletes in football?"\n• **Schedule info** - "What games are next week?"\n• **Eligibility** - "Any eligibility issues?"\n• **Budget** - "What's our budget status?"\n• **Coaches** - "Who coaches volleyball?"\n• **Compliance** - "Show MSHSL requirements"\n\nJust ask a question!`;
  }
  
  return `📝 I understand you're asking about: "${userMessage}"\n\nI'm still learning! Try asking about:\n- Roster/sports rosters\n- Upcoming games\n- Eligibility status\n- Budget\n- Coaches\n- MSHSL compliance`;
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 Hi Cory! I'm your AD Assistant.\n\nI can help you with:\n\n• 📊 **Roster** - Numbers by sport\n• 📅 **Schedule** - Upcoming games\n• ✅ **Eligibility** - Status & issues\n• 💰 **Budget** - Overview & requests\n• 👨‍🏫 **Coaches** - Staff information\n• 📋 **Compliance** - MSHSL/PIRL rules\n\nWhat would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    
    // Simulate AI response delay
    setTimeout(() => {
      const response = generateResponse(userMsg.content);
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsLoading(false);
    }, 800);
  };

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => handleSend(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">🤖 AD Assistant</h1>
        <p className="text-slate-600">Ask questions about your athletic program</p>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {quickActions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => handleQuickAction(action.prompt)}
            className="px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors"
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 bg-white rounded-lg shadow overflow-y-auto p-4 space-y-4 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-900'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {msg.content}
              </div>
              <div className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-lg px-4 py-3">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask about rosters, schedules, eligibility..."
          className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          Send
        </button>
      </div>
    </div>
  );
}
