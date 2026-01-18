'use client';

import Link from 'next/link';
import { ArrowLeft, Check, X, Crown } from 'lucide-react';
import { useState } from 'react';

export default function PricingPage() {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upgrade' }),
      });

      const data = await response.json();
      if (data.success) {
        alert('🎉 Nâng cấp thành công! Bạn đã là Premium user!');
        window.location.href = '/learning-tracker';
      }
    } catch (error) {
      console.error('Error upgrading:', error);
      alert('Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const features = {
    free: [
      { text: '10 AI messages/ngày', included: true },
      { text: '50 flashcards/ngày', included: true },
      { text: '3 YouTube videos/ngày', included: true },
      { text: '20 custom flashcards', included: true },
      { text: 'Progress Tracker AI', included: false },
      { text: 'Export data', included: false },
      { text: 'Unlimited AI chat', included: false },
      { text: 'Priority support', included: false },
    ],
    premium: [
      { text: 'Unlimited AI messages', included: true },
      { text: 'Unlimited flashcards', included: true },
      { text: 'Unlimited YouTube videos', included: true },
      { text: 'Unlimited custom flashcards', included: true },
      { text: 'Progress Tracker AI', included: true },
      { text: 'Export data (CSV, JSON)', included: true },
      { text: 'Advanced analytics', included: true },
      { text: 'Priority support', included: true },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-slate-800 transition">
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 text-slate-800">Chọn gói phù hợp với bạn</h1>
          <p className="text-xl text-gray-600">
            Nâng cấp để mở khóa toàn bộ tính năng và học không giới hạn
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-gray-200">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold mb-2">Free</h2>
              <div className="text-5xl font-bold mb-4">
                0đ
                <span className="text-xl text-gray-600 font-normal">/tháng</span>
              </div>
              <p className="text-gray-600">Hoàn toàn miễn phí mãi mãi</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.free.map((feature, index) => (
                <li key={index} className="flex items-center gap-3">
                  {feature.included ? (
                    <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  )}
                  <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="block w-full px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition text-center font-semibold"
            >
              Bắt đầu miễn phí
            </Link>
          </div>

          {/* Premium Plan */}
          <div className="bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl shadow-2xl p-8 border-2 border-slate-600 relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-amber-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                <Crown className="w-4 h-4" />
                RECOMMENDED
              </div>
            </div>

            <div className="text-center mb-6 text-white">
              <h2 className="text-3xl font-bold mb-2">Premium</h2>
              <div className="text-5xl font-bold mb-4">
                99,000đ
                <span className="text-xl font-normal">/tháng</span>
              </div>
              <p className="text-gray-300">Học không giới hạn, tiến bộ nhanh hơn</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.premium.map((feature, index) => (
                <li key={index} className="flex items-center gap-3 text-white">
                  <Check className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <span>{feature.text}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full px-6 py-3 bg-white text-slate-800 rounded-lg hover:bg-gray-100 transition font-bold text-lg disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : 'Nâng cấp ngay 🚀'}
            </button>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Câu hỏi thường gặp</h2>
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-bold text-lg mb-2">Tôi có thể hủy bất cứ lúc nào không?</h3>
              <p className="text-gray-600">
                Có! Bạn có thể hủy đăng ký Premium bất cứ lúc nào. Không có ràng buộc dài hạn.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-bold text-lg mb-2">Tôi có thể dùng thử Premium không?</h3>
              <p className="text-gray-600">
                Hiện tại chúng tôi đang có chương trình dùng thử 7 ngày miễn phí cho Premium!
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-bold text-lg mb-2">Phương thức thanh toán nào được hỗ trợ?</h3>
              <p className="text-gray-600">
                Chúng tôi hỗ trợ thanh toán qua thẻ tín dụng, MoMo, ZaloPay và chuyển khoản ngân hàng.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
