'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, TrendingUp, Target, Award, Calendar } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface UserStats {
  totalWords: number;
  totalKanji: number;
  totalGrammar: number;
  studyStreak: number;
  lastStudyDate: string;
}

interface Subscription {
  tier: 'free' | 'premium';
  aiMessagesToday: number;
  remaining?: number;
  limit?: number;
}

export default function LearningTrackerPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchUserStats();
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

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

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
          type: 'progress-tracker',
          userStats: stats,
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

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex flex-col">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2">📊 Learning Progress Tracker</h1>
          <p className="text-gray-600">
            AI-powered insights about your Japanese learning journey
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

        {/* Stats Overview */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.totalWords}</div>
                  <div className="text-sm text-gray-600">Words Learned</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.totalKanji}</div>
                  <div className="text-sm text-gray-600">Kanji Mastered</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.totalGrammar}</div>
                  <div className="text-sm text-gray-600">Grammar Points</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.studyStreak}</div>
                  <div className="text-sm text-gray-600">Day Streak 🔥</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Questions */}
        <div className="bg-white rounded-xl p-6 shadow-md mb-6">
          <h3 className="font-semibold mb-3">Quick Questions:</h3>
          <div className="grid md:grid-cols-2 gap-3">
            <button
              onClick={() => handleQuickQuestion('Phân tích tiến độ học tập của tôi')}
              className="text-left p-3 border-2 border-gray-200 rounded-lg hover:border-primary transition"
            >
              📈 Phân tích tiến độ học tập của tôi
            </button>
            <button
              onClick={() => handleQuickQuestion('Đề xuất kế hoạch học tập cho tuần này')}
              className="text-left p-3 border-2 border-gray-200 rounded-lg hover:border-primary transition"
            >
              📅 Đề xuất kế hoạch học tập
            </button>
            <button
              onClick={() => handleQuickQuestion('Tôi nên tập trung vào gì tiếp theo?')}
              className="text-left p-3 border-2 border-gray-200 rounded-lg hover:border-primary transition"
            >
              🎯 Tôi nên học gì tiếp theo?
            </button>
            <button
              onClick={() => handleQuickQuestion('So sánh tiến độ của tôi với mục tiêu JLPT N3')}
              className="text-left p-3 border-2 border-gray-200 rounded-lg hover:border-primary transition"
            >
              🏆 So sánh với mục tiêu JLPT
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-4 min-h-[400px] max-h-[500px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">
                Learning Progress Tracker
              </h3>
              <p className="text-sm mb-6">
                Ask me anything about your learning progress and get personalized recommendations!
              </p>
              <div className="text-left max-w-md mx-auto space-y-2">
                <p className="text-sm font-semibold">Example questions:</p>
                <p className="text-xs text-gray-600">
                  • "Phân tích tiến độ học tập của tôi"
                </p>
                <p className="text-xs text-gray-600">
                  • "Tôi nên tập trung vào gì để cải thiện?"
                </p>
                <p className="text-xs text-gray-600">
                  • "Đề xuất lộ trình học cho tuần này"
                </p>
                <p className="text-xs text-gray-600">
                  • "So sánh tiến độ của tôi với JLPT N3"
                </p>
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
            placeholder="Hỏi về tiến độ học tập của bạn..."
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
