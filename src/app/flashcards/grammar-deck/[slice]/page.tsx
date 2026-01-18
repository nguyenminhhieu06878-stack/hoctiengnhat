'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface GrammarCard {
  slug: string;
  title: string;
  titleWithFurigana: string;
  patterns: string[];
  variants: any;
}

export default function GrammarDeckPage() {
  const params = useParams();
  const slice = params.slice as string;

  const [cards, setCards] = useState<GrammarCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrammar();
  }, [slice]);

  const fetchGrammar = async () => {
    try {
      const response = await fetch(`/api/seed-grammar?slice=${slice}&limit=50`);
      const data = await response.json();
      setCards(data.grammar || []);
    } catch (error) {
      console.error('Error fetching grammar:', error);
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Đang tải...</div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="border-b bg-white">
          <div className="container mx-auto px-4 py-4">
            <Link href="/flashcards" className="inline-flex items-center gap-2 text-blue-600 hover:underline">
              <ArrowLeft className="w-4 h-4" />
              Quay lại
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-4">Không tìm thấy grammar</p>
            <Link href="/flashcards" className="text-blue-600 hover:underline">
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
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-blue-600 hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold">Grammar Slice {slice}</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">
                {currentIndex + 1} / {cards.length}
              </span>
              <button
                onClick={resetDeck}
                className="text-blue-600 hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Bắt đầu lại
              </button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="bg-white rounded-lg shadow-lg p-12 mb-8 min-h-[400px] flex flex-col justify-center items-center border">
          <div className="text-center w-full">
            <div className="text-4xl font-bold mb-8 text-gray-800">
              {currentCard.title}
            </div>

            {showAnswer && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-2xl text-green-600 font-semibold mb-4">
                  {currentCard.titleWithFurigana}
                </div>
                
                {currentCard.patterns.length > 0 && (
                  <div className="bg-green-50 p-6 rounded-lg">
                    <div className="font-semibold text-green-800 mb-3">Patterns:</div>
                    {currentCard.patterns.map((pattern, i) => (
                      <div key={i} className="text-lg text-gray-700 mb-2">
                        • {pattern}
                      </div>
                    ))}
                  </div>
                )}

                {currentCard.variants.standard && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Standard: {currentCard.variants.standard}</div>
                    {currentCard.variants.polite && (
                      <div className="text-sm text-gray-600 mt-2">Polite: {currentCard.variants.polite}</div>
                    )}
                  </div>
                )}
              </div>
            )}

            {!showAnswer && (
              <button
                onClick={() => setShowAnswer(true)}
                className="mt-8 px-8 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-xl"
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
            className="flex-1 px-6 py-4 bg-white rounded-lg shadow hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border"
          >
            <ChevronLeft className="w-5 h-5" />
            Thẻ trước
          </button>
          
          <button
            onClick={nextCard}
            disabled={currentIndex === cards.length - 1}
            className="flex-1 px-6 py-4 bg-green-500 text-white rounded-lg shadow hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Thẻ sau
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {currentIndex === cards.length - 1 && showAnswer && (
          <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
            <div className="text-2xl font-bold text-green-800 mb-2">
              🎉 Hoàn thành!
            </div>
            <p className="text-green-700 mb-4">
              Bạn đã xem hết {cards.length} thẻ trong slice này
            </p>
            <button
              onClick={resetDeck}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Học lại từ đầu
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
