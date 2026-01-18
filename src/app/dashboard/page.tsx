'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, BookOpen, Brain, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    wordsLearned: 0,
    kanjiLearned: 0,
    streak: 0,
    totalPoints: 0,
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Fetch stats from API
      fetch('/api/stats', {
        headers: {
          'x-user-id': parsedUser.email,
        },
      })
        .then(res => res.json())
        .then(data => {
          setStats(data);
          // Update localStorage
          parsedUser.stats = data;
          localStorage.setItem('user', JSON.stringify(parsedUser));
        })
        .catch(err => console.error('Error fetching stats:', err));
    }
  }, []);

  const statsDisplay = [
    { label: 'Từ đã học', value: stats.wordsLearned, icon: BookOpen, color: 'text-slate-700' },
    { label: 'Kanji đã học', value: stats.kanjiLearned, icon: Brain, color: 'text-orange-600' },
    { label: 'Ngày streak', value: stats.streak, icon: Calendar, color: 'text-emerald-600' },
    { label: 'Điểm tổng', value: stats.totalPoints, icon: TrendingUp, color: 'text-amber-600' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-slate-800 transition">
            <ArrowLeft className="w-5 h-5" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-2 text-slate-800">
          Thống kê tiến độ
        </h1>
        <p className="text-gray-600 mb-8">Theo dõi quá trình học tập của bạn</p>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsDisplay.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                </div>
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-gray-600 text-sm">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Activity Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-200">
          <h3 className="text-xl font-semibold mb-4">Hoạt động học tập</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <p className="text-gray-400">Biểu đồ sẽ hiển thị ở đây</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <h3 className="text-xl font-semibold mb-4">Hoạt động gần đây</h3>
          <div className="space-y-3">
            {[
              { action: 'Học flashcard', time: '2 giờ trước', count: '20 từ' },
              { action: 'Phân tích văn bản', time: '5 giờ trước', count: '1 bài' },
              { action: 'Xem YouTube', time: 'Hôm qua', count: '3 video' },
            ].map((activity, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.count}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
