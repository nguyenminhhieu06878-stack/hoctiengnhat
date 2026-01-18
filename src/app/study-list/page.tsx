'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Trash2, ExternalLink, Sparkles, TrendingUp, Clock, CheckCircle2, Search, Download } from 'lucide-react';

interface StudyItem {
  word: string;
  addedAt: string;
  data: any;
}

export default function StudyListPage() {
  const [studyList, setStudyList] = useState<StudyItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'recent' | 'old'>('all');

  useEffect(() => {
    loadStudyList();
  }, []);

  const loadStudyList = () => {
    const list = JSON.parse(localStorage.getItem('studyList') || '[]');
    setStudyList(list);
  };

  const handleRemove = (index: number) => {
    const newList = studyList.filter((_, i) => i !== index);
    localStorage.setItem('studyList', JSON.stringify(newList));
    setStudyList(newList);
  };

  const handleClearAll = () => {
    if (confirm('Bạn có chắc muốn xóa toàn bộ danh sách?')) {
      localStorage.setItem('studyList', '[]');
      setStudyList([]);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(studyList, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `study-list-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const filteredList = studyList
    .filter(item => {
      const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.data?.reading?.text?.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (filterType === 'recent') {
        const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
        return matchesSearch && new Date(item.addedAt).getTime() > dayAgo;
      }
      if (filterType === 'old') {
        const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        return matchesSearch && new Date(item.addedAt).getTime() < weekAgo;
      }
      return matchesSearch;
    });

  const stats = {
    total: studyList.length,
    today: studyList.filter(item => {
      const today = new Date().toDateString();
      return new Date(item.addedAt).toDateString() === today;
    }).length,
    thisWeek: studyList.filter(item => {
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      return new Date(item.addedAt).getTime() > weekAgo;
    }).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900">
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="container mx-auto px-4 py-12 relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-6 transition">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Trang chủ</span>
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="inline-block mb-3 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                <span className="text-white text-sm font-semibold">📚 Danh sách học tập</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-black text-white mb-3 leading-tight">
                Study List
              </h1>
              <p className="text-xl text-gray-200">
                Quản lý và ôn tập từ vựng đã lưu
              </p>
            </div>

            {studyList.length > 0 && (
              <div className="flex gap-3">
                <button
                  onClick={handleExport}
                  className="px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition border border-white/30 font-semibold flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-5 py-2.5 bg-red-500/90 backdrop-blur-sm text-white rounded-xl hover:bg-red-600 transition border border-red-400/30 font-semibold"
                >
                  Xóa tất cả
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8 -mt-12 relative z-20">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 bg-slate-700 rounded-xl">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-black text-slate-800">{stats.total}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Tổng từ vựng</h3>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 bg-emerald-600 rounded-xl">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-black text-emerald-600">{stats.today}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Thêm hôm nay</h3>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 bg-violet-600 rounded-xl">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-black text-violet-600">{stats.thisWeek}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Tuần này</h3>
          </div>
        </div>

        {studyList.length > 0 && (
          <>
            {/* Search & Filter */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm từ vựng..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-slate-700 focus:outline-none transition"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-5 py-3 rounded-xl font-semibold transition ${
                      filterType === 'all'
                        ? 'bg-slate-700 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    onClick={() => setFilterType('recent')}
                    className={`px-5 py-3 rounded-xl font-semibold transition ${
                      filterType === 'recent'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Gần đây
                  </button>
                  <button
                    onClick={() => setFilterType('old')}
                    className={`px-5 py-3 rounded-xl font-semibold transition ${
                      filterType === 'old'
                        ? 'bg-violet-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Cũ hơn
                  </button>
                </div>
              </div>
            </div>

            {/* Word List */}
            <div className="space-y-4 mb-8">
              {filteredList.map((item, index) => (
                <div
                  key={index}
                  className="group bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="text-4xl font-black text-slate-800 japanese-text">
                          {item.word}
                        </div>
                        {item.data?.reading?.text && (
                          <div className="text-xl text-gray-600 font-medium">
                            {item.data.reading.text}
                          </div>
                        )}
                      </div>

                      {item.data?.sense?.[0]?.gloss && (
                        <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                          <span className="text-sm font-semibold text-gray-700 mb-1 block">Nghĩa:</span>
                          <span className="text-gray-800 text-lg">
                            {item.data.sense[0].gloss.map((g: any) => g.text).join(', ')}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>Đã thêm: {new Date(item.addedAt).toLocaleString('vi-VN')}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemove(index)}
                      className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 opacity-0 group-hover:opacity-100"
                      title="Xóa"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {studyList.length === 0 && (
          <div className="bg-white rounded-3xl shadow-2xl p-16 text-center border border-gray-200">
            <div className="w-24 h-24 mx-auto mb-6 bg-slate-700 rounded-3xl flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-3xl font-black mb-3 text-gray-800">Chưa có từ nào</h3>
            <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">
              Hãy vào YouTube Immersion và thêm từ vào danh sách để bắt đầu học!
            </p>
            <Link
              href="/youtube-immersion"
              className="inline-flex items-center gap-3 px-8 py-4 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-800 shadow-lg transition-all text-lg"
            >
              <ExternalLink className="w-5 h-5" />
              Đi đến YouTube Immersion
            </Link>
          </div>
        )}

        {/* Tips & Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          {/* Tips */}
          <div className="bg-slate-800 rounded-2xl shadow-xl p-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-8 h-8" />
              <h3 className="text-2xl font-black">Mẹo học tập</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Từ được lưu tự động để ôn tập với SRS</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Danh sách lưu trong trình duyệt (localStorage)</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Ôn tập thường xuyên để ghi nhớ lâu hơn!</span>
              </li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <Link
              href="/flashcards"
              className="group block p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-slate-300"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-slate-700 rounded-xl group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1 text-gray-800">Flashcards SRS</h3>
                  <p className="text-gray-600">Ôn tập với hệ thống lặp lại ngắt quãng</p>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-slate-700 transition" />
              </div>
            </Link>

            <Link
              href="/youtube-immersion"
              className="group block p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-red-300"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-red-600 rounded-xl group-hover:scale-110 transition-transform">
                  <ExternalLink className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1 text-gray-800">YouTube Immersion</h3>
                  <p className="text-gray-600">Thêm từ mới từ video</p>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-red-600 transition" />
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
