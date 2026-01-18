'use client';

import Link from 'next/link';
import { BookOpen, Languages, Grid3x3, Sparkles } from 'lucide-react';

const contentCategories = [
  {
    title: 'Quick Kanji',
    description: 'Học nhanh Kanji theo cấp độ JLPT với cách đọc chính',
    icon: Grid3x3,
    href: '/quick-kanji',
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50',
  },
  {
    title: 'Quick JLPT Vocabulary',
    description: 'Ôn tập nhanh từ vựng JLPT N5-N1',
    icon: BookOpen,
    href: '/quick-vocab',
    color: 'from-green-500 to-blue-500',
    bgColor: 'bg-green-50',
  },
  {
    title: 'Kana (Hiragana & Katakana)',
    description: 'Học bảng chữ cái Hiragana và Katakana',
    icon: Languages,
    href: '/kana',
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-50',
  },
  {
    title: 'Kanji Radicals',
    description: 'Tìm hiểu các bộ thủ Kanji cơ bản',
    icon: Sparkles,
    href: '/radicals',
    color: 'from-orange-500 to-yellow-500',
    bgColor: 'bg-orange-50',
  },
];

export default function ContentPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 text-slate-800">
            Nội dung học tập
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Khám phá các tài liệu học tiếng Nhật từ cơ bản đến nâng cao
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {contentCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.href}
                href={category.href}
                className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-gray-200 hover:border-gray-300"
              >
                <div className={`absolute inset-0 ${category.bgColor} opacity-50 group-hover:opacity-70 transition-opacity`} />
                
                <div className="relative p-8">
                  <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${category.color} mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-slate-800 transition-colors">
                    {category.title}
                  </h2>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {category.description}
                  </p>
                  
                  <div className="mt-6 inline-flex items-center text-slate-700 font-semibold group-hover:gap-3 gap-2 transition-all">
                    Bắt đầu học
                    <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Additional Info Section */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
            Về nội dung học tập
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                📚 Học theo cấp độ JLPT
              </h3>
              <p className="text-gray-600">
                Tất cả nội dung được phân loại theo cấp độ JLPT từ N5 (cơ bản) đến N1 (nâng cao), 
                giúp bạn học một cách có hệ thống và đạt mục tiêu thi JLPT.
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                🎯 Học nhanh và hiệu quả
              </h3>
              <p className="text-gray-600">
                Các trang Quick Kanji và Quick Vocabulary được thiết kế để ôn tập nhanh, 
                giúp bạn ghi nhớ và củng cố kiến thức một cách hiệu quả.
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                🔊 Phát âm chuẩn
              </h3>
              <p className="text-gray-600">
                Mỗi từ vựng, Kanji và Kana đều có chức năng phát âm, 
                giúp bạn học cách phát âm chính xác ngay từ đầu.
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                💡 Hiểu sâu về Kanji
              </h3>
              <p className="text-gray-600">
                Học các bộ thủ (radicals) giúp bạn phân tích và ghi nhớ Kanji phức tạp 
                bằng cách chia nhỏ thành các thành phần đơn giản hơn.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
