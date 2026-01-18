'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

export default function MixedDeckPage() {
  const params = useParams();
  const level = params.level as string;

  const [items, setItems] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [breakdown, setBreakdown] = useState({ vocabulary: 0, kanji: 0, grammar: 0 });

  useEffect(() => {
    fetchDeck();
  }, [level]);

  const fetchDeck = async () => {
    try {
      const response = await fetch(`/api/mixed-deck?level=${level}`);
      const data = await response.json();
      setItems(data.items || []);
      setBreakdown(data.breakdown || { vocabulary: 0, kanji: 0, grammar: 0 });
    } catch (error) {
      console.error('Error fetching deck:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => {
    if (currentIndex < items.length - 1) {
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

  if (items.length === 0) {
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
          <p className="text-xl text-gray-600">Không có dữ liệu cho level này</p>
        </div>
      </div>
    );
  }

  const currentItem = items[currentIndex];
  const progress = ((currentIndex + 1) / items.length) * 100;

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
            <div>
              <h1 className="text-3xl font-bold">Mixed Deck - Level {level}</h1>
              <div className="flex gap-4 mt-2 text-sm">
                <span className="text-orange-600">📖 {breakdown.vocabulary} vocab</span>
                <span className="text-blue-600">🔤 {breakdown.kanji} kanji</span>
                <span className="text-green-600">📝 {breakdown.grammar} grammar</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">
                {currentIndex + 1} / {items.length}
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
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="bg-white rounded-lg shadow-lg p-12 mb-8 min-h-[400px] flex flex-col justify-center items-center border">
          <div className="text-center w-full">
            {/* Type Badge */}
            <div className="mb-4">
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                currentItem.type === 'vocabulary' ? 'bg-orange-100 text-orange-700' :
                currentItem.type === 'kanji' ? 'bg-blue-100 text-blue-700' :
                'bg-green-100 text-green-700'
              }`}>
                {currentItem.type === 'vocabulary' ? '📖 Vocabulary' :
                 currentItem.type === 'kanji' ? '🔤 Kanji' : '📝 Grammar'}
              </span>
            </div>

            <div className="text-6xl font-bold mb-8 text-gray-800">
              {currentItem.character || currentItem.title}
            </div>

            {showAnswer && (
              <div className="space-y-4 animate-fade-in">
                {currentItem.type === 'vocabulary' && (
                  <>
                    <div className="text-3xl text-orange-600 font-semibold">
                      {currentItem.reading}
                    </div>
                    <div className="text-2xl text-gray-700">
                      {currentItem.meaning}
                    </div>
                  </>
                )}

                {currentItem.type === 'kanji' && (
                  <>
                    <div className="text-2xl text-blue-600 font-semibold">
                      {currentItem.meaning}
                    </div>
                    {currentItem.onyomi && (
                      <div className="text-xl text-gray-700">音: {currentItem.onyomi}</div>
                    )}
                    {currentItem.kunyomi && (
                      <div className="text-xl text-gray-700">訓: {currentItem.kunyomi}</div>
                    )}
                  </>
                )}

                {currentItem.type === 'grammar' && (
                  <>
                    <div className="text-2xl text-green-600 font-semibold">
                      {currentItem.titleWithFurigana}
                    </div>
                    {currentItem.patterns?.[0] && (
                      <div className="text-lg text-gray-700 bg-green-50 p-4 rounded-lg">
                        {currentItem.patterns[0]}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {!showAnswer && (
              <button
                onClick={() => setShowAnswer(true)}
                className="mt-8 px-8 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-xl"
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
            disabled={currentIndex === items.length - 1}
            className="flex-1 px-6 py-4 bg-blue-500 text-white rounded-lg shadow hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Thẻ sau
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {currentIndex === items.length - 1 && showAnswer && (
          <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
            <div className="text-2xl font-bold text-green-800 mb-2">
              🎉 Hoàn thành!
            </div>
            <p className="text-green-700 mb-4">
              Bạn đã xem hết {items.length} thẻ (Vocab: {breakdown.vocabulary}, Kanji: {breakdown.kanji}, Grammar: {breakdown.grammar})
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
