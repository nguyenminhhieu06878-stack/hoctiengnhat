'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface Card {
  front: string;
  back: string;
  hint?: string;
}

export default function StudyDeckPage() {
  const params = useParams();
  const deckId = params.id as string;

  const [deckName, setDeckName] = useState('');
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeck();
  }, [deckId]);

  const fetchDeck = async () => {
    try {
      const response = await fetch(`/api/custom-decks?id=${deckId}`);
      const data = await response.json();
      
      if (data.deck) {
        setDeckName(data.deck.name);
        setCards(data.deck.cards);
      }
    } catch (error) {
      console.error('Error fetching deck:', error);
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
            <p className="text-xl text-gray-600 mb-4">Deck này chưa có thẻ nào</p>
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{deckName}</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              Thẻ {currentIndex + 1} / {cards.length}
            </span>
            <button
              onClick={resetDeck}
              className="text-primary hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
              Bắt đầu lại
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="bg-white rounded-xl shadow-2xl p-12 mb-8 min-h-[400px] flex flex-col justify-center items-center">
          <div className="text-center w-full">
            <div className="text-5xl font-bold mb-8 text-gray-800">
              {currentCard.front}
            </div>

            {showAnswer && (
              <div className="space-y-4 animate-fade-in">
                <div className="text-3xl text-primary font-semibold">
                  {currentCard.back}
                </div>
                {currentCard.hint && (
                  <div className="text-lg text-gray-600 italic">
                    💡 {currentCard.hint}
                  </div>
                )}
              </div>
            )}

            {!showAnswer && (
              <button
                onClick={() => setShowAnswer(true)}
                className="mt-8 px-8 py-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition text-xl"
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
            className="flex-1 px-6 py-4 bg-white rounded-lg shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Thẻ trước
          </button>
          
          <button
            onClick={nextCard}
            disabled={currentIndex === cards.length - 1}
            className="flex-1 px-6 py-4 bg-primary text-white rounded-lg shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Thẻ sau
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {currentIndex === cards.length - 1 && showAnswer && (
          <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-green-800 mb-2">
              🎉 Hoàn thành!
            </div>
            <p className="text-green-700 mb-4">
              Bạn đã xem hết {cards.length} thẻ trong deck này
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
