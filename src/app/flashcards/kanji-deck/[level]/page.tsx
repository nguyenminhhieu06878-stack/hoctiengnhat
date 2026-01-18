'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface KanjiCard {
  character: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  level: number;
}

export default function KanjiDeckPage() {
  const params = useParams();
  const level = params.level as string;

  const [cards, setCards] = useState<KanjiCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKanji();
  }, [level]);

  const fetchKanji = async () => {
    try {
      const response = await fetch(`/api/seed-kanji?level=${level}&limit=50`);
      const data = await response.json();
      setCards(data.kanji || []);
    } catch (error) {
      console.error('Error fetching kanji:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
    }
  };

  const resetDeck = () => {
    setCurrentIndex(0);
    setShowAnswer(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Đang tải...</div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <header className="border-b bg-white/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <Link href="/flashcards" className="inline-flex items-center gap-2 text-primary hover:underline">
              <ArrowLeft className="w-4 h-4" />
              Quay lại
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-4">Không tìm thấy kanji</p>
            <Link href="/flashcards" className="text-primary hover:underline">
              Quay lại danh sách
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="border-b bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <span className="text-3xl">🔤</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Kanji Level {level}
              </h1>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-gray-600 font-medium">
                  Thẻ {currentIndex + 1} / {cards.length}
                </span>
                <button
                  onClick={resetDeck}
                  className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Bắt đầu lại
                </button>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-500 shadow-md"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="bg-white rounded-3xl shadow-2xl p-16 mb-8 min-h-[500px] flex flex-col justify-center items-center border-4 border-blue-100 hover:border-blue-200 transition-all">
          <div className="text-center w-full">
            <div className="text-9xl font-bold mb-12 text-gray-800 hover:scale-110 transition-transform duration-300">
              {currentCard.character}
            </div>

            {showAnswer && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-4xl text-blue-600 font-bold">
                  {currentCard.meaning}
                </div>
                {currentCard.onyomi && (
                  <div className="text-2xl text-gray-700 bg-blue-50 py-3 px-6 rounded-xl inline-block">
                    <span className="font-semibold text-blue-700">音読み:</span> {currentCard.onyomi}
                  </div>
                )}
                {currentCard.kunyomi && (
                  <div className="text-2xl text-gray-700 bg-indigo-50 py-3 px-6 rounded-xl inline-block">
                    <span className="font-semibold text-indigo-700">訓読み:</span> {currentCard.kunyomi}
                  </div>
                )}
              </div>
            )}

            {!showAnswer && (
              <button
                onClick={() => setShowAnswer(true)}
                className="mt-12 px-12 py-5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all text-2xl font-bold shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
              >
                Hiện đáp án
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-4">
          <button
            onClick={prevCard}
            disabled={currentIndex === 0}
            className="flex-1 px-8 py-5 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-bold text-lg border-2 border-gray-200 hover:border-blue-300 disabled:hover:border-gray-200"
          >
            <ChevronLeft className="w-6 h-6" />
            Thẻ trước
          </button>
          
          <button
            onClick={nextCard}
            disabled={currentIndex === cards.length - 1}
            className="flex-1 px-8 py-5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-bold text-lg hover:from-blue-600 hover:to-indigo-700 transform hover:-translate-y-0.5"
          >
            Thẻ sau
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {currentIndex === cards.length - 1 && showAnswer && (
          <div className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-4 border-green-300 rounded-3xl p-8 text-center shadow-xl">
            <div className="text-5xl mb-4">🎉</div>
            <div className="text-3xl font-bold text-green-800 mb-3">
              Hoàn thành!
            </div>
            <p className="text-green-700 text-lg mb-6">
              Bạn đã xem hết {cards.length} thẻ trong deck này
            </p>
            <button
              onClick={resetDeck}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Học lại từ đầu
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
