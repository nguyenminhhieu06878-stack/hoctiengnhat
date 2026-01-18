'use client';

import Link from "next/link";
import { BookOpen, Video, Brain, BarChart3, Sparkles, List, FileText, Zap, Target, TrendingUp } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: BookOpen,
      title: "Nội dung học tập",
      description: "Quick Kanji, Vocabulary, Kana, Radicals",
      href: "/content",
      gradient: "from-purple-600 to-pink-600",
    },
    {
      icon: FileText,
      title: "Phân tích văn bản",
      description: "Hiển thị furigana và nghĩa từng từ",
      href: "/text-parser",
      gradient: "from-slate-700 to-slate-900",
    },
    {
      icon: Video,
      title: "YouTube Immersion",
      description: "Học từ vựng qua video với phụ đề tương tác",
      href: "/youtube-immersion",
      gradient: "from-red-600 to-orange-600",
    },
    {
      icon: List,
      title: "Study List",
      description: "Danh sách từ đã lưu từ YouTube",
      href: "/study-list",
      gradient: "from-orange-600 to-yellow-600",
    },
    {
      icon: Brain,
      title: "Flashcard SRS",
      description: "Lặp lại ngắt quãng thông minh",
      href: "/flashcards",
      gradient: "from-slate-600 to-slate-800",
    },
    {
      icon: BarChart3,
      title: "Thống kê tiến độ",
      description: "Theo dõi quá trình học của bạn",
      href: "/dashboard",
      gradient: "from-emerald-600 to-green-600",
    },
    {
      icon: TrendingUp,
      title: "Learning Tracker AI",
      description: "AI theo dõi và phân tích tiến độ học tập",
      href: "/learning-tracker",
      gradient: "from-purple-600 to-indigo-600",
    },
    {
      icon: Sparkles,
      title: "AI Agent",
      description: "Trợ lý AI hỗ trợ học tập cá nhân",
      href: "/ai-tutor",
      gradient: "from-amber-600 to-orange-600",
    },
  ];

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900">
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="container mx-auto px-4 py-24 md:py-32 text-center relative z-10">
          <div className="animate-fade-in">
            <div className="inline-block mb-6 px-6 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
              <span className="text-white font-semibold text-sm">🎌 Học tiếng Nhật hiệu quả</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight text-white">
              Học tiếng Nhật
              <br />
              <span className="text-gray-200">thông minh với AI</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
              Ứng dụng học tiếng Nhật toàn diện với <span className="font-semibold text-white">AI Agent</span>, phân tích văn bản, 
              YouTube immersion, và <span className="font-semibold text-white">SRS flashcards</span>
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/text-parser"
                className="group btn-primary px-10 py-4 text-lg flex items-center gap-3 bg-white text-slate-900 hover:bg-gray-100"
              >
                <Zap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                Bắt đầu học ngay
              </Link>
              <Link
                href="/content"
                className="px-10 py-4 text-lg font-semibold text-white bg-white/10 backdrop-blur-sm rounded-xl shadow-lg hover:bg-white/20 border-2 border-white/20 hover:border-white/30 transition-all duration-300"
              >
                Khám phá tính năng
              </Link>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 animate-float opacity-20">
            <div className="text-6xl">🌸</div>
          </div>
          <div className="absolute bottom-20 right-10 animate-float opacity-20" style={{ animationDelay: '1s' }}>
            <div className="text-6xl">⛩️</div>
          </div>
        </div>
      </section>

      {/* Features Grid - Modern Cards */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <div className="inline-block mb-4 px-6 py-2 bg-purple-50 rounded-full border border-purple-200">
            <span className="text-purple-700 font-semibold text-sm">✨ Tính năng</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-gray-800">
            Tính năng nổi bật
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Công cụ học tập toàn diện giúp bạn thành thạo tiếng Nhật
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="group relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-gray-300 hover:-translate-y-2"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Gradient Background on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`}></div>
                
                {/* Icon with Gradient */}
                <div className={`relative mb-6 w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 group-hover:scale-110 transition-transform duration-300`}>
                  <div className="w-full h-full bg-white rounded-xl flex items-center justify-center">
                    <Icon className={`w-8 h-8 bg-gradient-to-br ${feature.gradient} bg-clip-text text-transparent`} />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold mb-3 text-gray-800 group-hover:text-slate-800 transition-all">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>

                {/* Arrow Icon */}
                <div className="mt-4 flex items-center text-slate-700 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm">Xem thêm</span>
                  <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-800 py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center text-white">
            <div className="animate-fade-in">
              <div className="text-5xl font-black mb-2">10,000+</div>
              <div className="text-gray-300 text-lg">Từ vựng & Kanji</div>
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
              <div className="text-5xl font-black mb-2">AI-Powered</div>
              <div className="text-gray-300 text-lg">Trợ lý học tập thông minh</div>
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '400ms' }}>
              <div className="text-5xl font-black mb-2">SRS</div>
              <div className="text-gray-300 text-lg">Hệ thống lặp lại ngắt quãng</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-12 border border-purple-100 shadow-xl">
          <Target className="w-16 h-16 mx-auto mb-6 text-purple-500" />
          <h2 className="text-4xl font-black mb-4 text-gray-800">
            Sẵn sàng bắt đầu hành trình?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Tham gia ngay hôm nay và trải nghiệm cách học tiếng Nhật hiện đại nhất
          </p>
          <Link
            href="/register"
            className="inline-block btn-primary px-12 py-4 text-lg"
          >
            Đăng ký miễn phí
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-3xl">🌸</span>
                <span className="text-xl font-bold text-slate-800">Japanese Learning</span>
              </div>
              <p className="text-gray-600 text-sm">
                Ứng dụng học tiếng Nhật thông minh với AI
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-gray-800">Học tập</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="/content" className="hover:text-slate-800 transition">Nội dung</Link></li>
                <li><Link href="/flashcards" className="hover:text-slate-800 transition">Flashcards</Link></li>
                <li><Link href="/text-parser" className="hover:text-slate-800 transition">Phân tích văn bản</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-gray-800">Công cụ</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="/youtube-immersion" className="hover:text-slate-800 transition">YouTube Immersion</Link></li>
                <li><Link href="/ai-tutor" className="hover:text-slate-800 transition">AI Tutor</Link></li>
                <li><Link href="/learning-tracker" className="hover:text-slate-800 transition">Learning Tracker</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-gray-800">Tài khoản</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="/login" className="hover:text-slate-800 transition">Đăng nhập</Link></li>
                <li><Link href="/register" className="hover:text-slate-800 transition">Đăng ký</Link></li>
                <li><Link href="/profile" className="hover:text-slate-800 transition">Profile</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t pt-8 text-center text-gray-600 text-sm">
            <p>© 2026 Japanese Learning App. Sử dụng database từ Hanabira.org</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
