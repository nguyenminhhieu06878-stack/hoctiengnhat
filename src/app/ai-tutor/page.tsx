'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, BookOpen, Network, GitBranch } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type ChatMode = 'general' | 'sentence-analysis' | 'word-relations' | 'grammar-graph' | 'progress-tracker';

interface Subscription {
  tier: 'free' | 'premium';
  aiMessagesToday: number;
  remaining?: number;
  limit?: number;
}

export default function AITutorPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<ChatMode>('general');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/subscription');
      const data = await response.json();
      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const modes = [
    {
      id: 'general' as ChatMode,
      name: 'General Tutor',
      icon: BookOpen,
      description: 'Ask anything about Japanese',
      color: 'blue',
    },
    {
      id: 'sentence-analysis' as ChatMode,
      name: 'Sentence Analysis',
      icon: BookOpen,
      description: 'Analyze Japanese sentences',
      color: 'green',
    },
    {
      id: 'word-relations' as ChatMode,
      name: 'Word Relations',
      icon: Network,
      description: 'Explore word relationships',
      color: 'cyan',
    },
    {
      id: 'grammar-graph' as ChatMode,
      name: 'Grammar Graph',
      icon: GitBranch,
      description: 'Understand grammar patterns',
      color: 'orange',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          type: mode,
        }),
      });

      const data = await response.json();

      if (data.error === 'limit_reached') {
        const errorMessage: Message = {
          role: 'assistant',
          content: data.message,
        };
        setMessages((prev) => [...prev, errorMessage]);
        setLoading(false);
        return;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      
      // Update subscription info
      if (data.remaining !== undefined) {
        setSubscription(prev => prev ? {
          ...prev,
          aiMessagesToday: (prev.limit || 10) - data.remaining,
          remaining: data.remaining,
          limit: data.limit,
        } : null);
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: `Error: ${error.message || 'Failed to get response'}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const currentMode = modes.find((m) => m.id === mode)!;
  const ModeIcon = currentMode.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl flex flex-col">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2">AI Japanese Tutor 🤖</h1>
          <p className="text-gray-600">
            Powered by Groq AI - Choose a mode and start learning!
          </p>
          
          {/* Subscription Status */}
          {subscription && (
            <div className="mt-4 flex items-center justify-between bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className={`px-4 py-2 rounded-lg font-semibold ${
                  subscription.tier === 'premium' 
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'
                    : 'bg-gray-200 text-gray-700'
                }`}>
                  {subscription.tier === 'premium' ? '👑 Premium' : '🆓 Free'}
                </div>
                <div className="text-sm">
                  {subscription.tier === 'free' ? (
                    <div>
                      <span className="font-semibold">AI Messages: </span>
                      <span className={subscription.aiMessagesToday >= 10 ? 'text-red-600 font-bold' : 'text-gray-700'}>
                        {subscription.aiMessagesToday}/10 hôm nay
                      </span>
                    </div>
                  ) : (
                    <span className="text-green-600 font-semibold">✨ Unlimited AI Messages</span>
                  )}
                </div>
              </div>
              
              {subscription.tier === 'free' && (
                <Link
                  href="/pricing"
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-semibold"
                >
                  Nâng cấp Premium 🚀
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Mode Selection */}
        <div className="grid md:grid-cols-4 gap-3 mb-6">
          {modes.map((m) => {
            const Icon = m.icon;
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`p-4 rounded-xl border-2 transition text-left ${
                  isActive
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`w-6 h-6 mb-2 ${isActive ? 'text-primary' : 'text-gray-500'}`} />
                <div className="font-semibold text-sm">{m.name}</div>
                <div className="text-xs text-gray-600">{m.description}</div>
              </button>
            );
          })}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 bg-white rounded-2xl shadow-xl p-6 mb-4 overflow-y-auto max-h-[500px]">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <ModeIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">
                {currentMode.name}
              </h3>
              <p className="text-sm">{currentMode.description}</p>
              <div className="mt-6 text-left max-w-md mx-auto space-y-2">
                <p className="text-sm font-semibold">Example prompts:</p>
                {mode === 'sentence-analysis' && (
                  <>
                    <p className="text-xs text-gray-600">
                      • 私は毎日日本語を勉強しています
                    </p>
                    <p className="text-xs text-gray-600">
                      • 明日は雨が降るでしょう
                    </p>
                  </>
                )}
                {mode === 'word-relations' && (
                  <>
                    <p className="text-xs text-gray-600">• 食べる (taberu)</p>
                    <p className="text-xs text-gray-600">• 美しい (utsukushii)</p>
                  </>
                )}
                {mode === 'grammar-graph' && (
                  <>
                    <p className="text-xs text-gray-600">• ～ている grammar</p>
                    <p className="text-xs text-gray-600">• ～たら vs ～ば</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none">
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => <p className="mb-2">{children}</p>,
                            strong: ({ children }) => <strong className="font-bold text-gray-900">{children}</strong>,
                            ul: ({ children }) => <ul className="list-disc ml-4 mb-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal ml-4 mb-2">{children}</ol>,
                            li: ({ children }) => <li className="mb-1">{children}</li>,
                            h3: ({ children }) => <h3 className="font-bold text-lg mb-2 mt-3">{children}</h3>,
                            code: ({ children }) => <code className="bg-gray-200 px-1 rounded">{children}</code>,
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl px-4 py-3">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${currentMode.name.toLowerCase()}...`}
            className="flex-1 px-6 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-8 py-4 bg-primary text-white rounded-xl hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
