'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check, X, RotateCcw } from 'lucide-react';

export default function StudyPage() {
  const searchParams = useSearchParams();
  const cardId = searchParams.get('id');
  
  const [showAnswer, setShowAnswer] = useState(false);
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);

  const handleAnswer = (isCorrect: boolean) => {
    setResult(isCorrect ? 'correct' : 'incorrect');
    
    // Save progress
    const progress = JSON.parse(localStorage.getItem('srsProgress') || '{}');
    progress[cardId || ''] = {
      lastReviewed: new Date().toISOString(),
      correctCount: (progress[cardId || '']?.correctCount || 0) + (isCorrect ? 1 : 0),
      incorrectCount: (progress[cardId || '']?.incorrectCount || 0) + (isCorrect ? 0 : 1),
      difficulty: isCorrect ? 'known' : 'learning',
    };
    localStorage.setItem('srsProgress', JSON.stringify(progress));

    // Auto redirect after 2 seconds
    setTimeout(() => {
      window.location.href = '/flashcards';
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8 text-center">Study Flashcard</h1>

        {result ? (
          <div className={`text-center py-20 ${result === 'correct' ? 'text-green-600' : 'text-red-600'}`}>
            {result === 'correct' ? (
              <>
                <Check className="w-24 h-24 mx-auto mb-4" />
                <h2 className="text-3xl font-bold">Chính xác! 🎉</h2>
                <p className="text-gray-600 mt-4">Đang quay lại danh sách...</p>
              </>
            ) : (
              <>
                <X className="w-24 h-24 mx-auto mb-4" />
                <h2 className="text-3xl font-bold">Chưa đúng 😅</h2>
                <p className="text-gray-600 mt-4">Đang quay lại danh sách...</p>
              </>
            )}
          </div>
        ) : (
          <>
            <div
              className="bg-white rounded-2xl shadow-2xl p-12 min-h-[400px] flex flex-col justify-center items-center cursor-pointer transition-transform hover:scale-105 mb-8"
              onClick={() => setShowAnswer(!showAnswer)}
            >
              {!showAnswer ? (
                <>
                  <div className="text-6xl font-bold text-gray-800 mb-4">
                    アクセスする_
                  </div>
                  <p className="text-gray-500 text-center">
                    Click để xem đáp án
                  </p>
                </>
              ) : (
                <>
                  <div className="text-4xl font-bold text-gray-800 mb-4">
                    アクセスする_
                  </div>
                  <div className="text-3xl text-green-600 font-semibold mb-6">
                    to access
                  </div>
                  <div className="text-sm text-gray-500">
                    suru_essential_600_verbs
                  </div>
                </>
              )}
            </div>

            {showAnswer && (
              <div className="flex gap-4">
                <button
                  onClick={() => handleAnswer(false)}
                  className="flex-1 bg-red-500 text-white py-4 rounded-xl font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Chưa nhớ
                </button>
                <button
                  onClick={() => handleAnswer(true)}
                  className="flex-1 bg-green-500 text-white py-4 rounded-xl font-semibold hover:bg-green-600 transition flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Đã nhớ
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-3">💡 Hướng dẫn:</h3>
          <ul className="space-y-2 text-gray-600">
            <li>• Click vào thẻ để xem đáp án</li>
            <li>• Chọn "Đã nhớ" nếu bạn nhớ từ này</li>
            <li>• Chọn "Chưa nhớ" để đánh dấu cần ôn lại</li>
            <li>• Tiến độ được lưu tự động</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
