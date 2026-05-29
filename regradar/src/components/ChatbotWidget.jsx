import React, { useState, useEffect, useRef } from 'react';
import supabase from '../integrations/supabase/client';
import { MessageSquare, Send, X, Bot, Loader2 } from 'lucide-react';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Hi, I am your RegRadar Compliance assistant. How can I help you check regulatory directives today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // IMPROVED: Invoke backend chatbot logic with Bright Data capabilities
      const { data, error } = await supabase.functions.invoke('chatbot', {
        body: { message: userMessage }
      });

      if (error) throw error;

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data?.reply || 'I processed your query but could not formulate a compliance response. Please try again.' 
      }]);
    } catch (err) {
      console.error('[Chatbot] Failed to fetch assistant reply:', err);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '⚠️ Failed to connect to the assistant service. Please check your network and try again.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans">
      {/* Floating Robot Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary hover:bg-primary/95 text-primary-foreground p-4 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 duration-200 cursor-pointer border border-primary/20"
          aria-label="Open Compliance Assistant"
        >
          <Bot className="h-6 w-6 animate-pulse" />
        </button>
      )}

      {/* Slide-up Chat Panel */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[460px] bg-card border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
          {/* Chat Header */}
          <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between border-b border-primary/10">
            <div className="flex items-center gap-2">
              <div className="bg-white/10 p-1.5 rounded">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="font-semibold text-sm">RegRadar Assistant</div>
                <div className="flex items-center gap-1 text-[10px] text-primary-foreground/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  Live Compliance Intelligence
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground/80 hover:text-white p-1 rounded hover:bg-white/10 cursor-pointer"
              aria-label="Close Assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-secondary/10 flex flex-col">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground self-end rounded-tr-none'
                    : 'bg-card border border-border text-foreground self-start rounded-tl-none shadow-xs'
                }`}
              >
                {msg.content.split('\n').map((line, lIdx) => (
                  <p key={lIdx} className={lIdx > 0 ? 'mt-1' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            ))}
            
            {/* Loading Indicator */}
            {loading && (
              <div className="bg-card border border-border text-muted-foreground self-start rounded-lg rounded-tl-none p-3 shadow-xs max-w-[85%] flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Analysing directives...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 border-t border-border bg-card flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Ask me something or provide a URL to check..."
              disabled={loading}
              className="flex-1 bg-background text-foreground text-sm border border-input rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="bg-primary hover:bg-primary/95 text-primary-foreground p-2.5 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border border-primary/20"
              aria-label="Send query"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
