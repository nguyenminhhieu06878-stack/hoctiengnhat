'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Mail, Calendar, Award, Edit } from 'lucide-react';

export default function ProfilePage() {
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
    } else {
      window.location.href = '/login';
    }
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Đang tải...</p>
      </div>
    );
  }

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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-slate-800">
          Hồ sơ cá nhân
        </h1>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6 border border-gray-200">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2">
              <Edit className="w-4 h-4" />
              Chỉnh sửa
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-slate-700" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-xs text-gray-500">Ngày tham gia</p>
                <p className="font-medium">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" />
            Thống kê học tập
          </h3>
          
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-slate-700">
                {stats.wordsLearned}
              </p>
              <p className="text-sm text-gray-600 mt-1">Từ đã học</p>
            </div>
            
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-3xl font-bold text-orange-600">
                {stats.kanjiLearned}
              </p>
              <p className="text-sm text-gray-600 mt-1">Kanji đã học</p>
            </div>
            
            <div className="text-center p-4 bg-emerald-50 rounded-lg">
              <p className="text-3xl font-bold text-emerald-600">
                {stats.streak}
              </p>
              <p className="text-sm text-gray-600 mt-1">Ngày streak</p>
            </div>
            
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <p className="text-3xl font-bold text-amber-600">
                {stats.totalPoints}
              </p>
              <p className="text-sm text-gray-600 mt-1">Điểm tổng</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
